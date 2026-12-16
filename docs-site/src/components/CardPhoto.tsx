'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ImgHTMLAttributes,
  type ReactNode,
} from 'react';
import { frameStyle, type PhotoFrame } from '@/lib/photoFrame';
import type { RecipientCard } from '@/lib/recipientCard';

/** Each of the card's photo addresses, with the frame its sender gave it. */
const Frames = createContext<ReadonlyMap<string, PhotoFrame>>(new Map());

export function PhotoFramesProvider({ card, children }: { card: RecipientCard; children: ReactNode }) {
  const lookup = useMemo(() => {
    const map = new Map<string, PhotoFrame>();
    (card.mediaUrls ?? []).forEach((url, i) => {
      const frame = card.photoFrames?.[i];
      if (frame) map.set(url.trim(), frame);
    });
    return map;
  }, [card.mediaUrls, card.photoFrames]);
  return <Frames.Provider value={lookup}>{children}</Frames.Provider>;
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src: string };

/** A see-through picture of the photo's own size, so the layout does not move when it stands in. */
const clearPicture = (width: number, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`,
  )}`;

/**
 * An `<img>` that shows the part of a sender's photo they chose. For any other picture (ours, or an
 * old card's photo) it is a plain `<img>`.
 */
export function CardPhoto({ src, style, alt = '', ...rest }: Props) {
  const frame = useContext(Frames).get(src);
  const ref = useRef<HTMLImageElement>(null);
  const [photo, setPhoto] = useState<{ width: number; height: number } | null>(null);
  const [fitted, setFitted] = useState<CSSProperties | null>(null);

  // The crop depends on the shape of the photo, measured apart from the picture on the page...
  useEffect(() => {
    setPhoto(null);
    if (!frame) return undefined;
    const probe = new Image();
    probe.onload = () => setPhoto({ width: probe.naturalWidth, height: probe.naturalHeight });
    probe.src = src;
    return () => {
      probe.onload = null;
    };
  }, [frame, src]);

  // ...and on the shape of its spot.
  useEffect(() => {
    const image = ref.current;
    if (!image || !frame || !photo?.width || !photo.height) {
      setFitted(null);
      return undefined;
    }
    const fit = () => {
      if (!image.clientWidth || !image.clientHeight) return;
      setFitted(frameStyle(image.clientWidth / image.clientHeight, photo.width / photo.height, frame));
    };
    fit();
    const watcher = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    watcher?.observe(image);
    return () => watcher?.disconnect();
  }, [frame, photo]);

  // Until the photo has loaded, lean towards the chosen point so it does not jump far.
  const first: CSSProperties | undefined = frame
    ? { objectPosition: `${frame.x * 100}% ${frame.y * 100}%`, ...(frame.whole ? { objectFit: 'contain' } : {}) }
    : undefined;
  const zoomed = photo && fitted?.backgroundSize ? photo : null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={zoomed ? clearPicture(zoomed.width, zoomed.height) : src}
      alt={alt}
      {...rest}
      style={
        frame
          ? { ...style, ...(fitted ?? first), ...(zoomed ? { backgroundImage: `url(${JSON.stringify(src)})` } : {}) }
          : style
      }
    />
  );
}
