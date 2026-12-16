import {
  EMPTY_HOME_TOUR_STATE,
  INVITES_HOME_TOUR,
  WISH_HOME_TOUR,
  filterAvailableSteps,
  isTourDone,
  markTourDone,
  stepsFor,
} from '../../src/features/create/domain/homeTour';

describe('homeTour', () => {
  it('lists wish and invites steps with stable ids', () => {
    expect(stepsFor('wish').map((s) => s.id)).toEqual(['create_pill', 'festivals', 'who']);
    expect(stepsFor('invites').map((s) => s.id)).toEqual(['invite_occasions', 'invite_guest_note']);
    expect(WISH_HOME_TOUR[0]!.body).toContain('quick wish');
    expect(INVITES_HOME_TOUR[0]!.body).toContain('inviting');
  });

  it('tracks done per tour independently', () => {
    expect(isTourDone(EMPTY_HOME_TOUR_STATE, 'wish')).toBe(false);
    const afterWish = markTourDone(EMPTY_HOME_TOUR_STATE, 'wish');
    expect(isTourDone(afterWish, 'wish')).toBe(true);
    expect(isTourDone(afterWish, 'invites')).toBe(false);
  });

  it('drops steps whose anchors are missing', () => {
    const available = new Set(['create_pill', 'who']);
    expect(filterAvailableSteps(WISH_HOME_TOUR, available).map((s) => s.id)).toEqual([
      'create_pill',
      'who',
    ]);
  });
});
