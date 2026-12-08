'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatDay, mapsUrl, type Invitation } from '@/lib/invitation';
import { eventKind } from '@/lib/invitationTheme';
import { prefersReducedMotion, useScene } from '../../scroll';
import type { SceneContext } from '../context';
import { CEREMONY_ART, EVENT_ART } from './art';
import styles from './ceremony.module.css';

/**
 * The lettering of the ceremony designs, the one Temple bells set: a high-contrast serif for names
 * and headings and a calligraphic script for the asides. Put on a design's outermost element with
 * `mandirFonts`, it changes the fonts its own styles already name.
 */
export const ceremonyFonts = styles.fonts;

/** What joins the two names: "weds" at a wedding, an ampersand otherwise. */
export function joiner(invitation: Invitation): string {
  return invitation.occasion === 'wedding' ? 'weds' : '&';
}

/**
 * A photograph across the whole width between two parts of the page, its edges melting into the
 * paper, drifting a little slower than the page as it passes.
 */
export function PhotoBand({ src, focus = '50% 50%' }: { src: string; focus?: string }) {
  const band = useScene<HTMLDivElement>('pass');
  return (
    <div ref={band} className={styles.band} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.bandPhoto} src={src} alt="" loading="lazy" draggable={false} style={{ objectPosition: focus }} />
    </div>
  );
}

/** The two of them as they will be at a celebration, from its title (EVENT_ART). */
export function EventArt({ title, className }: { title: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`${styles.eventArt} ${className ?? ''}`}
      src={EVENT_ART[eventKind(title)]}
      alt=""
      aria-hidden
      draggable={false}
      loading="lazy"
    />
  );
}

/**
 * The two of them on their scooter, riding in from the right when the guest reaches them and then
 * idling there. The wrapper is what is watched (the picture starts off to the side, where it could
 * never be seen); with less motion, or no script, they are simply there.
 */
export function CoupleRide({ className }: { className?: string }) {
  const spot = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<'still' | 'waiting' | 'arrived'>('still');

  useEffect(() => {
    const el = spot.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    setPhase('waiting');
    const observer = new IntersectionObserver(
      (seen) => {
        if (seen.some((entry) => entry.isIntersecting)) {
          setPhase('arrived');
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={spot} className={`${styles.rideSpot} ${className ?? ''}`} data-phase={phase} aria-hidden>
      {/* Far down the page, so it must not compete with the entrance for the connection. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.ride} src={CEREMONY_ART.couple} alt="" draggable={false} decoding="async" loading="lazy" />
    </span>
  );
}

type VenueProps = {
  ctx: SceneContext;
  /** The picture in the card's window, and the part of it to keep in view. */
  picture: string;
  focus?: string;
};

/** Where it is: a card with the place in an arched window over its name, and the way there. */
export function PictureVenue({ ctx, picture, focus = '50% 50%' }: VenueProps) {
  const { invitation } = ctx;
  return (
    <section className={styles.venue} aria-labelledby="venue-title">
      <p className={styles.kicker} data-reveal="up">
        The venue
      </p>
      <div className={styles.venueCard} data-reveal="up">
        <div className={styles.venueWindow} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.venuePhoto} src={picture} alt="" draggable={false} loading="lazy" style={{ objectPosition: focus }} />
        </div>
        <h2 className={styles.venueName} id="venue-title">
          {invitation.venueName}
        </h2>
        {invitation.venueAddress ? <p className={styles.venueAddress}>{invitation.venueAddress}</p> : null}
        <a className={styles.solid} href={mapsUrl(invitation)} target="_blank" rel="noopener noreferrer">
          Open in Maps
        </a>
      </div>
    </section>
  );
}

/**
 * The host's photographs, each across the page with its edges melting into the paper (not a stack
 * of prints to swipe), and their note after the first. `skip` leaves out photos the design has
 * already shown.
 */
export function HostPhotos({ ctx, skip = 0 }: { ctx: SceneContext; skip?: number }) {
  const photos = ctx.photos.slice(skip, skip + 4);
  const note = ctx.card.message ? (
    <p className={styles.note} data-reveal="up">
      {ctx.card.message}
    </p>
  ) : null;
  if (photos.length === 0) {
    // No photo sent: our bride and groom stand where the first photo would be, unless the design showed them already.
    if (skip > 0 || !ctx.defaultPhoto) return note;
    return (
      <div className={styles.photos}>
        <figure className={styles.ourCouple} data-reveal="zoom">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ctx.defaultPhoto} alt="" draggable={false} loading="lazy" />
        </figure>
        {note}
      </div>
    );
  }
  return (
    <div className={styles.photos}>
      <PhotoBand src={photos[0]!} />
      {note}
      {photos.slice(1).map((photo, i) => (
        <PhotoBand key={`${photo}-${i}`} src={photo} />
      ))}
    </div>
  );
}

type FarewellProps = {
  ctx: SceneContext;
  picture: string;
  focus?: string;
  /** Whether the two of them ride in over it. */
  couple?: boolean;
};

/** The last thing a guest sees: the design's photograph once more, fading into the footer, with the names. */
export function Farewell({ ctx, picture, focus = '50% 50%', couple = true }: FarewellProps) {
  const { invitation } = ctx;
  return (
    <section className={styles.farewell} aria-label="Closing">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.farewellPhoto} src={picture} alt="" aria-hidden draggable={false} loading="lazy" style={{ objectPosition: focus }} />
      <div className={styles.farewellText}>
        {couple ? <CoupleRide className={styles.farewellRide} /> : null}
        <p className={styles.farewellKicker} data-reveal="up">
          With your blessings
        </p>
        <p className={styles.farewellNames} data-reveal="up" style={{ '--i': 1 } as CSSProperties}>
          {invitation.nameOne}
          {invitation.nameTwo ? (
            <>
              <span className={styles.farewellJoin}> {joiner(invitation)} </span>
              {invitation.nameTwo}
            </>
          ) : null}
        </p>
        <p className={styles.farewellDate} data-reveal="up" style={{ '--i': 2 } as CSSProperties}>
          {formatDay(invitation.date, 'weekday')} · {formatDay(invitation.date)}
        </p>
      </div>
    </section>
  );
}
