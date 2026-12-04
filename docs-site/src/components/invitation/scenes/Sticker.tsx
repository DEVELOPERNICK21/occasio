'use client';

import type { MouseEvent } from 'react';

/** The squash and spring of a tapped sticker, restarted on every tap (styled by `[data-boing]`). */
export function boing(element: HTMLElement): void {
  element.removeAttribute('data-boing');
  void element.offsetWidth;
  element.setAttribute('data-boing', '');
  element.addEventListener('animationend', () => element.removeAttribute('data-boing'), { once: true });
}

type Props = {
  src: string;
  className: string;
  reveal?: 'up' | 'zoom';
  /** What else a tap does: confetti from the point touched, for instance. */
  onTap?: (event: MouseEvent<HTMLElement>) => void;
};

/**
 * One of the party stickers: loaded late and always a small game. Tap it and it springs; the page
 * can add confetti. Nothing here is needed to read or answer the invitation, so it stays out of the
 * reading order and the tab order.
 */
export function Sticker({ src, className, reveal, onTap }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      data-reveal={reveal}
      data-play=""
      onClick={(event) => {
        boing(event.currentTarget);
        onTap?.(event);
      }}
    />
  );
}
