export type HomeTourId = 'wish' | 'invites';

export type HomeTourStep = {
  id: string;
  body: string;
};

export type HomeTourState = {
  wish?: 'done';
  invites?: 'done';
};

export const EMPTY_HOME_TOUR_STATE: HomeTourState = {};

export const WISH_HOME_TOUR: HomeTourStep[] = [
  { id: 'create_pill', body: 'Start a quick wish from here.' },
  { id: 'festivals', body: 'Festivals and dates worth sending for.' },
  { id: 'who', body: 'Or pick who it’s for and build from there.' },
];

export const INVITES_HOME_TOUR: HomeTourStep[] = [
  { id: 'invite_occasions', body: 'Pick what you’re inviting people to.' },
  { id: 'invite_guest_note', body: 'Guests get one link with the plan and a reply.' },
];

export function stepsFor(tourId: HomeTourId): HomeTourStep[] {
  return tourId === 'wish' ? WISH_HOME_TOUR : INVITES_HOME_TOUR;
}

export function isTourDone(state: HomeTourState, tourId: HomeTourId): boolean {
  return state[tourId] === 'done';
}

export function markTourDone(state: HomeTourState, tourId: HomeTourId): HomeTourState {
  return { ...state, [tourId]: 'done' };
}

export function filterAvailableSteps(
  steps: HomeTourStep[],
  availableIds: ReadonlySet<string>,
): HomeTourStep[] {
  return steps.filter((step) => availableIds.has(step.id));
}
