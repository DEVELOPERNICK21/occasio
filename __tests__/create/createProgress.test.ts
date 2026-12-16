import { flowFor, getCreateProgress } from '../../src/features/create/domain/createProgress';

const states = (input: Parameters<typeof getCreateProgress>[0]) =>
  getCreateProgress(input).stages.map((stage) => stage.state);

describe('the steps of making a card', () => {
  it('are four: design, photos, details, share', () => {
    expect(flowFor(false)).toEqual(['design', 'photos', 'details', 'share']);
    expect(getCreateProgress({ stage: 'details' })).toMatchObject({ current: 3, total: 4 });
  });

  it('are three for a card with no photos, with no gap in the numbering', () => {
    expect(flowFor(true)).toEqual(['design', 'details', 'share']);
    expect(getCreateProgress({ stage: 'details', noPhotos: true })).toMatchObject({ current: 2, total: 3 });
  });

  it('ticks what is behind, and the current step as soon as it has what it needs', () => {
    expect(states({ stage: 'photos' })).toEqual(['done', 'current', 'todo', 'todo']);
    expect(states({ stage: 'photos', ready: true })).toEqual(['done', 'done', 'todo', 'todo']);
  });

  it('ticks every step once the link is made', () => {
    expect(states({ stage: 'share', finished: true })).toEqual(['done', 'done', 'done', 'done']);
    expect(getCreateProgress({ stage: 'share', finished: true }).line).toBe('All done. Your link is ready.');
  });

  it('says what is done and what comes next, without claiming photos there never were', () => {
    expect(getCreateProgress({ stage: 'photos' }).line).toBe('Design picked. Now your photos.');
    expect(getCreateProgress({ stage: 'details' }).line).toBe('Halfway there. Now the details.');
    expect(getCreateProgress({ stage: 'details', noPhotos: true }).line).toBe('Design picked. Now the details.');
    expect(getCreateProgress({ stage: 'details', ready: true }).line).toBe('That is everything. One step left.');
  });
});
