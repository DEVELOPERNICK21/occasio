import { INVITATION_OCCASIONS, emptyInvitation, type InvitationDraft } from '../../src/features/create/domain/invitation';
import {
  EVENT_PICTURE,
  calendarPage,
  countdownLine,
  daysToGo,
  detailsPieces,
  eventKind,
  isAnswered,
  openQuestions,
  placeQuestion,
  touchesAdded,
  whoQuestion,
} from '../../src/features/create/domain/inviteJourney';

function wedding(overrides: Partial<InvitationDraft> = {}): InvitationDraft {
  return { ...emptyInvitation('wedding'), ...overrides };
}

describe('the questions of the first step', () => {
  it('asks who it is for in the words of each occasion', () => {
    for (const occasion of INVITATION_OCCASIONS) expect(whoQuestion(occasion)).toMatch(/\?$/);
    expect(whoQuestion('wedding')).toBe('Who is getting married?');
    expect(whoQuestion('housewarming')).toBe('Whose new home is it?');
  });

  it('opens one question at a time, and all of them once answered', () => {
    expect(openQuestions(wedding())).toEqual(['names']);
    expect(openQuestions(wedding({ nameOne: 'Aarav' }))).toEqual(['names']);
    expect(openQuestions(wedding({ nameOne: 'Aarav', nameTwo: 'Priya' }))).toEqual(['names', 'day']);
    const full = wedding({ nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23', venueName: 'Hall' });
    expect(openQuestions(full)).toEqual(['names', 'day', 'place']);
    // One name is enough for a birthday.
    expect(isAnswered({ ...emptyInvitation('birthday'), nameOne: 'Meera' }, 'names')).toBe(true);
    expect(isAnswered(wedding({ date: '2027-02-30' }), 'day')).toBe(false);
  });

  it('asks for a town on Save the date and a venue otherwise', () => {
    expect(placeQuestion({ occasion: 'wedding', design: 'calendar' })).toBe('Which town or city?');
    expect(placeQuestion({ occasion: 'wedding', design: 'regal' })).toBe('Where is it?');
  });
});

describe('the card meter', () => {
  it('counts the pieces in place', () => {
    const pieces = detailsPieces(wedding({ nameOne: 'Aarav', nameTwo: 'Priya', date: '2027-02-23' }));
    expect(pieces.map((piece) => [piece.id, piece.done])).toEqual([
      ['names', true],
      ['day', true],
      ['place', false],
    ]);
    expect(detailsPieces(wedding({ design: 'calendar' }))[2]!.label).toBe('Town');
  });

  it('counts each optional extra as a touch, and none on Save the date', () => {
    expect(touchesAdded(wedding())).toBe(0);
    expect(touchesAdded(wedding({ tagline: 'Together forever', blessing: 'ganesh', dressCode: 'Festive' }), 'See you there')).toBe(4);
    expect(touchesAdded(wedding({ design: 'calendar', tagline: 'Together forever' }))).toBe(0);
  });
});

describe('the day', () => {
  const today = new Date(2026, 11, 1);

  it('counts the days to go', () => {
    expect(daysToGo('2026-12-01', today)).toBe(0);
    expect(daysToGo('2026-12-02', today)).toBe(1);
    expect(daysToGo('2027-02-23', today)).toBe(84);
    expect(daysToGo('', today)).toBeNull();
    expect(countdownLine(0)).toBe('Today');
    expect(countdownLine(1)).toBe('Tomorrow');
    expect(countdownLine(84)).toBe('In 84 days');
    expect(countdownLine(-3)).toBe('');
    expect(countdownLine(null)).toBe('');
  });

  it('reads the day as a calendar page', () => {
    expect(calendarPage('2027-02-23')).toEqual({ month: 'February', day: 23, weekday: 'Tuesday', year: 2027 });
    expect(calendarPage('2027-02-30')).toBeNull();
  });
});

describe('the parts of the day', () => {
  it('finds the picture guests see from the words of the title, as the page does', () => {
    expect(eventKind('Sangeet night')).toBe('music');
    expect(eventKind('Haldi')).toBe('turmeric');
    expect(eventKind('Ring ceremony')).toBe('ring');
    expect(eventKind('Wedding')).toBe('ceremony');
    expect(eventKind('Reception')).toBe('dinner');
    expect(eventKind('Something')).toBe('other');
    expect(EVENT_PICTURE[eventKind('Sangeet')]).toBe('couple-dance');
  });
});
