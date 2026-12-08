import React from 'react';
import TestRenderer, { act, type ReactTestInstance } from 'react-test-renderer';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { VaultError, vaultSaveError } from '../../src/features/vault/data/vaultErrors';
import { deliveryConsentFor } from '../../src/features/vault/domain/personRules';
import type { VaultStackParamList } from '../../src/shared/navigation/types';

const mockCreate = jest.fn();
const mockNewId = jest.fn();
const mockSubscribe = jest.fn();
const mockTier = jest.fn();

jest.mock('../../src/features/vault/data/relationshipRepository', () => ({
  createVaultPerson: (...args: unknown[]) => mockCreate(...args),
  newVaultPersonId: () => mockNewId(),
  subscribeVaultPeople: (...args: unknown[]) => mockSubscribe(...args),
}));
jest.mock('../../src/features/billing/application/useSubscription', () => ({
  useSubscription: () => ({ tier: mockTier() }),
}));
jest.mock('../../src/shared/platform/haptics', () => ({
  triggerCardHaptic: jest.fn(),
  triggerSuccessHaptic: jest.fn(),
}));
// The shared analytics module reads stored consent, so it needs a storage to read from.
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => undefined),
    removeItem: jest.fn(async () => undefined),
  },
}));
jest.mock('../../src/shared/analytics/events', () => ({
  ...jest.requireActual('../../src/shared/analytics/events'),
  trackEvent: jest.fn(),
}));
jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

import { trackEvent } from '../../src/shared/analytics/events';
import { SAVE_TIMEOUT_MS, useSavePerson } from '../../src/features/vault/application/useSavePerson';
import { AddPersonScreen } from '../../src/features/vault/ui/screens/AddPersonScreen';
import { EMPTY_PERSON_DRAFT, type PersonDraft, type VaultPerson } from '../../src/features/vault/domain/types';
import { COMING_SOON, SOON_REASON } from '../../src/features/vault/domain/autoSendStatus';

const saved: VaultPerson = {
  id: 'p1',
  userId: 'u',
  personName: 'Test',
  relationshipType: 'partner',
  birthday: { month: 11, day: 20 },
  anniversary: { month: 11, day: 4 },
  whatsapp: null,
  email: null,
  whatsappConsent: false,
  emailConsent: false,
  autoSendBirthday: false,
  autoSendAnniversary: false,
  pack: null,
  lastCreationId: null,
  createdAt: '',
  updatedAt: '',
};
const draft: PersonDraft = {
  ...EMPTY_PERSON_DRAFT,
  personName: 'Test',
  relationshipType: 'partner',
  birthdayMonth: '11',
  birthdayDay: '20',
  anniversaryMonth: '11',
  anniversaryDay: '4',
};
const noArms = { birthday: false, anniversary: false };
const failures = () => (trackEvent as jest.Mock).mock.calls.filter((c) => c[0] === 'vault_person_save_failed');

beforeEach(() => {
  mockCreate.mockReset();
  mockNewId.mockReset().mockReturnValue('id-1');
  mockSubscribe.mockReset().mockImplementation((onChange: (people: VaultPerson[]) => void) => {
    onChange([]);
    return () => undefined;
  });
  mockTier.mockReset().mockReturnValue('free');
  (trackEvent as jest.Mock).mockClear();
});

describe('what a saved person writes', () => {
  // The rules deployed before the WhatsApp change allowed `deliveryConsent` to hold `email` and nothing else. A
  // `whatsapp: false` written for everyone made every save fail on them, and the person only saw a button that did nothing.
  const LEGACY_RULES_ALLOW = ['email'];

  it('writes only what the older rules accept when there is no WhatsApp number', () => {
    const consent = deliveryConsentFor({ email: null, emailConsent: false, whatsapp: null, whatsappConsent: false });
    expect(Object.keys(consent).every((key) => LEGACY_RULES_ALLOW.includes(key))).toBe(true);
    expect(consent).toEqual({ email: false });
    // even if a consent flag was left switched on after the number was cleared
    const stale = deliveryConsentFor({ email: null, emailConsent: false, whatsapp: null, whatsappConsent: true });
    expect(stale).toEqual({ email: false });
  });

  it('writes the WhatsApp flag only for someone who has a number, and keeps each answer', () => {
    expect(deliveryConsentFor({ email: null, emailConsent: false, whatsapp: '+919999999999', whatsappConsent: false })).toEqual({
      email: false,
      whatsapp: false,
    });
    expect(deliveryConsentFor({ email: 'a@b.co', emailConsent: true, whatsapp: '+919999999999', whatsappConsent: true })).toEqual({
      email: true,
      whatsapp: true,
    });
    expect(deliveryConsentFor({ email: 'a@b.co', emailConsent: false, whatsapp: null, whatsappConsent: false })).toEqual({ email: false });
  });
});

describe('what a failed save says', () => {
  it('does not blame the connection when the write was refused', () => {
    const refused = vaultSaveError({ code: 'firestore/permission-denied', message: 'denied' });
    expect(refused.code).toBe('PERMISSION');
    expect(refused.detail).toBe('permission-denied');
    expect(refused.message).toMatch(/update the app/i);
    expect(refused.message).not.toMatch(/connection/i);
  });

  it('still blames the connection when it is one, keeps typed errors, and never leaks the raw message', () => {
    const offline = vaultSaveError({ code: 'firestore/unavailable', message: 'secret internal detail' });
    expect(offline.code).toBe('NETWORK');
    expect(offline.message).toBe('Could not save person. Check your connection.');
    expect(offline.message).not.toContain('secret');
    const typed = new VaultError('NOT_AUTHENTICATED', 'Sign in to use your Vault.');
    expect(vaultSaveError(typed)).toBe(typed);
    expect(vaultSaveError(new Error('boom')).code).toBe('NETWORK');
  });
});

describe('the save', () => {
  async function mountHook(options: { currentCount?: number; tier?: 'free' | 'personal' } = {}) {
    const seen: { current: ReturnType<typeof useSavePerson> | null } = { current: null };
    function Probe() {
      seen.current = useSavePerson({ currentCount: options.currentCount ?? 0, tier: options.tier ?? 'free' });
      return null;
    }
    await act(async () => {
      TestRenderer.create(<Probe />);
    });
    return seen as { current: ReturnType<typeof useSavePerson> };
  }

  it('saves a person and reports it', async () => {
    mockCreate.mockResolvedValue(saved);
    const hook = await mountHook();
    let result: VaultPerson | null = null;
    await act(async () => {
      result = await hook.current.save(draft, noArms);
    });
    expect(result).toEqual(saved);
    expect(hook.current.error).toBeNull();
    expect(hook.current.isSaving).toBe(false);
    expect(failures()).toHaveLength(0);
  });

  it('says so when the write is refused, and records it so it is seen before a store review does', async () => {
    mockCreate.mockRejectedValue(vaultSaveError({ code: 'firestore/permission-denied' }));
    const hook = await mountHook();
    await act(async () => {
      expect(await hook.current.save(draft, noArms)).toBeNull();
    });
    expect(hook.current.error).toMatch(/update the app/i);
    expect(hook.current.isSaving).toBe(false);
    expect(failures()).toEqual([['vault_person_save_failed', { code: 'PERMISSION', detail: 'permission-denied' }]]);
  });

  it('stops spinning when the connection never answers, and a second tap writes the same person, not another', async () => {
    jest.useFakeTimers();
    try {
      mockCreate.mockReturnValueOnce(new Promise(() => undefined)); // never answers
      const hook = await mountHook();
      let first!: Promise<VaultPerson | null>;
      await act(async () => {
        first = hook.current.save(draft, noArms);
      });
      expect(hook.current.isSaving).toBe(true);
      await act(async () => {
        jest.advanceTimersByTime(SAVE_TIMEOUT_MS + 1);
        await first;
      });
      expect(await first).toBeNull();
      expect(hook.current.isSaving).toBe(false);
      expect(hook.current.error).toMatch(/Still saving/);
      expect(hook.current.error).toMatch(/not be added twice/);
      expect(failures()[0]![1]).toEqual({ code: 'NETWORK', detail: 'timeout' });

      mockCreate.mockResolvedValueOnce(saved);
      await act(async () => {
        await hook.current.save(draft, noArms);
      });
      // both attempts carried the one id made for this person
      expect(mockCreate.mock.calls.map((c) => c[1])).toEqual(['id-1', 'id-1']);
      expect(mockNewId).toHaveBeenCalledTimes(1);
      expect(hook.current.error).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('gives the next person a new id once one is saved', async () => {
    mockCreate.mockResolvedValue(saved);
    mockNewId.mockReturnValueOnce('id-1').mockReturnValueOnce('id-2');
    const hook = await mountHook();
    await act(async () => {
      await hook.current.save(draft, noArms);
    });
    await act(async () => {
      await hook.current.save(draft, noArms);
    });
    expect(mockCreate.mock.calls.map((c) => c[1])).toEqual(['id-1', 'id-2']);
  });

  it('answers at the plan limit instead of going quiet', async () => {
    const hook = await mountHook({ currentCount: 5, tier: 'free' });
    await act(async () => {
      expect(await hook.current.save(draft, noArms)).toBeNull();
    });
    expect(hook.current.error).toBe('Your Vault is full. Remove someone to add another.');
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe('the Add person screen', () => {
  const navigate = jest.fn();
  const navigation = { navigate, goBack: jest.fn() } as unknown as NativeStackScreenProps<VaultStackParamList, 'AddPerson'>['navigation'];
  const route = { key: 'k', name: 'AddPerson', params: undefined } as unknown as NativeStackScreenProps<VaultStackParamList, 'AddPerson'>['route'];

  const render = async () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    await act(async () => {
      renderer = TestRenderer.create(<AddPersonScreen navigation={navigation} route={route} />);
    });
    await act(async () => undefined);
    return renderer;
  };
  const textOf = (root: ReactTestInstance) =>
    root
      .findAll((n) => (n.type as unknown) === 'Text')
      .map((n) => n.children.join(''))
      .join('\n');
  const byLabel = (root: ReactTestInstance, label: string) =>
    root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0]!;
  const tap = async (node: ReactTestInstance) => {
    await act(async () => {
      node.props.onPress();
    });
  };

  beforeEach(() => navigate.mockReset());

  it('shows why a save stopped above the form, where it can be seen, not under the last switch', async () => {
    const tree = await render();
    await tap(byLabel(tree.root, 'Save person')); // no name yet
    const scroller = tree.root.findByType(require('react-native').ScrollView);
    expect(textOf(tree.root)).toContain('Enter a name (1–80 characters).');
    expect(textOf(tree.root)).toContain('Not saved yet');
    // the message is outside the scrolling form, so it is on screen however far down the form is
    expect(textOf(scroller)).not.toContain('Enter a name');
    // and it can be put away
    await tap(byLabel(tree.root, 'Dismiss'));
    expect(textOf(tree.root)).not.toContain('Enter a name');
  });

  it('keeps Save tappable at the plan limit and says what the limit is', async () => {
    mockSubscribe.mockImplementation((onChange: (people: VaultPerson[]) => void) => {
      onChange(Array.from({ length: 5 }, (_, i) => ({ ...saved, id: `${saved.id}-${i}` })));
      return () => undefined;
    });
    const tree = await render();
    const save = byLabel(tree.root, 'Save person');
    expect(save.props.disabled).toBeFalsy();
    await tap(save);
    expect(textOf(tree.root)).toContain('Your Vault is full. Remove someone to add another.');
  });

  // Auto-send and delivery on WhatsApp or by email need the Cloud Functions, which are not deployed yet.
  const SOON_SWITCHES = [
    'They agreed to get cards on WhatsApp',
    'They agreed to get cards by email',
    'Arm birthday auto-send',
    'Arm anniversary auto-send',
  ];

  it('shows auto-send and delivery as coming soon, and says so when a switch is tapped', async () => {
    const tree = await render();
    const text = () => textOf(tree.root);
    // One "Coming soon" label beside each switch.
    const labels = tree.root.findAll((n) => (n.type as unknown) === 'Text' && n.children.join('') === COMING_SOON);
    expect(labels).toHaveLength(SOON_SWITCHES.length);
    expect(text()).not.toContain(SOON_REASON);
    for (const title of SOON_SWITCHES) {
      await tap(byLabel(tree.root, `${title}, coming soon`));
    }
    expect(text()).toContain(SOON_REASON);
    // nothing was switched on by those taps
    for (const title of SOON_SWITCHES) {
      expect(byLabel(tree.root, `${title}, coming soon`).props.accessibilityState.checked).toBe(false);
    }
  });

  it('cannot arm auto-send on Pro either while it is coming soon', async () => {
    mockTier.mockReturnValue('personal');
    const tree = await render();
    await tap(byLabel(tree.root, 'Arm birthday auto-send, coming soon'));
    expect(textOf(tree.root)).toContain(SOON_REASON);
    expect(byLabel(tree.root, 'Arm birthday auto-send, coming soon').props.accessibilityState.checked).toBe(false);
  });

  it('saves a person and returns to the Vault', async () => {
    mockCreate.mockResolvedValue(saved);
    const tree = await render();
    const name = tree.root.findAll(
      (n) => typeof n.props.onChangeText === 'function' && n.props.placeholder === 'Who are we celebrating?',
    )[0];
    expect(name).toBeDefined();
    await act(async () => {
      name!.props.onChangeText('Test');
    });
    // the chip is its text inside a pressable: walk up from the text to the thing that takes the tap
    let chip: ReactTestInstance | null | undefined = tree.root.findAll((n) => n.props.children === 'PARTNER')[0];
    while (chip && typeof chip.props.onPress !== 'function') chip = chip.parent;
    expect(chip).toBeTruthy();
    await tap(chip!);
    await tap(byLabel(tree.root, 'Save person'));
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate.mock.calls[0]![0]).toMatchObject({ personName: 'Test', relationshipType: 'partner' });
    expect(navigate).toHaveBeenCalledWith('VaultList', expect.anything());
  });
});
