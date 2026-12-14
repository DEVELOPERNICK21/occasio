'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { OCCASION_INFO, calendarEntries, formatDay, formatTime, mapsUrl } from '@/lib/invitation';
import { useCountdown } from '../../Countdown';
import { CoupleParents, Invocation } from '../../Invocation';
import { usePageProgress } from '../../scroll';
import baseStyles from '../../invitation.module.css';
import ceremonyStyles from '../ceremony/ceremony.module.css';
import { EventArt, Farewell, HostPhotos, PictureVenue, ceremonyFonts } from '../ceremony/Ceremony';
import { FooterBlock, ReplyBlock } from '../Closing';
import type { SceneContext } from '../context';
import { mandirFonts } from '../mandir/fonts';
import { fitNameSize } from '../typography';
import { PREWEDDING_ART } from './art';
import { DholGate } from './DholGate';
import { HennaGate } from './HennaGate';
import styles from './prewedding.module.css';

/** Days, hours and minutes to the first part of the day, in three rounds. */
function Countdown({ ctx }: { ctx: SceneContext }) {
  const countdown = useCountdown(ctx.invitation);
  if (!countdown) return null;
  if (countdown.over) return <p className={styles.over}>{countdown.today ? 'It is today' : 'Thank you for celebrating with us'}</p>;
  const { parts } = countdown;
  const cells: Array<[string, number | null]> = [
    ['Days', parts?.days ?? null],
    ['Hours', parts?.hours ?? null],
    ['Minutes', parts?.minutes ?? null],
  ];
  return (
    <div className={styles.rounds} role="timer" aria-label="Time until the celebration begins">
      {cells.map(([label, value]) => (
        <div key={label} className={styles.round}>
          <span className={styles.roundNumber}>{value === null ? '--' : value}</span>
          <span className={styles.roundLabel}>{label}</span>
        </div>
      ))}
    </div>
  );
}

/** What a guest collects for each part of the day: a bangle at the mehendi, a note of music at the sangeet. */
function Token({ sangeet }: { sangeet: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden focusable="false">
      {sangeet ? (
        <path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2v11.5a3 3 0 1 1-2-2.83V7L9 8.33Z" fill="currentColor" />
      ) : (
        <g fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="8.5" strokeWidth="3" />
          <circle cx="12" cy="12" r="8.5" strokeWidth="1" strokeDasharray="1.4 3" stroke="var(--paper)" />
        </g>
      )}
    </svg>
  );
}

/**
 * A mehendi or a sangeet: a game to get in (the henna or the dhol), then the place with the names on
 * it, the countdown, the plan of the day, the venue, the host's photographs and the reply.
 */
export function PreWeddingScene({ ctx }: { ctx: SceneContext }) {
  const { invitation, theme, opened, gateGone, lit } = ctx;
  const { copy, look } = theme;
  const sangeet = look === 'sangeet';
  const art = sangeet ? PREWEDDING_ART.sangeet : PREWEDDING_ART.mehendi;
  const info = OCCASION_INFO[invitation.occasion];
  const entries = calendarEntries(invitation);
  const done = lit.size >= entries.length;
  const progress = usePageProgress<HTMLDivElement>();
  const sentinel = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState(false);
  const size = fitNameSize(ctx.title, 320, 36, 60, 0.42);

  useEffect(() => {
    const reply = document.getElementById('rsvp');
    const marker = sentinel.current;
    if (!opened || !reply || !marker || typeof IntersectionObserver === 'undefined') return undefined;
    let past = false;
    let atReply = false;
    const observer = new IntersectionObserver((seen) => {
      for (const entry of seen) {
        if (entry.target === reply) atReply = entry.isIntersecting;
        else past = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      }
      setPill(past && !atReply);
    });
    observer.observe(marker);
    observer.observe(reply);
    return () => observer.disconnect();
  }, [opened]);

  return (
    <div className={`${styles.scene} ${ceremonyFonts} ${mandirFonts}`}>
      {gateGone ? null : sangeet ? <DholGate ctx={ctx} /> : <HennaGate ctx={ctx} />}
      <div ref={progress} className={baseStyles.progress} aria-hidden />

      <main className={styles.page} aria-hidden={!opened} inert={!opened}>
        <header className={styles.hero} data-night={sangeet ? '' : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.heroPhoto} src={art.backdrop} alt="" aria-hidden draggable={false} />
          <div className={styles.heroText}>
            <Invocation blessing={invitation.blessing} tone={sangeet ? 'light' : 'dark'} />
            <p className={styles.eyebrow}>{ctx.hostLine}</p>
            <p className={styles.lead}>{info.lead}</p>
            <h1 className={styles.names} style={{ '--ns': size } as CSSProperties} aria-label={ctx.title}>
              <span aria-hidden>{invitation.nameOne}</span>
              <span className={styles.amp} aria-hidden>
                &amp;
              </span>
              <span aria-hidden>{invitation.nameTwo}</span>
            </h1>
            {invitation.tagline ? <p className={styles.tagline}>{invitation.tagline}</p> : null}
            <p className={styles.day}>
              {formatDay(invitation.date, 'weekday')} · {formatDay(invitation.date)}
            </p>
          </div>
        </header>
        <div ref={sentinel} className={baseStyles.sentinel} aria-hidden />
        <CoupleParents invitation={invitation} className={styles.parents} />

        <section className={styles.counting} aria-label="Countdown">
          <p className={ceremonyStyles.kicker} data-reveal="up">
            Counting down
          </p>
          <div data-reveal="up" style={{ '--i': 1 } as CSSProperties}>
            <Countdown ctx={ctx} />
          </div>
          <div className={styles.actions} data-reveal="up" style={{ '--i': 2 } as CSSProperties}>
            {ctx.hasReply ? (
              <a className={ceremonyStyles.solid} href="#rsvp" onClick={ctx.goToReply}>
                RSVP
              </a>
            ) : null}
            <a className={styles.ghost} {...ctx.calendarLink()}>
              Save the date
            </a>
          </div>
        </section>

        <section className={styles.plan} aria-labelledby="plan-title">
          <h2 className={styles.heading} id="plan-title" data-reveal="up">
            {entries.length > 1 ? 'The plan' : 'The day'}
          </h2>
          <p className={styles.intro} data-reveal="up" aria-live="polite">
            {done ? copy.tokenDone : copy.tokenIntro}
          </p>
          <p className={styles.tally} data-reveal="up">
            {lit.size} of {entries.length} {entries.length === 1 ? copy.token : copy.tokens}
          </p>
          <ol className={styles.list}>
            {entries.map((event, index) => {
              const picked = lit.has(index);
              return (
                <li
                  key={`${event.title}-${event.date}-${event.time}`}
                  className={styles.event}
                  data-picked={picked ? '' : undefined}
                  data-reveal={index % 2 === 0 ? 'left' : 'right'}
                >
                  <EventArt title={event.title} className={styles.eventPicture} />
                  <div className={styles.eventText}>
                    <p className={styles.eventTime}>
                      {formatDay(event.date, 'short')}
                      {event.time ? ` · ${formatTime(event.time)}` : ''}
                    </p>
                    <h3 className={styles.eventTitle}>{event.title}</h3>
                    {event.venue ? <p className={styles.eventVenue}>{event.venue}</p> : null}
                    <a className={styles.eventLink} {...ctx.calendarLink(event)}>
                      Add to calendar
                    </a>
                  </div>
                  <button
                    type="button"
                    className={styles.token}
                    aria-pressed={picked}
                    aria-label={`${picked ? copy.tokenUndo : copy.tokenDo} the ${copy.token} for ${event.title}`}
                    onClick={(e) => ctx.toggleToken(index, e.currentTarget)}
                  >
                    <Token sangeet={sangeet} />
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        {invitation.dressCode ? (
          <section className={styles.dress} data-reveal="up">
            <p className={ceremonyStyles.kicker}>Dress code</p>
            <p className={styles.dressText}>{invitation.dressCode}</p>
          </section>
        ) : null}

        <PictureVenue ctx={ctx} picture={art.backdrop} focus={sangeet ? '50% 62%' : '50% 68%'} />
        <HostPhotos ctx={ctx} />
        <ReplyBlock ctx={ctx} />
        <Farewell ctx={ctx} picture={art.backdrop} focus="50% 50%" couple={false} />
        <FooterBlock ctx={ctx} />
      </main>

      {ctx.hasReply ? (
        <a className={baseStyles.pill} href="#rsvp" onClick={ctx.goToReply} data-show={pill && gateGone ? '' : undefined} tabIndex={pill ? 0 : -1}>
          RSVP
        </a>
      ) : null}
    </div>
  );
}
