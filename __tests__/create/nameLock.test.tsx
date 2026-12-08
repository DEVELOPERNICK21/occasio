import React from 'react';
import TestRenderer, { act, type ReactTestInstance } from 'react-test-renderer';

const mockDraftContext = jest.fn();
jest.mock('../../src/features/create/application/CreateDraftContext', () => ({
  useCreateDraftContext: () => mockDraftContext(),
}));
jest.mock('../../src/features/auth/application/useAuth', () => ({
  useAuth: () => ({ user: null }),
}));

import { TextInput } from 'react-native';
import { nameHint } from '../../src/features/create/domain/creationRules';
import { emptyInvitation } from '../../src/features/create/domain/invitation';
import { EMPTY_CREATION_DRAFT } from '../../src/features/create/domain/types';
import { DetailsScreen } from '../../src/features/create/ui/screens/DetailsScreen';
import { InviteDetailsScreen } from '../../src/features/create/ui/screens/InviteDetailsScreen';

const navigation = { navigate: jest.fn(), goBack: jest.fn() } as never;
const route = { key: 'k', name: 'x' } as never;

const setters = [
  'setRecipientName',
  'setFromName',
  'setMessage',
  'setBalloonLine',
  'setReasons',
  'setPasscode',
  'setPasscodeHint',
  'setExperienceMode',
  'updateInvitation',
];

function setContext(draft: Record<string, unknown>) {
  mockDraftContext.mockReturnValue({
    draft,
    isEditing: Boolean(draft.editingCreationId),
    ...Object.fromEntries(setters.map((name) => [name, jest.fn()])),
  });
}

async function render(element: React.ReactElement) {
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(element);
  });
  return renderer.root;
}

const inputs = (root: ReactTestInstance) => root.findAllByType(TextInput);

const inputNamed = (root: ReactTestInstance, label: string) =>
  inputs(root).find((node) => node.props.accessibilityLabel === label)!;

const textOf = (root: ReactTestInstance) =>
  root
    .findAll((node) => (node.type as unknown) === 'Text')
    .map((node) => node.children.join(''))
    .join('\n');

const wish = { ...EMPTY_CREATION_DRAFT, templateType: 'birthday', recipientName: 'Priya' };
const wedding = {
  ...EMPTY_CREATION_DRAFT,
  templateType: 'invitation',
  templateId: 'invitation',
  invitation: { ...emptyInvitation('wedding'), nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Hall' },
};

describe('the name on a wish card', () => {
  it('can be typed while the card is being made, with a line saying it will stay', async () => {
    setContext(wish);
    const root = await render(<DetailsScreen navigation={navigation} route={route} />);

    expect(inputNamed(root, 'Recipient name').props.editable).toBe(true);
    expect(textOf(root)).toContain(nameHint(false));
  });

  it('is locked once the link is made, and nothing else on the form is', async () => {
    setContext({ ...wish, editingCreationId: 'c1' });
    const root = await render(<DetailsScreen navigation={navigation} route={route} />);

    expect(inputNamed(root, 'Recipient name').props.editable).toBe(false);
    expect(inputs(root).filter((node) => node.props.editable === false)).toHaveLength(1);
    expect(textOf(root)).toContain(nameHint(true));
  });
});

describe('the names on an invitation', () => {
  it('can be typed while it is being made, with a line saying they will stay', async () => {
    setContext(wedding);
    const root = await render(<InviteDetailsScreen navigation={navigation} route={route} />);

    expect(inputs(root).filter((node) => node.props.editable === false)).toHaveLength(0);
    expect(textOf(root)).toContain(nameHint(false, true));
  });

  it('locks both names once the link is made, and leaves the day and venue open', async () => {
    setContext({ ...wedding, editingCreationId: 'c1' });
    const root = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    const locked = inputs(root).filter((node) => node.props.editable === false);

    expect(locked.map((node) => node.props.value)).toEqual(['Aarav', 'Priya']);
    expect(inputNamed(root, 'Venue').props.editable).not.toBe(false);
    expect(textOf(root)).toContain(nameHint(true, true));
  });
});
