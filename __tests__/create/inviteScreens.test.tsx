import React from 'react';
import TestRenderer, { act, type ReactTestInstance } from 'react-test-renderer';

const mockDraftContext = jest.fn();
jest.mock('../../src/features/create/application/CreateDraftContext', () => ({
  useCreateDraftContext: () => mockDraftContext(),
}));

// Invite home reads focus from the navigator. These tests pass a stub navigation prop and no container.
jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => true,
  useScrollToTop: () => undefined,
}));
// The real hook waits 400ms and then updates. These tests only check the screen, not the tour.
jest.mock('../../src/features/create/application/useHomeTour', () => ({
  useHomeTour: () => ({
    active: false,
    step: null,
    stepIndex: 0,
    stepCount: 0,
    next: jest.fn(),
    skip: jest.fn(),
    hide: jest.fn(),
  }),
}));

import { Button } from '../../src/shared/ui/Button';
import { InvitationSummary } from '../../src/features/create/ui/components/InvitationSummary';
import { InviteDesignScreen } from '../../src/features/create/ui/screens/InviteDesignScreen';
import { InviteDetailsScreen } from '../../src/features/create/ui/screens/InviteDetailsScreen';
import { InviteHomeScreen } from '../../src/features/create/ui/screens/InviteHomeScreen';
import { InvitePlanScreen } from '../../src/features/create/ui/screens/InvitePlanScreen';
import { InviteReplyScreen } from '../../src/features/create/ui/screens/InviteReplyScreen';
import {
  INVITATION_OCCASIONS,
  emptyInvitation,
  type InvitationDraft,
} from '../../src/features/create/domain/invitation';
import { EMPTY_CREATION_DRAFT } from '../../src/features/create/domain/types';

const navigate = jest.fn();
const goBack = jest.fn();
// The screens only use these two calls; the rest of the navigation prop is not needed.
const navigation = { navigate, goBack } as never;
const route = { key: 'k', name: 'x' } as never;

function draftWith(invitation: InvitationDraft | null, extra: Record<string, unknown> = {}) {
  return {
    ...EMPTY_CREATION_DRAFT,
    templateType: invitation ? 'invitation' : null,
    templateId: invitation ? 'invitation' : null,
    invitation,
    ...extra,
  };
}

function setContext(draft: ReturnType<typeof draftWith>) {
  const actions = {
    startInvitation: jest.fn(),
    updateInvitation: jest.fn(),
    setMessage: jest.fn(),
    reset: jest.fn(),
  };
  mockDraftContext.mockReturnValue({ draft, isHydrated: true, ...actions });
  return actions;
}

const mounted: TestRenderer.ReactTestRenderer[] = [];

async function render(element: React.ReactElement) {
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(element);
  });
  mounted.push(renderer);
  return renderer;
}

const byLabel = (root: ReactTestInstance, label: string) =>
  root.findAll((node) => node.props.accessibilityLabel === label && typeof node.props.onPress === 'function');

const nextAction = (root: ReactTestInstance, label = 'Next') =>
  root.findAllByType(Button).find((node) => node.props.label === label)!;
const seeInvitation = (root: ReactTestInstance) => nextAction(root, 'See my invitation');

const textOf = (root: ReactTestInstance) =>
  root
    .findAll((node) => (node.type as unknown) === 'Text')
    .map((node) => node.children.join(''))
    .join('\n');

beforeEach(() => {
  navigate.mockReset();
  goBack.mockReset();
});

afterEach(() => {
  act(() => {
    while (mounted.length > 0) mounted.pop()!.unmount();
  });
});

describe('the Invitations home', () => {
  it('offers every occasion', async () => {
    setContext(draftWith(null));
    const tree = await render(<InviteHomeScreen navigation={navigation} route={route} />);
    const labels = ['Wedding', 'Mehendi', 'Sangeet', 'Engagement', 'Anniversary', 'Birthday', 'Baby shower', 'Housewarming', 'Graduation', 'Party'];
    for (const label of labels) {
      expect(textOf(tree.root)).toContain(label);
    }
    expect(INVITATION_OCCASIONS).toHaveLength(labels.length);
  });

  it('starts that occasion and goes on to the photos when one is tapped', async () => {
    const actions = setContext(draftWith(null));
    const tree = await render(<InviteHomeScreen navigation={navigation} route={route} />);
    const tile = tree.root.findAll(
      (node) => typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.startsWith('Birthday invitation'),
    )[0]!;
    await act(async () => tile.props.onPress());
    expect(actions.startInvitation).toHaveBeenCalledWith('birthday');
    expect(navigate).toHaveBeenCalledWith('AddPhotos');
  });

  it('asks a ceremony which design first, and sends everything else straight to the photos', async () => {
    const actions = setContext(draftWith(null));
    const tree = await render(<InviteHomeScreen navigation={navigation} route={route} />);
    const tile = (label: string) =>
      tree.root.findAll(
        (node) => typeof node.props.accessibilityLabel === 'string' && node.props.accessibilityLabel.startsWith(label),
      )[0]!;
    await act(async () => tile('Wedding invitation').props.onPress());
    expect(actions.startInvitation).toHaveBeenLastCalledWith('wedding');
    expect(navigate).toHaveBeenLastCalledWith('InviteDesign');
    await act(async () => tile('Anniversary invitation').props.onPress());
    expect(navigate).toHaveBeenLastCalledWith('InviteDesign');
    await act(async () => tile('Party invitation').props.onPress());
    expect(navigate).toHaveBeenLastCalledWith('AddPhotos');
  });

  it('offers to carry on with an invitation that was started', async () => {
    const actions = setContext(draftWith({ ...emptyInvitation('wedding'), nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23' }));
    const tree = await render(<InviteHomeScreen navigation={navigation} route={route} />);
    const text = textOf(tree.root);
    expect(text).toContain('Aarav & Priya');
    expect(text).toContain('Carry on');
    expect(text).toContain('Start over');
    expect(actions.reset).not.toHaveBeenCalled();
    await act(async () => tree.root.findAll((node) => node.props.label === 'Start over')[0]!.props.onPress());
    expect(actions.reset).toHaveBeenCalledTimes(1);
    await act(async () => tree.root.findAll((node) => node.props.label === 'Carry on')[0]!.props.onPress());
    expect(navigate).toHaveBeenCalledWith('InviteDetails');
  });

  it('does not offer to carry on with an invitation that is being edited', async () => {
    setContext(draftWith({ ...emptyInvitation('wedding'), nameOne: 'A' }, { editingCreationId: 'c1' }));
    const tree = await render(<InviteHomeScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).not.toContain('Carry on');
  });
});

describe('the design choice', () => {
  it('shows every design, with the chosen one marked', async () => {
    setContext(draftWith({ ...emptyInvitation('wedding'), design: 'sage' }));
    const tree = await render(<InviteDesignScreen navigation={navigation} route={route} />);
    const radios = tree.root.findAll((node) => node.props.accessibilityRole === 'radio' && typeof node.props.onPress === 'function');
    expect(radios).toHaveLength(5);
    const text = textOf(tree.root);
    for (const label of ['Baraat road', 'Garden doors', 'Pink City palace', 'Temple bells', 'Save the date']) expect(text).toContain(label);
    expect(radios.map((node) => Boolean(node.props.accessibilityState?.selected))).toEqual([false, true, false, false, false]);
  });

  it('records the temple design when it is tapped', async () => {
    const actions = setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteDesignScreen navigation={navigation} route={route} />);
    const temple = tree.root.findAll(
      (node) => node.props.accessibilityRole === 'radio' && String(node.props.accessibilityLabel).startsWith('Temple bells'),
    )[0]!;
    await act(async () => temple.props.onPress());
    expect(actions.updateInvitation).toHaveBeenCalledWith({ design: 'mandir' });
  });

  it('records the design that is tapped', async () => {
    const actions = setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteDesignScreen navigation={navigation} route={route} />);
    const palace = tree.root.findAll(
      (node) => node.props.accessibilityRole === 'radio' && String(node.props.accessibilityLabel).startsWith('Pink City palace'),
    )[0]!;
    await act(async () => palace.props.onPress());
    expect(actions.updateInvitation).toHaveBeenCalledWith({ design: 'palace' });
  });

  it('offers a live example of each design, and goes on to the photos', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteDesignScreen navigation={navigation} route={route} />);
    const links = tree.root.findAll((node) => node.props.accessibilityRole === 'link' && typeof node.props.onPress === 'function');
    expect(links).toHaveLength(5);
    expect(tree.root.findAll((node) => node.props.label === 'Continue')).toHaveLength(0);
    expect(nextAction(tree.root).props.label).toBe('Next');
    await act(async () => nextAction(tree.root).props.onPress());
    expect(navigate).toHaveBeenCalledWith('AddPhotos');
  });

  it('skips the photos for Save the date, and returns to the details when changing the look', async () => {
    setContext(draftWith({ ...emptyInvitation('wedding'), design: 'calendar' }));
    let tree = await render(<InviteDesignScreen navigation={navigation} route={route} />);
    await act(async () => nextAction(tree.root).props.onPress());
    expect(navigate).toHaveBeenCalledWith('InviteDetails');

    const change = { key: 'k', name: 'InviteDesign', params: { change: true } } as never;
    tree = await render(<InviteDesignScreen navigation={navigation} route={change} />);
    await act(async () => nextAction(tree.root, 'Done').props.onPress());
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('opens the example for the design it belongs to', async () => {
    const openURL = jest.spyOn(require('react-native').Linking, 'openURL').mockResolvedValue(true);
    setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteDesignScreen navigation={navigation} route={route} />);
    const links = tree.root.findAll((node) => node.props.accessibilityRole === 'link' && typeof node.props.onPress === 'function');
    await act(async () => links[1]!.props.onPress());
    expect(openURL).toHaveBeenCalledWith(expect.stringMatching(/\/c\/demo-invite-wedding-sage-example$/));
    openURL.mockRestore();
  });

  it('sends the person back to the start when the draft has gone', async () => {
    setContext(draftWith(null));
    const tree = await render(<InviteDesignScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('This invitation was cleared');
  });
});

describe('the first step', () => {
  it('shows the chosen design and a way to change it, for a ceremony only', async () => {
    setContext(draftWith({ ...emptyInvitation('wedding'), design: 'palace' }));
    let tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('Pink City palace');
    await act(async () =>
      tree.root.findAll((node) => String(node.props.accessibilityLabel).startsWith('Design: Pink City palace'))[0]!.props.onPress(),
    );
    expect(navigate).toHaveBeenCalledWith('InviteDesign', { change: true });

    setContext(draftWith(emptyInvitation('birthday')));
    tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).not.toContain('Change');
    // Every occasion can still open an example.
    expect(tree.root.findAll((node) => node.props.accessibilityRole === 'link')).not.toHaveLength(0);
  });

  const input = (root: ReactTestInstance, label: string) =>
    root.findAll((node) => node.props.accessibilityLabel === label && typeof node.props.onChangeText === 'function')[0];

  it('asks for both names for a wedding and one for a birthday, as its first question', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    let tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('Who is getting married?');
    expect(input(tree.root, 'Second name')).toBeDefined();

    setContext(draftWith(emptyInvitation('birthday')));
    tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('Whose birthday is it?');
    expect(input(tree.root, 'Second name')).toBeUndefined();
  });

  it('opens the next question only once the last is answered', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    let tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).not.toContain('Which day?');

    setContext(draftWith({ ...emptyInvitation('wedding'), nameOne: 'Aarav', nameTwo: 'Priya' }));
    tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('Which day?');
    expect(textOf(tree.root)).toContain('Tap to pick the day');
    expect(textOf(tree.root)).not.toContain('Where is it?');
  });

  it('fills in the card at the top as the host answers', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    let tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('Your names');
    expect(textOf(tree.root)).toContain('0 of 3 in place');

    setContext(draftWith({ ...emptyInvitation('wedding'), nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Hall' }));
    tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    const text = textOf(tree.root);
    expect(text).toContain('Aarav & Priya');
    expect(text).toContain('Tuesday, 23 February 2027');
    expect(text).toContain('All in place');
  });

  it('offers a line under each name of a couple as an extra, and none for one name', async () => {
    const ready = { nameOne: 'Aarav', nameTwo: '', date: '2027-02-23', venueName: 'Hall' };
    const actions = setContext(draftWith({ ...emptyInvitation('wedding'), ...ready, nameTwo: 'Priya' }));
    let tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(input(tree.root, 'Line under Aarav')).toBeUndefined();
    await act(async () => byLabel(tree.root, "Add parents' names")[0]!.props.onPress());
    await act(async () => input(tree.root, 'Line under Aarav')!.props.onChangeText('Son of Mr. and Mrs. Sharma'));
    expect(actions.updateInvitation).toHaveBeenCalledWith({ parentsOne: 'Son of Mr. and Mrs. Sharma' });
    await act(async () => input(tree.root, 'Line under Priya')!.props.onChangeText('Daughter of Mrs. Mehta'));
    expect(actions.updateInvitation).toHaveBeenCalledWith({ parentsTwo: 'Daughter of Mrs. Mehta' });

    setContext(draftWith({ ...emptyInvitation('birthday'), ...ready }));
    tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(byLabel(tree.root, "Add parents' names")).toHaveLength(0);
    expect(byLabel(tree.root, 'Add a line under the names')).toHaveLength(1);
  });

  it('will not show the invitation until the names, day and venue are there, and says what is missing', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(seeInvitation(tree.root).props.disabled).toBe(true);
    expect(textOf(tree.root)).toContain('Add both names');
  });

  it('goes straight to the invitation once it is ready', async () => {
    setContext(
      draftWith({ ...emptyInvitation('wedding'), nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Hall' }),
    );
    const tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(seeInvitation(tree.root).props.disabled).toBe(false);
    await act(async () => seeInvitation(tree.root).props.onPress());
    expect(navigate).toHaveBeenCalledWith('Preview');
  });

  it('offers photos, the plan and replies as extras that nobody has to open', async () => {
    setContext(
      draftWith({ ...emptyInvitation('wedding'), nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Hall' }),
    );
    const tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    await act(async () => byLabel(tree.root, 'Photos. Optional')[0]!.props.onPress());
    expect(navigate).toHaveBeenLastCalledWith('AddPhotos', { change: true });
    await act(async () => byLabel(tree.root, 'The plan of the day. Optional')[0]!.props.onPress());
    expect(navigate).toHaveBeenLastCalledWith('InvitePlan');
    await act(async () => byLabel(tree.root, 'Replies on WhatsApp. Optional')[0]!.props.onPress());
    expect(navigate).toHaveBeenLastCalledWith('InviteReply');
  });

  it('writes what is typed into the invitation', async () => {
    const actions = setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    const first = tree.root.findAll((node) => node.props.placeholder === 'Aarav' && typeof node.props.onChangeText === 'function')[0]!;
    await act(async () => first.props.onChangeText('Aarav'));
    expect(actions.updateInvitation).toHaveBeenCalledWith({ nameOne: 'Aarav' });
  });

  it('sends the person back to the start when the draft has gone', async () => {
    setContext(draftWith(null));
    const tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('This invitation was cleared');
  });
});

describe('the Save the date form', () => {
  const saveTheDate = (extra: Partial<InvitationDraft> = {}) => ({ ...emptyInvitation('wedding'), design: 'calendar' as const, ...extra });

  it('asks for the names, the day and the town, and nothing else', async () => {
    setContext(draftWith(saveTheDate({ nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Jaipur' })));
    const tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    const text = textOf(tree.root);
    for (const question of ['Who is getting married?', 'Which day?', 'Which town or city?']) expect(text).toContain(question);
    expect(text).not.toContain('Add a touch');
    for (const label of ['Venue', 'Address', 'Line under Aarav']) {
      expect(tree.root.findAll((node) => node.props.accessibilityLabel === label && typeof node.props.onChangeText === 'function')).toHaveLength(0);
    }
    expect(tree.root.findAll((node) => String(node.props.accessibilityLabel).startsWith('Step 2 of 3, Details'))).not.toHaveLength(0);
    expect(byLabel(tree.root, 'Photos. Optional')).toHaveLength(0);
  });

  it('says the town is missing, then goes straight to the card', async () => {
    setContext(draftWith(saveTheDate({ nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23' })));
    let tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('Add the town or city');

    setContext(draftWith(saveTheDate({ nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Jaipur' })));
    tree = await render(<InviteDetailsScreen navigation={navigation} route={route} />);
    await act(async () => seeInvitation(tree.root).props.onPress());
    expect(navigate).toHaveBeenCalledWith('Preview');
  });

  it('reviews only the names, the day and the town', async () => {
    const tree = await render(
      <InvitationSummary
        invitation={saveTheDate({ nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Jaipur', rsvpPhone: '9876543210', dressCode: 'Festive' })}
        photoUri="file:///a.jpg"
        note="See you there"
      />,
    );
    const text = textOf(tree.root);
    for (const part of ['Aarav & Priya', '23 Feb 2027', 'Jaipur']) expect(text).toContain(part);
    for (const part of ['Dress code', 'See you there', 'WhatsApp']) expect(text).not.toContain(part);
    expect(tree.root.findAll((node) => (node.type as unknown) === 'Image')).toHaveLength(0);
  });
});

describe('the plan', () => {
  it('adds an event from a suggestion in one tap, and stops offering it', async () => {
    const actions = setContext(draftWith({ ...emptyInvitation('wedding'), date: '2027-02-23' }));
    const tree = await render(<InvitePlanScreen navigation={navigation} route={route} />);
    await act(async () => byLabel(tree.root, 'Add Sangeet')[0]!.props.onPress());
    expect(actions.updateInvitation).toHaveBeenCalledWith({
      events: [{ title: 'Sangeet', date: '', time: '', venue: '' }],
    });

    setContext(
      draftWith({
        ...emptyInvitation('wedding'),
        date: '2027-02-23',
        events: [{ title: 'Sangeet', date: '', time: '', venue: '' }],
      }),
    );
    const after = await render(<InvitePlanScreen navigation={navigation} route={route} />);
    expect(byLabel(after.root, 'Add Sangeet')).toHaveLength(0);
    expect(byLabel(after.root, 'Add Mehendi').length).toBeGreaterThan(0);
  });

  it('removes an event', async () => {
    const actions = setContext(
      draftWith({
        ...emptyInvitation('wedding'),
        date: '2027-02-23',
        events: [
          { title: 'Mehendi', date: '', time: '', venue: '' },
          { title: 'Sangeet', date: '', time: '', venue: '' },
        ],
      }),
    );
    const tree = await render(<InvitePlanScreen navigation={navigation} route={route} />);
    await act(async () => byLabel(tree.root, 'Remove Mehendi')[0]!.props.onPress());
    expect(actions.updateInvitation).toHaveBeenCalledWith({ events: [{ title: 'Sangeet', date: '', time: '', venue: '' }] });
  });

  it('stops at six events', async () => {
    const six = Array.from({ length: 6 }, (_, i) => ({ title: `E${i}`, date: '', time: '', venue: '' }));
    setContext(draftWith({ ...emptyInvitation('wedding'), date: '2027-02-23', events: six }));
    const tree = await render(<InvitePlanScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('That is the most an invitation can hold: 6 events.');
    expect(textOf(tree.root)).not.toContain('Add another event');
  });
});

describe('the replies', () => {
  it('offers the blessing for a wedding and not for a birthday', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    let tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).toContain('Begin with a blessing');

    setContext(draftWith(emptyInvitation('birthday')));
    tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).not.toContain('Begin with a blessing');
  });

  it('lets the host choose the line the blessing opens with, once it is on', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    let tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    expect(textOf(tree.root)).not.toContain('ॐ श्री महागणपतये नमः');

    const actions = setContext(draftWith({ ...emptyInvitation('wedding'), blessing: 'ganesh' }));
    tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    const lines = tree.root.findAll((node) => node.props.accessibilityRole === 'radio' && typeof node.props.onPress === 'function');
    expect(lines.map((node) => node.props.accessibilityState.selected)).toEqual([true, false]);
    expect(textOf(tree.root)).toContain('ॐ श्री महागणपतये नमः');
    await act(async () => lines[1]!.props.onPress());
    expect(actions.updateInvitation).toHaveBeenCalledWith({ blessing: 'mahaganapati' });
  });

  it('only lets digits into the country code and the number', async () => {
    const actions = setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    const country = tree.root.findAll((node) => node.props.accessibilityLabel === 'Country code' && typeof node.props.onChangeText === 'function')[0]!;
    await act(async () => country.props.onChangeText('+9a1'));
    expect(actions.updateInvitation).toHaveBeenCalledWith({ rsvpCountry: '91' });
    const phone = tree.root.findAll((node) => node.props.accessibilityLabel === 'WhatsApp number' && typeof node.props.onChangeText === 'function')[0]!;
    await act(async () => phone.props.onChangeText('98765-43210x'));
    expect(actions.updateInvitation).toHaveBeenCalledWith({ rsvpPhone: '9876543210' });
  });

  it('tags the reply questions Optional and lets Done through with them empty', async () => {
    setContext(draftWith(emptyInvitation('birthday')));
    const tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    const tags = tree.root.findAll((node) => (node.type as unknown) === 'Text' && node.props.children === 'Optional');
    expect(tags).toHaveLength(4);
    expect(nextAction(tree.root, 'Done').props.disabled).toBe(false);
  });

  it('goes back to the details when done', async () => {
    setContext(draftWith(emptyInvitation('wedding')));
    const tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    await act(async () => nextAction(tree.root, 'Done').props.onPress());
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  it('holds Done back for a number that cannot be right', async () => {
    setContext(draftWith({ ...emptyInvitation('wedding'), rsvpPhone: '12' }));
    const tree = await render(<InviteReplyScreen navigation={navigation} route={route} />);
    expect(nextAction(tree.root, 'Done').props.disabled).toBe(true);
    expect(textOf(tree.root)).toContain('Check the WhatsApp number, with the country code');
  });
});

describe('the review summary', () => {
  const invitation: InvitationDraft = {
    ...emptyInvitation('wedding'),
    nameOne: 'Aarav',
    nameTwo: 'Priya',
    date: '2027-02-23',
    venueName: 'Hall',
    venueAddress: 'Civil Lines',
    dressCode: 'Festive',
    rsvpPhone: '98765 43210',
    events: [
      { title: 'Wedding', date: '', time: '18:30', venue: '' },
      { title: 'Mehendi', date: '2027-02-21', time: '16:00', venue: '' },
    ],
  };

  it('lists what guests will read, in order, with the plan sorted', async () => {
    const tree = await render(<InvitationSummary invitation={invitation} photoUri="file:///a.jpg" note="Come early" />);
    const text = textOf(tree.root);
    expect(text).toContain('Wedding invitation');
    expect(text).toContain('Aarav & Priya');
    expect(text).toContain('23 Feb 2027');
    expect(text).toContain('Hall, Civil Lines');
    expect(text).toContain('Festive');
    expect(text.indexOf('Mehendi')).toBeLessThan(text.indexOf('Wedding ·'));
    expect(text).toContain('6:30 PM');
    expect(text).toContain('Come early');
    expect(text).toContain('Guests reply to +91 98765 43210 on WhatsApp');
  });

  it('says plainly when there is no reply button', async () => {
    const tree = await render(<InvitationSummary invitation={{ ...invitation, rsvpPhone: '' }} photoUri={null} note="" />);
    expect(textOf(tree.root)).toContain('No reply button');
  });
});
