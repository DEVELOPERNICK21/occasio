import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import type { HomeTourState } from '../../src/features/create/domain/homeTour';
import { writeHomeTourState } from '../../src/features/create/data/homeTourStorage';
import { useHomeTour } from '../../src/features/create/application/useHomeTour';

type Args = {
  tourId: 'wish' | 'invites';
  availableIds: ReadonlySet<string>;
  enabled: boolean;
  canStart: boolean;
};

const memory: { state: HomeTourState; failRead: boolean; failWrite: boolean } = {
  state: {},
  failRead: false,
  failWrite: false,
};

jest.mock('../../src/features/create/data/homeTourStorage', () => ({
  readHomeTourState: jest.fn(async () => {
    if (memory.failRead) throw new Error('read failed');
    return { ...memory.state };
  }),
  writeHomeTourState: jest.fn(async (next: HomeTourState) => {
    if (memory.failWrite) throw new Error('write failed');
    memory.state = { ...next };
  }),
}));

const wishAnchors = () => new Set(['create_pill', 'festivals', 'who']);

function Probe({ seen, ...args }: Args & { seen: { current: ReturnType<typeof useHomeTour> | null } }) {
  seen.current = useHomeTour(args);
  return null;
}

async function mount(initial: Args) {
  const seen = { current: null as ReturnType<typeof useHomeTour> | null };
  let renderer: TestRenderer.ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(<Probe {...initial} seen={seen} />);
  });
  await act(async () => undefined);
  return {
    seen: seen as { current: ReturnType<typeof useHomeTour> },
    async set(next: Args) {
      await act(async () => {
        renderer.update(<Probe {...next} seen={seen} />);
      });
    },
  };
}

async function advance(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  memory.state = {};
  memory.failRead = false;
  memory.failWrite = false;
  jest.clearAllMocks();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useHomeTour', () => {
  const ready: Args = {
    tourId: 'wish',
    availableIds: wishAnchors(),
    enabled: true,
    canStart: true,
  };

  it('does not start when that tour is already done', async () => {
    memory.state = { wish: 'done' };
    const { seen } = await mount(ready);
    await advance(400);
    expect(seen.current.active).toBe(false);
    expect(seen.current.step).toBeNull();
    expect(writeHomeTourState).not.toHaveBeenCalled();
  });

  it('starts after the settle delay with only the anchors on screen', async () => {
    const { seen } = await mount({ ...ready, availableIds: new Set(['create_pill', 'who']) });
    await advance(399);
    expect(seen.current.active).toBe(false);
    await advance(1);
    expect(seen.current.active).toBe(true);
    expect(seen.current.step).toEqual({ id: 'create_pill', body: 'Start a quick wish from here.' });
    expect(seen.current.stepIndex).toBe(0);
    expect(seen.current.stepCount).toBe(2);
  });

  it('waits until the screen is focused and allowed to start', async () => {
    const { seen, set } = await mount({ ...ready, enabled: false, canStart: false });
    await advance(400);
    expect(seen.current.active).toBe(false);
    await set({ ...ready, enabled: true, canStart: false });
    await advance(400);
    expect(seen.current.active).toBe(false);
    await set(ready);
    await advance(399);
    expect(seen.current.active).toBe(false);
    await advance(1);
    expect(seen.current.active).toBe(true);
  });

  it('restarts the settle delay when it is blocked mid-wait', async () => {
    const { seen, set } = await mount(ready);
    await advance(300);
    await set({ ...ready, canStart: false });
    await advance(400);
    expect(seen.current.active).toBe(false);
    await set(ready);
    await advance(399);
    expect(seen.current.active).toBe(false);
    await advance(1);
    expect(seen.current.step?.id).toBe('create_pill');
  });

  it('picks up anchors that appear during the wait, then keeps that list', async () => {
    const { seen, set } = await mount({ ...ready, availableIds: new Set(['create_pill']) });
    await advance(200);
    await set({ ...ready, availableIds: new Set(['create_pill', 'festivals', 'who']) });
    await advance(200);
    expect(seen.current.active).toBe(true);
    expect(seen.current.stepCount).toBe(3);
    await set({ ...ready, availableIds: new Set(['create_pill']) });
    expect(seen.current.stepCount).toBe(3);
    await act(async () => {
      seen.current.next();
    });
    expect(seen.current.step?.id).toBe('festivals');
    expect(writeHomeTourState).not.toHaveBeenCalled();
  });

  it('marks the tour done and stays inactive when no anchors are on screen', async () => {
    const { seen } = await mount({ ...ready, availableIds: new Set(['missing']) });
    await advance(400);
    expect(seen.current.active).toBe(false);
    expect(seen.current.step).toBeNull();
    expect(memory.state).toEqual({ wish: 'done' });
  });

  it('skip saves done and closes the tour', async () => {
    const { seen } = await mount(ready);
    await advance(400);
    await act(async () => {
      seen.current.skip();
    });
    expect(seen.current.active).toBe(false);
    expect(seen.current.step).toBeNull();
    expect(memory.state).toEqual({ wish: 'done' });
  });

  it('next moves through the steps, and the last one saves done', async () => {
    const { seen } = await mount({ ...ready, availableIds: new Set(['create_pill', 'festivals']) });
    await advance(400);
    await act(async () => {
      seen.current.next();
    });
    expect(seen.current.active).toBe(true);
    expect(seen.current.stepIndex).toBe(1);
    expect(seen.current.step?.id).toBe('festivals');
    expect(writeHomeTourState).not.toHaveBeenCalled();
    await act(async () => {
      seen.current.next();
    });
    expect(seen.current.active).toBe(false);
    expect(memory.state).toEqual({ wish: 'done' });
  });

  it('hide closes the tour without saving, and a later visit starts at the first step', async () => {
    const { seen, set } = await mount(ready);
    await advance(400);
    await act(async () => {
      seen.current.next();
    });
    await act(async () => {
      seen.current.hide();
    });
    expect(seen.current.active).toBe(false);
    expect(seen.current.step).toBeNull();
    expect(writeHomeTourState).not.toHaveBeenCalled();
    await advance(400);
    expect(seen.current.active).toBe(false);
    await set({ ...ready, enabled: false });
    await set(ready);
    await advance(400);
    expect(seen.current.active).toBe(true);
    expect(seen.current.stepIndex).toBe(0);
    expect(seen.current.step?.id).toBe('create_pill');
  });

  it('still starts invites when wish is already done', async () => {
    memory.state = { wish: 'done' };
    const { seen } = await mount({
      tourId: 'invites',
      availableIds: new Set(['invite_occasions', 'invite_guest_note']),
      enabled: true,
      canStart: true,
    });
    await advance(400);
    expect(seen.current.step?.id).toBe('invite_occasions');
    expect(seen.current.stepCount).toBe(2);
    await act(async () => {
      seen.current.skip();
    });
    expect(memory.state).toEqual({ wish: 'done', invites: 'done' });
  });

  it('keeps both done flags when sequential finishes use stale mount snapshots', async () => {
    const wish = await mount(ready);
    const invites = await mount({
      tourId: 'invites',
      availableIds: new Set(['invite_occasions', 'invite_guest_note']),
      enabled: true,
      canStart: true,
    });
    memory.state = { invites: 'done' };
    await act(async () => {
      wish.seen.current.skip();
    });
    expect(memory.state).toEqual({ wish: 'done', invites: 'done' });
    await act(async () => {
      invites.seen.current.skip();
    });
    expect(memory.state).toEqual({ wish: 'done', invites: 'done' });
  });

  it('re-reads storage when skip happens before the initial read resolves', async () => {
    memory.state = { invites: 'done' };
    let release: () => void = () => undefined;
    const gate = new Promise<void>(resolve => {
      release = resolve;
    });
    const read = jest.requireMock('../../src/features/create/data/homeTourStorage')
      .readHomeTourState as jest.Mock;
    const original = read.getMockImplementation();
    read.mockImplementationOnce(async () => {
      await gate;
      return {};
    });
    try {
      const seen = { current: null as ReturnType<typeof useHomeTour> | null };
      await act(async () => {
        TestRenderer.create(<Probe {...ready} seen={seen} />);
      });
      await act(async () => {
        seen.current?.skip();
      });
      expect(memory.state).toEqual({ wish: 'done', invites: 'done' });
    } finally {
      release();
      if (original) read.mockImplementation(original);
    }
  });

  it('hides without saving when a blocker appears mid-tour, then restarts at the first step', async () => {
    const { seen, set } = await mount(ready);
    await advance(400);
    await act(async () => {
      seen.current.next();
    });
    expect(seen.current.stepIndex).toBe(1);
    await set({ ...ready, canStart: false });
    expect(seen.current.active).toBe(false);
    expect(seen.current.step).toBeNull();
    expect(writeHomeTourState).not.toHaveBeenCalled();
    await set(ready);
    await advance(399);
    expect(seen.current.active).toBe(false);
    await advance(1);
    expect(seen.current.active).toBe(true);
    expect(seen.current.stepIndex).toBe(0);
    expect(seen.current.step?.id).toBe('create_pill');
  });

  it('treats a failed read as not done, and still closes when a write fails', async () => {
    memory.failRead = true;
    const { seen } = await mount(ready);
    await advance(400);
    expect(seen.current.active).toBe(true);
    expect(seen.current.step?.id).toBe('create_pill');

    memory.failWrite = true;
    await act(async () => {
      seen.current.skip();
    });
    expect(seen.current.active).toBe(false);
    expect(memory.state).toEqual({});
    expect(writeHomeTourState).toHaveBeenCalledWith({ wish: 'done' });
  });
});
