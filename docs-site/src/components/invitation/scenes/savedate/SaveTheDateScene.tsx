'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { OCCASION_INFO, formatDay, type Invitation } from '@/lib/invitation';
import { haptic, prefersReducedMotion } from '../../scroll';
import type { SceneContext } from '../context';
import { mandirFonts } from '../mandir/fonts';
import { ART, INK_HEART, WEEKDAYS } from './art';
import { cellOf, daysIn, heartPath, monthGrid } from './calendar';
import { SaveVideo } from './SaveVideo';
import { PETALS, T } from './timeline';
import styles from './savedate.module.css';


/** When the heart first appears (after the heading and the month have arrived), and each hop. */
const HEART_STARTS_MS = T.heart.start * 1000;
const HOP_MS = T.heart.hop * 1000;

/** "For Our Wedding Ceremony", "For Our Engagement Ceremony", "For Our Anniversary". */
export function headingFor(invitation: Invitation): string {
  if (invitation.occasion === 'anniversary') return 'For Our Anniversary';
  const noun = OCCASION_INFO[invitation.occasion].noun;
  return `For Our ${noun.charAt(0).toUpperCase()}${noun.slice(1)} Ceremony`;
}

/** The town, from the end of the address ("Dhayari, Pune" gives "Pune"). */
export function townOf(invitation: Invitation): string {
  const parts = invitation.venueAddress.split(',').map((part) => part.trim()).filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 2]! : (parts[0] ?? '');
}

/** True once a picture has loaded; false if it is not there (yet). */
function useArt(src: string): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const image = new Image();
    image.onload = () => setOk(true);
    image.onerror = () => setOk(false);
    image.src = src;
  }, [src]);
  return ok;
}

/** The heading set along an arch, its letters arriving one after the other as if being written. */
function ArchedHeading({ text }: { text: string }) {
  return (
    <svg className={styles.arch} viewBox="0 0 400 120" role="img" aria-label={text}>
      <path id="sd-arch" d="M 4 116 Q 200 -6 396 116" fill="none" />
      <text className={styles.archText}>
        <textPath href="#sd-arch" startOffset="50%" textAnchor="middle">
          {Array.from(text).map((letter, i) => (
            <tspan key={i} style={{ animationDelay: `${0.9 + i * 0.045}s` }}>
              {letter}
            </tspan>
          ))}
        </textPath>
      </text>
    </svg>
  );
}

/** A heart drawn by hand in red ink, the loop of the pen overlapping where it started. */
function InkHeart() {
  return (
    <svg viewBox="0 0 48 44" aria-hidden>
      <path d={INK_HEART} />
    </svg>
  );
}

/**
 * Save the date, as one floral card, after a reel the host liked: the banner writes itself, the
 * heading arcs in letter by letter, the month appears on a watercolour patch, the couple ride in on a
 * scooter, and a hand-drawn heart hops from date to date before it settles on theirs. A tap on the
 * calendar sends it looking again. Then the names and the day, and a button to put it in a calendar.
 *
 * The whole invitation is this one screen: no gate, no scroll. With reduced motion everything is
 * already in place and the heart sits on the date.
 */
export function SaveTheDateScene({ ctx }: { ctx: SceneContext }) {
  const { invitation } = ctx;
  const grid = useMemo(() => monthGrid(invitation.date), [invitation.date]);
  const path = useMemo(() => (grid ? heartPath(grid.day, daysIn(grid)) : []), [grid]);
  const [step, setStep] = useState(-1);
  const [run, setRun] = useState(0);
  const frame = useArt(ART.frame);
  const rose = useArt(ART.rose);
  const couple = useArt(ART.couple);
  const started = useRef(false);

  // The card is the whole invitation, so it counts as opened as soon as it is shown.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    ctx.open(window.innerWidth / 2, window.innerHeight / 2);
    ctx.gone();
  }, [ctx]);

  useEffect(() => {
    if (path.length === 0) return undefined;
    if (prefersReducedMotion()) {
      setStep(path.length - 1);
      return undefined;
    }
    const begin = run === 0 ? HEART_STARTS_MS : 120;
    const timers = path.map((_, i) =>
      window.setTimeout(() => {
        setStep(i);
        if (i === path.length - 1) haptic(18);
      }, begin + i * HOP_MS),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [path, run]);

  if (!grid) return null;
  const landed = step === path.length - 1;
  const at = step >= 0 ? cellOf(grid, path[step]!) : cellOf(grid, grid.day);
  const town = townOf(invitation);
  const when = [formatDay(invitation.date, 'weekday'), formatDay(invitation.date), town].filter(Boolean).join(' · ');

  return (
    <main className={`${styles.card} ${mandirFonts}`} data-frame={frame ? '' : undefined}>
      <div className={styles.stage}>
        <div className={styles.frame} aria-hidden />
        <div className={styles.petals} aria-hidden>
          {PETALS.map((petal, i) => (
            <span
              key={i}
              className={styles.petal}
              data-kind={petal.kind}
              style={
                {
                  left: `${petal.left}%`,
                  '--s': petal.size,
                  '--d': `${petal.duration}s`,
                  '--delay': `${petal.delay}s`,
                  '--sway': `calc(var(--u) * ${petal.sway})`,
                  '--spin': `${petal.spin}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <p className={styles.banner}>{ctx.theme.copy.gateEyebrow}</p>
        <ArchedHeading text={headingFor(invitation)} />

        <div className={styles.month} aria-hidden>
          <span className={styles.monthName}>{grid.monthName}</span>
          <span className={styles.year}>{grid.year}</span>
        </div>

        <button
          type="button"
          className={styles.calendar}
          data-rose={rose ? '' : undefined}
          onClick={() => setRun((count) => count + 1)}
          aria-label={`${grid.monthName} ${grid.year}, with the ${grid.day}${ordinal(grid.day)} circled. Tap to find the date again.`}
        >
          <span className={styles.patch} aria-hidden />
          <span className={styles.weekdays} aria-hidden>
            {WEEKDAYS.map((letter, i) => (
              <span key={i}>{letter}</span>
            ))}
          </span>
          <span className={styles.days} aria-hidden style={{ '--rows': grid.weeks.length } as CSSProperties}>
            {grid.weeks.flat().map((day, i) => (
              <span
                key={i}
                className={styles.day}
                data-target={day === grid.day ? '' : undefined}
                data-landed={day === grid.day && landed ? '' : undefined}
                style={{ '--i': Math.floor(i / 7) } as CSSProperties}
              >
                {day ?? ''}
              </span>
            ))}
            {step >= 0 ? (
              <span
                className={styles.heart}
                data-landed={landed ? '' : undefined}
                style={{ '--col': at.col, '--row': at.row } as CSSProperties}
              >
                <span key={`${run}-${step}`} className={styles.heartHop}>
                  <InkHeart />
                </span>
              </span>
            ) : null}
          </span>
        </button>

        <div className={styles.names}>
          <h1 className={styles.couple}>{ctx.title}</h1>
          <p className={styles.when}>{when}</p>
        </div>

        {couple ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.ride} src={ART.couple} alt="" aria-hidden draggable={false} />
        ) : null}

        <div className={styles.saves}>
          <SaveVideo invitation={invitation} title={ctx.title} banner={ctx.theme.copy.gateEyebrow} when={when} heading={headingFor(invitation)} />
          <a className={styles.save} {...ctx.calendarLink()}>
            Add to calendar
          </a>
        </div>
      </div>
    </main>
  );
}

/** "st", "nd", "rd" or "th", for the label read aloud. */
function ordinal(day: number): string {
  if (day % 100 >= 11 && day % 100 <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][day % 10] ?? 'th';
}
