import { audienceArt } from './art/audienceArt';
import { TilePicture } from './TilePicture';

/** The picture on each "who is it for" tile, drawn by both Create home and onboarding. */

/** The shape of the files. Any shorter and the children at the bottom of the family picture are cut. */
const SHAPE = 440 / 400;
const FADE_HEIGHT = 18;

type Props = {
  audience: string;
  /** Grid position, so neighbouring pictures do not move in step. */
  index: number;
  /** Held under a finger, or the chosen one. */
  leaning: boolean;
  /** Goes up by one each time the marks should rise. 0 means not touched yet. */
  burst: number;
};

export function AudiencePicture({ audience, ...motion }: Props) {
  return (
    <TilePicture
      art={audienceArt(audience)}
      id={`audience-${audience}`}
      shape={SHAPE}
      fadeHeight={FADE_HEIGHT}
      {...motion}
    />
  );
}
