import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { useCreateShareLink } from '../../src/features/create/application/useCreateShareLink';
import { CreationApiError } from '../../src/features/create/data/types';
import { emptyInvitation } from '../../src/features/create/domain/invitation';
import { invitePassCopy } from '../../src/features/create/domain/invitePass';
import type { CreationDraft } from '../../src/features/create/domain/types';
import { InvitePassSheet } from '../../src/features/create/ui/components/InvitePassSheet';
import { SHEET_ACTION_DELAY_MS } from '../../src/shared/ui/ActionSheet';

jest.mock('../../src/shared/platform/haptics', () => ({
  triggerTabHaptic: jest.fn(),
  triggerCardHaptic: jest.fn(),
  triggerSuccessHaptic: jest.fn(),
}));

const mockCreate = jest.fn();
jest.mock('../../src/features/create/data/creationRepository', () => ({
  createShareLink: (...args: unknown[]) => mockCreate(...args),
  updateShareLink: jest.fn(),
}));
jest.mock('../../src/features/create/data/photoRefs', () => ({
  resolveCreationMedia: async () => ({ photoRefs: [], mediaUrls: [] }),
}));
jest.mock('../../src/features/create/data/storageService', () => ({
  deleteUploadedPhotos: jest.fn(async () => undefined),
}));
jest.mock('../../src/features/create/domain/creationRules', () => ({
  ...jest.requireActual('../../src/features/create/domain/creationRules'),
  canGenerateShareLink: () => true,
  framePhotosShort: () => 0,
}));

const draft = { editingCreationId: null, photoUris: ['p'] } as unknown as CreationDraft;

async function runHook(options: Parameters<typeof useCreateShareLink>[0]) {
  let latest!: ReturnType<typeof useCreateShareLink>;
  function Harness() {
    latest = useCreateShareLink(options);
    return null;
  }
  await act(async () => {
    TestRenderer.create(<Harness />);
  });
  return () => latest;
}

describe('an invitation is sold per event, not with the plans', () => {
  beforeEach(() => mockCreate.mockReset());

  it('does not stop at the Pro paywall when the free card is used', async () => {
    mockCreate.mockResolvedValue({ shareSlug: 's', shareUrl: 'u', expiresAt: 'e', creationId: 'c' });
    const resolveExtraWish = jest.fn(async () => 'none' as const);
    const hook = await runHook({ cardsCreated: 1, tier: 'free', resolveExtraWish, perEvent: true });
    await act(async () => {
      await hook().generate(draft);
    });
    expect(resolveExtraWish).not.toHaveBeenCalled();
    expect(hook().paywallRequired).toBe(false);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it('asks for a pass, not the plans, when the server refuses', async () => {
    mockCreate.mockRejectedValue(new CreationApiError('QUOTA_EXCEEDED', 'Buy it'));
    const hook = await runHook({ cardsCreated: 1, tier: 'free', perEvent: true });
    await act(async () => {
      await hook().generate(draft);
    });
    expect(hook().eventPassRequired).toBe(true);
    expect(hook().paywallRequired).toBe(false);
  });
});

describe('InvitePassSheet', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const birthday = { ...emptyInvitation('birthday'), date: '2027-02-23' };
  const wedding = { ...emptyInvitation('wedding'), date: '2027-02-23' };
  const today = new Date(2026, 11, 1);

  async function render(freeLeft: boolean, invitation = birthday) {
    const props = {
      copy: invitePassCopy({ invitation, price: { label: '₹499' }, freeLeft, today }),
      onBuy: jest.fn(),
      onUseFree: jest.fn(),
      onClose: jest.fn(),
    };
    let renderer!: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(<InvitePassSheet {...props} />);
    });
    return { renderer, props };
  }
  const find = (r: TestRenderer.ReactTestRenderer, label: RegExp) =>
    r.root.findAll((n) => typeof n.props.onPress === 'function' && label.test(String(n.props.accessibilityLabel)));
  const settle = async () => {
    await act(async () => {
      jest.advanceTimersByTime(SHEET_ACTION_DELAY_MS + 50);
    });
  };

  it('offers to buy the event and, while it is there, the free card', async () => {
    const { renderer, props } = await render(true);
    const text = JSON.stringify(renderer.toJSON());
    expect(text).toContain('Your birthday invitation');
    // What the price includes, and the one thing people check first, sit right by the button.
    expect(text).toContain('Ends without the Occasio line');
    expect(text).toContain('One payment. Not a subscription. Nothing renews.');
    expect(find(renderer, /Buy for ₹499/)).toHaveLength(1);
    await act(async () => find(renderer, /Use my free card/)[0]!.props.onPress());
    await settle();
    expect(props.onUseFree).toHaveBeenCalledTimes(1);
    expect(props.onBuy).not.toHaveBeenCalled();
  });

  it('offers only the purchase for a wedding, even with the free card left', async () => {
    const { renderer } = await render(true, wedding);
    expect(find(renderer, /Use my free card/)).toHaveLength(0);
    expect(find(renderer, /Buy for ₹499/)).toHaveLength(1);
  });

  it('offers only the purchase once the free card is used', async () => {
    const { renderer, props } = await render(false);
    expect(find(renderer, /Use my free card/)).toHaveLength(0);
    await act(async () => find(renderer, /Buy for ₹499/)[0]!.props.onPress());
    await settle();
    expect(props.onBuy).toHaveBeenCalledTimes(1);
  });
});
