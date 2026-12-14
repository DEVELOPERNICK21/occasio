'use client';

import type { CSSProperties } from 'react';
import { playHorn } from '@/lib/experience/sfx';
import { OCCASION_INFO, formatDay, formatTime } from '@/lib/invitation';
import { useCountdown } from '../../Countdown';
import { CoupleParents, Invocation } from '../../Invocation';
import { useScene } from '../../scroll';
import { FooterBlock, ReplyBlock } from '../Closing';
import { CEREMONY_ART } from '../ceremony/art';
import { CoupleRide, EventPhoto, Farewell, HostPhotos, PictureVenue, ceremonyFonts } from '../ceremony/Ceremony';
import type { SceneContext } from '../context';
import { dateSpan } from '../dates';
import { mandirFonts } from '../mandir/fonts';
import { BaraatGate } from './BaraatGate';
import { Marigolds } from './BaraatArt';
import styles from './baraat.module.css';

/** The days, hours, minutes and seconds as four number plates, like the ones on a wedding car. */
function PlateCountdown({ ctx }: { ctx: SceneContext }) {
  const countdown = useCountdown(ctx.invitation);
  if (!countdown) return null;
  if (countdown.over) {
    return <p className={styles.over}>{countdown.today ? 'It is today' : 'Thank you for celebrating with us'}</p>;
  }
  const { parts } = countdown;
  const cells: Array<[string, number | null]> = [
    ['Days', parts?.days ?? null],
    ['Hours', parts?.hours ?? null],
    ['Mins', parts?.minutes ?? null],
    ['Secs', parts?.seconds ?? null],
  ];
  return (
    <div className={styles.plates} role="timer" aria-label="Time until the celebration begins">
      {cells.map(([label, value]) => (
        <div key={label} className={styles.plate}>
          <span key={label === 'Secs' ? label : (value ?? 'x')} className={styles.plateNumber}>
            {value === null ? '--' : String(value).padStart(2, '0')}
          </span>
          <span className={styles.plateLabel}>{label}</span>
        </div>
      ))}
    </div>
  );
}

type StopProps = {
  index: number;
  event: SceneContext['entries'][number];
  hung: boolean;
  onHonk: (index: number, element: HTMLElement) => void;
  copy: SceneContext['theme']['copy'];
};

/** One stop on the road: the celebration's photograph with its name on it. It comes into focus as you reach it. */
function Stop({ index, event, hung, onHonk, copy }: StopProps) {
  const ref = useScene<HTMLLIElement>('pass');
  return (
    <li ref={ref} className={styles.stop} data-hung={hung ? '' : undefined}>
      <div className={styles.board}>
        <div className={styles.stopShot}>
          <EventPhoto title={event.title} className={styles.stopPhoto} />
          {hung ? <Marigolds small /> : null}
          <p className={styles.stopNumber}>Stop {index + 1}</p>
          <h3 className={styles.stopTitle}>{event.title}</h3>
        </div>
        <div className={styles.stopBody}>
          <p className={styles.stopWhen}>
            {formatDay(event.date, 'weekday')}, {formatDay(event.date, 'short')}
            {event.time ? <span> · {formatTime(event.time)}</span> : null}
          </p>
          {event.venue ? <p className={styles.stopPlace}>{event.venue}</p> : null}
          <button
            type="button"
            className={styles.honk}
            aria-pressed={hung}
            aria-label={`${hung ? copy.tokenUndo : copy.tokenDo} a ${copy.token} for ${event.title}`}
            onClick={(click) => onHonk(index, click.currentTarget)}
          >
            {hung ? 'Garland hung' : 'Honk and hang a garland'}
          </button>
        </div>
      </div>
    </li>
  );
}

/**
 * The baraat road. Honk the horn on a photograph of the dressed car under its marigold arches and the
 * view drives into the page, which opens on the same road with the names in the evening sky. Each
 * celebration is a stop on the way down, shown in its own photograph; honk at a stop to hang a
 * garland over it, and the road ends under a marigold toran, where the two of them ride in.
 */
export function BaraatScene({ ctx }: { ctx: SceneContext }) {
  const { invitation, opened, gateGone, lit, hostLine } = ctx;
  const info = OCCASION_INFO[invitation.occasion];
  const honk = (index: number, element: HTMLElement) => {
    if (!lit.has(index)) playHorn(0.7);
    ctx.toggleToken(index, element);
  };

  const first = ctx.entries[0];
  const last = ctx.entries[ctx.entries.length - 1];

  return (
    <div className={`${styles.scene} ${ceremonyFonts} ${mandirFonts}`}>
      <div className={styles.backdrop} aria-hidden />

      {gateGone ? null : <BaraatGate ctx={ctx} />}

      <main className={styles.main} aria-hidden={!opened} inert={!opened}>
        <div className={styles.strip}>
          <section className={styles.hero}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.heroPhoto} src={CEREMONY_ART.baraatRoad} alt="" aria-hidden draggable={false} />
            <div className={styles.heroText}>
              <Invocation blessing={invitation.blessing} className={styles.invocation} />
              <p className={styles.host}>{hostLine}</p>
              <p className={styles.forLine}>invite you to the {info.noun} of</p>
              <h1 className={styles.names} aria-label={ctx.title}>
                <span aria-hidden>{invitation.nameOne}</span>
                {invitation.nameTwo ? (
                  <>
                    <span className={styles.amp} aria-hidden>
                      &amp;
                    </span>
                    <span aria-hidden>{invitation.nameTwo}</span>
                  </>
                ) : null}
              </h1>
              <p className={styles.span}>{dateSpan(first?.date ?? invitation.date, last?.date ?? invitation.date)}</p>
            </div>
          </section>

          {invitation.tagline || invitation.parentsOne || invitation.parentsTwo ? (
            <section className={styles.intro} data-reveal="up">
              {invitation.tagline ? <p className={styles.tagline}>{invitation.tagline}</p> : null}
              <CoupleParents invitation={invitation} className={styles.parents} />
            </section>
          ) : null}

          <section className={styles.counting} aria-label="Countdown">
            <p className={styles.kicker} data-reveal="up">
              Counting down
            </p>
            <div data-reveal="up" style={{ '--i': 1 } as CSSProperties}>
              <PlateCountdown ctx={ctx} />
            </div>
            <div className={styles.actions} data-reveal="up" style={{ '--i': 2 } as CSSProperties}>
              {ctx.hasReply ? (
                <a className={styles.solid} href="#rsvp" onClick={ctx.goToReply}>
                  RSVP
                </a>
              ) : null}
              <a className={styles.ghost} {...ctx.calendarLink()}>
                Save the date
              </a>
            </div>
          </section>

          <section className={styles.roadSection} aria-labelledby="road-title">
            <p className={styles.kicker} data-reveal="up">
              {ctx.entries.length > 1 ? 'The celebrations' : 'The day'}
            </p>
            <h2 className={styles.roadTitle} id="road-title" data-reveal="up" style={{ '--i': 1 } as CSSProperties}>
              {lit.size >= ctx.entries.length && lit.size > 0 ? ctx.theme.copy.tokenDone : ctx.theme.copy.tokenIntro}
            </h2>
            <p className={styles.roadCount} aria-live="polite" data-reveal="up" style={{ '--i': 2 } as CSSProperties}>
              <span className={styles.roadNumber}>{lit.size}</span> of {ctx.entries.length}{' '}
              {ctx.entries.length === 1 ? ctx.theme.copy.token : ctx.theme.copy.tokens}
            </p>
            <ol className={styles.road}>
              {ctx.entries.map((event, index) => (
                <Stop
                  key={`${event.title}-${event.date}-${event.time}`}
                  index={index}
                  event={event}
                  hung={lit.has(index)}
                  onHonk={honk}
                  copy={ctx.theme.copy}
                />
              ))}
            </ol>
          </section>
        </div>

        <div className={styles.after}>
          <div className={styles.destination}>
            <Marigolds />
            <CoupleRide className={styles.arrivedRide} />
            <p className={styles.arrived}>You have arrived</p>
          </div>
          <PictureVenue ctx={ctx} picture={CEREMONY_ART.baraatRoad} focus="50% 44%" />
          <HostPhotos ctx={ctx} />
          <ReplyBlock ctx={ctx} />
          <Farewell ctx={ctx} picture={CEREMONY_ART.baraatRoad} focus="50% 82%" couple={false} />
          <FooterBlock ctx={ctx} />
        </div>
      </main>
    </div>
  );
}
