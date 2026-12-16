import { useCallback, useEffect, useRef, useState } from 'react';
import { readHomeTourState, writeHomeTourState } from '../data/homeTourStorage';
import {
  EMPTY_HOME_TOUR_STATE,
  filterAvailableSteps,
  isTourDone,
  markTourDone,
  stepsFor,
  type HomeTourId,
  type HomeTourState,
  type HomeTourStep,
} from '../domain/homeTour';

const SETTLE_MS = 400;

let tourWriteQueue: Promise<void> = Promise.resolve();

function unionDoneFlags(current: HomeTourState, remembered: HomeTourState): HomeTourState {
  const next: HomeTourState = {};
  if (current.wish === 'done' || remembered.wish === 'done') next.wish = 'done';
  if (current.invites === 'done' || remembered.invites === 'done') next.invites = 'done';
  return next;
}

function enqueueTourWrite(run: () => Promise<void>): void {
  tourWriteQueue = tourWriteQueue.then(run, run).then(
    () => undefined,
    () => undefined,
  );
}

type Args = {
  tourId: HomeTourId;
  availableIds: ReadonlySet<string>;
  enabled: boolean;
  canStart: boolean;
};

/** One-time home spotlight. Starts 400ms after the screen is focused and clear to. */
export function useHomeTour({ tourId, availableIds, enabled, canStart }: Args) {
  const [stored, setStored] = useState<HomeTourState | null>(null);
  const [active, setActive] = useState(false);
  const [steps, setSteps] = useState<HomeTourStep[]>([]);
  const [stepIndex, setStepIndex] = useState(0);

  const availableRef = useRef(availableIds);
  availableRef.current = availableIds;
  const storedRef = useRef<HomeTourState>(EMPTY_HOME_TOUR_STATE);
  const tourIdRef = useRef(tourId);
  tourIdRef.current = tourId;
  const loadId = useRef(0);
  const windowToken = useRef(0);
  const startedToken = useRef<number | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const id = ++loadId.current;
    let cancelled = false;
    void (async () => {
      let state = EMPTY_HOME_TOUR_STATE;
      try {
        state = await readHomeTourState();
      } catch {
        state = EMPTY_HOME_TOUR_STATE;
      }
      if (cancelled || id !== loadId.current) return;
      storedRef.current = state;
      setStored(state);
    })();
    return () => {
      cancelled = true;
      alive.current = false;
    };
  }, []);

  const finish = useCallback(() => {
    loadId.current += 1;
    const tourId = tourIdRef.current;
    const optimistic = markTourDone(storedRef.current, tourId);
    storedRef.current = optimistic;
    setStored(optimistic);
    setActive(false);
    setSteps([]);
    setStepIndex(0);
    enqueueTourWrite(async () => {
      let fresh = EMPTY_HOME_TOUR_STATE;
      try {
        fresh = await readHomeTourState();
      } catch {
        fresh = EMPTY_HOME_TOUR_STATE;
      }
      const next = markTourDone(unionDoneFlags(fresh, storedRef.current), tourId);
      try {
        await writeHomeTourState(next);
      } catch {
        // This instance still remembers done; storage is left unchanged.
      }
      if (!alive.current) return;
      storedRef.current = next;
      setStored(next);
    });
  }, []);

  useEffect(() => {
    const eligible = enabled && canStart && stored !== null && !isTourDone(stored, tourId);
    if (!eligible) {
      windowToken.current += 1;
      startedToken.current = null;
      // A blocker (or blur, which clears canStart) must close the spotlight
      // without marking the tour seen. The next clear visit starts at step 0.
      if (active && !canStart) setActive(false);
      return;
    }
    if (active || startedToken.current === windowToken.current) return;
    const token = windowToken.current;
    const timer = setTimeout(() => {
      if (windowToken.current !== token || startedToken.current === token) return;
      startedToken.current = token;
      const filtered = filterAvailableSteps(stepsFor(tourIdRef.current), availableRef.current);
      if (filtered.length === 0) {
        finish();
        return;
      }
      setSteps(filtered);
      setStepIndex(0);
      setActive(true);
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [active, canStart, enabled, finish, stored, tourId]);

  const next = useCallback(() => {
    if (!active) return;
    if (stepIndex >= steps.length - 1) {
      finish();
      return;
    }
    setStepIndex(index => index + 1);
  }, [active, finish, stepIndex, steps.length]);

  const skip = useCallback(() => {
    finish();
  }, [finish]);

  const hide = useCallback(() => {
    setActive(false);
  }, []);

  return {
    active,
    step: active ? (steps[stepIndex] ?? null) : null,
    stepIndex: active ? stepIndex : 0,
    stepCount: active ? steps.length : 0,
    next,
    skip,
    hide,
  };
}
