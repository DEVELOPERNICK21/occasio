import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (k: string) => store.get(k) ?? null),
      setItem: jest.fn(async (k: string, v: string) => void store.set(k, v)),
      removeItem: jest.fn(async (k: string) => void store.delete(k)),
      getAllKeys: jest.fn(async () => [...store.keys()]),
      multiGet: jest.fn(async (keys: string[]) => keys.map((k) => [k, store.get(k) ?? null])),
      clear: jest.fn(async () => store.clear()),
      __store: store,
    },
  };
});
jest.mock('@react-native-firebase/auth', () => ({
  __esModule: true,
  default: () => ({ currentUser: { getIdToken: async () => 'token' } }),
}));
jest.mock('../../src/shared/api/httpClient', () => ({
  httpClient: { post: jest.fn(), patch: jest.fn(), get: jest.fn() },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCreateDraft } from '../../src/features/create/application/useCreateDraft';
import {
  MAX_DRAFTS,
  draftAge,
  draftTitle,
  isDraftWorthKeeping,
  resumeRoutes,
  resumeStep,
} from '../../src/features/create/domain/drafts';
import { emptyInvitation } from '../../src/features/create/domain/invitation';
import { EMPTY_CREATION_DRAFT, type CreationDraft } from '../../src/features/create/domain/types';

const store = (AsyncStorage as unknown as { __store: Map<string, string> }).__store;
const savedKeys = () => [...store.keys()].filter((key) => key.startsWith('occasio.create.drafts.'));
const PHOTO = 'data:image/jpeg;base64,AAAA';

type Hook = ReturnType<typeof useCreateDraft>;

async function mount() {
  let latest!: Hook;
  function Probe() {
    latest = useCreateDraft();
    return null;
  }
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(<Probe />);
  });
  return { hook: () => latest, unmount: () => act(() => renderer.unmount()) };
}

/** Lets the writes, which wait a moment, happen. */
const settle = () => act(async () => void jest.advanceTimersByTime(500));

const change = async (fn: () => void) => {
  await act(async () => fn());
  await settle();
};

beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 15, 10, 0, 0) });
  await AsyncStorage.clear();
});
afterEach(() => jest.useRealTimers());

describe('when a draft starts', () => {
  const with_ = (patch: Partial<CreationDraft>) => isDraftWorthKeeping({ ...EMPTY_CREATION_DRAFT, ...patch });

  it('needs a photo or words, not just a choice', () => {
    expect(with_({ audience: 'mom', occasion: 'birthday', templateId: 'B04', recipientName: 'Priya' })).toBe(false);
    expect(with_({ photoUris: [PHOTO] })).toBe(true);
    expect(with_({ message: 'Happy birthday' })).toBe(true);
    expect(with_({ invitation: emptyInvitation('wedding') })).toBe(false);
    expect(with_({ invitation: { ...emptyInvitation('wedding'), nameOne: 'Aarav' } })).toBe(true);
  });

  it('leaves out an edit of a sent card, and a card whose link is made', () => {
    expect(with_({ photoUris: [PHOTO], editingCreationId: 'c1' })).toBe(false);
    expect(with_({ photoUris: [PHOTO], linkMade: true })).toBe(false);
  });
});

describe('the saved drafts', () => {
  it('saves nothing for choosing, then one from the first photo', async () => {
    const { hook } = await mount();
    await change(() => hook().startFromAudience('mom'));
    await change(() => hook().setOccasion('birthday'));
    expect(hook().drafts).toHaveLength(0);
    expect(savedKeys()).toHaveLength(0);

    await change(() => hook().setPhotoUris([PHOTO]));
    expect(hook().drafts).toHaveLength(1);
    expect(savedKeys()).toHaveLength(1);
  });

  it('keeps the earlier card when another is started, and brings it back', async () => {
    const { hook } = await mount();
    await change(() => hook().startFromAudience('mom'));
    await change(() => hook().setPhotoUris([PHOTO]));
    await change(() => hook().setRecipientName('Priya'));
    const first = hook().drafts[0]!.id;

    await change(() => hook().startFromAudience('dad'));
    await change(() => hook().setMessage('For you'));
    expect(hook().drafts.map((d) => d.draft.audience)).toEqual(['dad', 'mom']);

    const before = hook().drafts.find((d) => d.id === first)!.updatedAt;
    await change(() => void hook().openDraft(first));
    expect(hook().draft.recipientName).toBe('Priya');
    // Looking at a draft is not changing it.
    expect(hook().drafts.find((d) => d.id === first)!.updatedAt).toBe(before);
  });

  it('drops a draft once its link is made, when thrown away, or when removed', async () => {
    const { hook } = await mount();
    const start = async (message: string) => {
      await change(() => hook().startFromAudience('mom'));
      await change(() => hook().setMessage(message));
    };

    await start('sent');
    await change(() => hook().markLinkMade());
    expect(savedKeys()).toHaveLength(0);

    await start('thrown away');
    await change(() => hook().reset());
    expect(savedKeys()).toHaveLength(0);

    await start('removed');
    await change(() => hook().deleteDraft(hook().drafts[0]!.id));
    expect(hook().drafts).toHaveLength(0);
    expect(savedKeys()).toHaveLength(0);
    expect(hook().draft.message).toBe('');
  });

  it(`keeps only the latest ${MAX_DRAFTS}`, async () => {
    const { hook } = await mount();
    for (let i = 0; i <= MAX_DRAFTS; i += 1) {
      await change(() => hook().startFromAudience('friend'));
      await change(() => hook().setMessage(`card ${i}`));
    }
    expect(hook().drafts.map((d) => d.draft.message)).toEqual(
      Array.from({ length: MAX_DRAFTS }, (_, i) => `card ${MAX_DRAFTS - i}`),
    );
    expect(savedKeys()).toHaveLength(MAX_DRAFTS);
  });

  it('is still there after the app is closed', async () => {
    const first = await mount();
    await change(() => first.hook().startFromAudience('mom'));
    await change(() => first.hook().setPhotoUris([PHOTO]));
    first.unmount();

    const again = await mount();
    await settle();
    expect(again.hook().drafts).toHaveLength(1);
    expect(again.hook().drafts[0]!.draft.photoUris).toEqual([PHOTO]);
  });

  it('takes in the one unfinished card an earlier version left', async () => {
    store.set('occasio.create.draft', JSON.stringify({ ...EMPTY_CREATION_DRAFT, draftId: undefined, message: 'old' }));
    const { hook } = await mount();
    await settle();
    expect(hook().drafts.map((d) => d.draft.message)).toEqual(['old']);
  });
});

describe('carrying on', () => {
  const card: CreationDraft = { ...EMPTY_CREATION_DRAFT, templateType: 'birthday', audience: 'mom' };

  it('opens the first step still missing something', () => {
    expect(resumeStep(card, 2)).toBe('TemplateRecommend');
    const designed = { ...card, templateId: 'B04', photoUris: [PHOTO] };
    expect(resumeStep(designed, 2)).toBe('AddPhotos');
    const filled = { ...designed, photoUris: [PHOTO, PHOTO] };
    expect(resumeStep(filled, 2)).toBe('Details');
    expect(resumeStep({ ...filled, recipientName: 'Priya', message: 'Hi' }, 2)).toBe('Preview');
  });

  it('stacks the steps before it, so Back still works', () => {
    expect(resumeRoutes(card, 'Details')).toEqual({
      tab: 'CreateTab',
      routes: ['CreateHome', 'TemplateRecommend', 'AddPhotos', 'Details'],
    });
    const invite: CreationDraft = { ...card, templateType: 'invitation', invitation: emptyInvitation('wedding') };
    expect(resumeStep(invite, 1)).toBe('InviteDetails');
    expect(resumeRoutes(invite, 'InviteDetails')).toEqual({
      tab: 'InvitesTab',
      routes: ['InviteHome', 'InviteDesign', 'AddPhotos', 'InviteDetails'],
    });
  });

  it('names a draft and says how old it is', () => {
    expect(draftTitle({ ...card, recipientName: 'Priya' })).toBe('Birthday card for Priya');
    expect(draftTitle(card)).toBe('Birthday card for Mom');
    expect(
      draftTitle({
        ...card,
        templateType: 'invitation',
        invitation: { ...emptyInvitation('wedding'), nameOne: 'Aarav', nameTwo: 'Priya' },
      }),
    ).toBe('Wedding invitation · Aarav & Priya');
    const now = Date.now();
    expect([0, 5 * 60_000, 3 * 3_600_000, 30 * 3_600_000, 72 * 3_600_000].map((ago) => draftAge(now - ago, now))).toEqual(
      ['Just now', '5 min ago', '3 h ago', 'Yesterday', '3 days ago'],
    );
  });
});
