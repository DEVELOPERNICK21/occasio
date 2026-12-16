/**
 * The four steps of making a card or an invitation, and where the person is in them.
 * Copy stays calm and concrete: it says what is done and what comes next, never how excited to feel.
 */

export type CreateStage = 'design' | 'photos' | 'details' | 'share';

const STAGES: readonly CreateStage[] = ['design', 'photos', 'details', 'share'];

export const STAGE_LABELS: Record<CreateStage, string> = {
  design: 'Design',
  photos: 'Photos',
  details: 'Details',
  share: 'Share',
};

export type CreateProgressInput = {
  stage: CreateStage;
  /** Save the date has no photos, so it is three steps. */
  noPhotos?: boolean;
  /** What this step asks for is there, so its tick shows before moving on. */
  ready?: boolean;
  /** The link is made. */
  finished?: boolean;
};

export type StageState = 'done' | 'current' | 'todo';

export type CreateProgress = {
  /** 1-based position in the steps this card goes through. */
  current: number;
  total: number;
  stages: { id: CreateStage; label: string; state: StageState }[];
  /** One line about what is done and what comes next. */
  line: string;
};

export function flowFor(noPhotos: boolean): readonly CreateStage[] {
  return noPhotos ? STAGES.filter((stage) => stage !== 'photos') : STAGES;
}

function lineFor({ stage, noPhotos, ready, finished }: CreateProgressInput): string {
  if (finished) return 'All done. Your link is ready.';
  switch (stage) {
    case 'design':
      return 'Pick the look you like. You can change it later.';
    case 'photos':
      return ready ? 'Photos are in. Nicely done.' : 'Design picked. Now your photos.';
    case 'details':
      if (ready) return 'That is everything. One step left.';
      return noPhotos ? 'Design picked. Now the details.' : 'Halfway there. Now the details.';
    case 'share':
      return 'Last step. Have a look, then send it.';
  }
}

export function getCreateProgress(input: CreateProgressInput): CreateProgress {
  const flow = flowFor(Boolean(input.noPhotos));
  const index = Math.max(0, flow.indexOf(input.stage));

  return {
    current: index + 1,
    total: flow.length,
    stages: flow.map((id, i) => ({
      id,
      label: STAGE_LABELS[id],
      state:
        input.finished || i < index || (i === index && input.ready)
          ? 'done'
          : i === index
            ? 'current'
            : 'todo',
    })),
    line: lineFor(input),
  };
}
