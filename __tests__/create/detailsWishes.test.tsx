import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { readyWishes } from '../../src/features/create/domain/festivalWishes';
import type { TemplateType } from '../../src/features/create/domain/types';
import { DetailsScreen } from '../../src/features/create/ui/screens/DetailsScreen';

let mockTemplateType: TemplateType | null = 'christmas';

jest.mock('../../src/features/auth/application/useAuth', () => ({ useAuth: () => ({ user: null }) }));
jest.mock('../../src/features/create/ui/components/CreateProgress', () => ({
  CreateNudge: () => null,
  CreateProgress: () => null,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('../../src/features/create/application/CreateDraftContext', () => {
  const { useState } = jest.requireActual('react');
  const noop = () => undefined;
  return {
    // A draft that really changes, so a tap shows in the next render.
    useCreateDraftContext: () => {
      const [message, setMessage] = useState('');
      return {
        draft: {
          templateType: mockTemplateType,
          occasion: 'just_because',
          experienceMode: 'story',
          recipientName: 'Maya',
          fromName: 'Nick',
          message,
          balloonLine: '',
          reasons: [],
          passcode: '',
          hasPasscode: false,
          passcodeHint: '',
        },
        isEditing: false,
        setMessage,
        setRecipientName: noop,
        setFromName: noop,
        setBalloonLine: noop,
        setReasons: noop,
        setPasscode: noop,
        setPasscodeHint: noop,
        setExperienceMode: noop,
      };
    },
  };
});

async function render(): Promise<TestRenderer.ReactTestRenderer> {
  let renderer: TestRenderer.ReactTestRenderer;
  const props = {
    navigation: { goBack: jest.fn(), navigate: jest.fn() },
    route: { key: 'Details', name: 'Details' },
  } as unknown as React.ComponentProps<typeof DetailsScreen>;
  await act(async () => {
    renderer = TestRenderer.create(<DetailsScreen {...props} />);
  });
  return renderer!;
}

const everything = (renderer: TestRenderer.ReactTestRenderer) => JSON.stringify(renderer.toJSON());
const wishButtons = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.findAll(
    (node) =>
      typeof node.props.onPress === 'function' &&
      String(node.props.accessibilityLabel).startsWith('Use this wish'),
  );
const messageBox = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.find((node) => node.props.placeholder === 'Write something personal' && 'onChangeText' in node.props);

describe('DetailsScreen ready wishes', () => {
  beforeEach(() => {
    mockTemplateType = 'christmas';
  });

  it('shows every Christmas wish, with who it suits, while the message is empty', async () => {
    const renderer = await render();
    const buttons = wishButtons(renderer);
    // A host element and its wrapper can both carry the label, so count the distinct wishes.
    const labels = new Set(buttons.map((button) => String(button.props.accessibilityLabel)));
    expect(labels.size).toBe(readyWishes('christmas').length);
    const json = everything(renderer);
    expect(json).toContain('Or send a ready wish');
    expect(json).toContain('For someone far away');
    expect(json).toContain('In Hinglish');
  });

  it('puts the whole wish in the message when tapped, ready to change', async () => {
    const renderer = await render();
    const wish = readyWishes('christmas')[1];
    const button = wishButtons(renderer).find((b) => String(b.props.accessibilityLabel).includes(wish.text))!;
    await act(async () => button.props.onPress());
    expect(messageBox(renderer).props.value).toBe(wish.text);
  });

  it('keeps the wishes on show after a tap, so another can be tried, and marks the chosen one', async () => {
    const renderer = await render();
    const [first, second] = readyWishes('christmas');
    await act(async () => wishButtons(renderer).find((b) => String(b.props.accessibilityLabel).includes(first.text))!.props.onPress());
    expect(wishButtons(renderer).length).toBeGreaterThan(0);
    const chosen = wishButtons(renderer).find((b) => b.props.accessibilityState?.selected === true);
    expect(String(chosen?.props.accessibilityLabel)).toContain(first.text);

    await act(async () => wishButtons(renderer).find((b) => String(b.props.accessibilityLabel).includes(second.text))!.props.onPress());
    expect(messageBox(renderer).props.value).toBe(second.text);
  });

  it('puts them away once the sender has made the message their own', async () => {
    const renderer = await render();
    const wish = readyWishes('christmas')[0];
    await act(async () => wishButtons(renderer).find((b) => String(b.props.accessibilityLabel).includes(wish.text))!.props.onPress());
    await act(async () => messageBox(renderer).props.onChangeText(`${wish.text} Love, Nick.`));
    expect(wishButtons(renderer)).toHaveLength(0);
    expect(everything(renderer)).not.toContain('Or send a ready wish');
  });

  it('shows no wishes for a card that has none', async () => {
    mockTemplateType = 'birthday';
    const renderer = await render();
    expect(wishButtons(renderer)).toHaveLength(0);
    expect(everything(renderer)).not.toContain('Or send a ready wish');
    // The three openers are still there.
    expect(everything(renderer)).toContain('Not sure where to start');
  });
});
