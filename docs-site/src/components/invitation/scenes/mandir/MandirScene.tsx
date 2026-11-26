'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  GANESH_BLESSING,
  OCCASION_INFO,
  eventMapsUrl,
  formatDay,
  formatTime,
  type Invitation,
} from '@/lib/invitation';
import { eventKind } from '@/lib/invitationTheme';
import { useCountdown } from '../../Countdown';
import { EventIcon } from '../../ornaments';
import { useScene } from '../../scroll';
import { FooterBlock, MomentsBlock, ReplyBlock, VenueBlock } from '../Closing';
import type { SceneContext } from '../context';
import { fitNameSize } from '../typography';
import baseStyles from '../../invitation.module.css';
import { Gathbandhan } from './Gathbandhan';
import { AisleFloor, Footprint, Kalash, LampStand, Mandap, SmallDiya, TempleDefs, Toran } from './MandirArt';
import { MandirGate } from './MandirGate';
import { lampLightsAt } from './temple';
import styles from './mandir.module.css';

/** The lamps down both sides of the aisle, nearest first, in units of the 400 by 800 stage. */
const PAIRS = 6;
const LAMPS = Array.from({ length: PAIRS }, (_, pair) => {
  const t = pair / (PAIRS - 1);
  const ease = t ** 0.85;
  return {
    pair,
    bottom: 26 + 300 * ease,
    side: 36 + 128 * ease,
    scale: 1 - 0.7 * ease,
    lights: lampLightsAt(pair, PAIRS),
  };
});

/** Marigold petals falling through the courtyard: positions fixed, so the server and the phone agree. */
const PETALS = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 41 + 7) % 100,
  delay: ((i * 37) % 70) / 10,
  duration: 9 + ((i * 23) % 60) / 10,
  sway: ((i * 29) % 80) - 40,
  gold: i % 3 === 0,
}));

/** What joins the two names: "weds" at a wedding, an ampersand otherwise. */
function joiner(invitation: Invitation): string {
  return invitation.occasion === 'wedding' ? 'weds' : '&';
}

/** The countdown as four small brass bells; the seconds bell gives a little swing each second. */
function BellCountdown({ ctx }: { ctx: SceneContext }) {
  const countdown = useCountdown(ctx.invitation);
  if (!countdown) return null;
  if (countdown.over) {
    return <p className={styles.over}>{countdown.today ? 'It is today' : 'Thank you for celebrating with us'}</p>;
  }
  const { parts } = countdown;
  const cells: Array<[string, number | null]> = [
    ['Days', parts?.days ?? null],
    ['Hours', parts?.hours ?? null],
    ['Minutes', parts?.minutes ?? null],
    ['Seconds', parts?.seconds ?? null],
  ];
  return (
    <div className={styles.bells} role="timer" aria-label="Time until the celebration begins">
      {cells.map(([label, value]) => (
        <div key={label} className={styles.bellCell}>
          <span className={styles.bellHook} aria-hidden />
          <span
            key={label === 'Seconds' ? `s${value ?? 'x'}` : label}
            className={styles.bellPlate}
            data-tick={label === 'Seconds' ? '' : undefined}
          >
            <span className={styles.bellNumber}>{value === null ? '--' : String(value).padStart(2, '0')}</span>
          </span>
          <span className={styles.bellLabel}>{label}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * The celebrations as a path of kumkum footprints, the prints a bride leaves stepping into her new
 * home. Each event is a stop on it, with its own small picture, the way there and a lamp the guest
 * lights to say they will come (the lamps they light are carried onto their reply).
 */
function TemplePath({ ctx }: { ctx: SceneContext }) {
  const { invitation, theme, entries, lit } = ctx;
  const all = entries.length > 0 && lit.size === entries.length;
  return (
    <section className={styles.path} aria-labelledby="path-title">
      <p className={styles.kicker} data-reveal="up">
        The celebrations
      </p>
      <h2 className={styles.sectionTitle} id="path-title" data-reveal="up">
        Walk with us
      </h2>
      <p className={styles.pathIntro} data-reveal="up">
        {theme.copy.tokenIntro}
      </p>
      <ol className={styles.steps}>
        {entries.map((event, index) => {
          const on = lit.has(index);
          const title = event.title || OCCASION_INFO[invitation.occasion].label;
          return (
            <li key={`${event.title}-${index}`} className={styles.step}>
              <div className={styles.feet} data-reveal="up" aria-hidden>
                <Footprint className={styles.foot} left />
                <Footprint className={`${styles.foot} ${styles.footRight}`} />
              </div>
              <article className={styles.eventCard} data-reveal="up" data-lit={on ? '' : undefined}>
                <span className={styles.eventBadge} aria-hidden>
                  <EventIcon kind={eventKind(title)} className={styles.eventIcon} />
                </span>
                <h3 className={styles.eventTitle}>{title}</h3>
                <p className={styles.eventWhen}>
                  {formatDay(event.date, 'weekday')} · {formatDay(event.date, 'short')}
                </p>
                {event.time ? <p className={styles.eventTime}>{formatTime(event.time)} onwards</p> : null}
                {event.venue ? <p className={styles.eventVenue}>{event.venue}</p> : null}
                <div className={styles.eventActions}>
                  <a
                    className={styles.chip}
                    href={eventMapsUrl(invitation, event)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Directions
                  </a>
                  <a className={styles.chip} href={`/api/v1/cards/${ctx.slug}/calendar`}>
                    Save the date
                  </a>
                </div>
                <button
                  type="button"
                  className={styles.lampButton}
                  aria-pressed={on}
                  onClick={(e) => ctx.toggleToken(index, e.currentTarget)}
                >
                  <SmallDiya className={styles.lampArt} lit={on} />
                  <span>{on ? 'Lamp lit: you will be there' : `${theme.copy.tokenDo} a lamp if you will come`}</span>
                </button>
              </article>
            </li>
          );
        })}
      </ol>
      {all ? (
        <p className={styles.pathDone} data-reveal="up">
          {theme.copy.tokenDone}
        </p>
      ) : null}
    </section>
  );
}

/**
 * The temple invitation, drawn rather than photographed. Ring the bell and the carved doors open;
 * scroll and you walk down the aisle as the lamps light one by one ahead of you, towards a mandap
 * where the names appear. Then the families' words, with the names to bless with a toss of akshata;
 * the date, revealed by tying the gathbandhan; a countdown of small bells; and the celebrations as a
 * path of kumkum footprints, each with a lamp to light. The reply closes the page.
 */
export function MandirScene({ ctx }: { ctx: SceneContext }) {
  const { invitation, opened, gateGone, hostLine } = ctx;
  const walk = useScene<HTMLDivElement>('pin');
  const sentinel = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState(false);
  const [blessings, setBlessings] = useState(0);
  const info = OCCASION_INFO[invitation.occasion];
  const blessing = invitation.blessing === 'ganesh';
  const nameSize = fitNameSize(invitation.nameOne.length >= invitation.nameTwo.length ? invitation.nameOne : invitation.nameTwo, 300, 30, 46);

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

  const bless = (event: React.MouseEvent<HTMLElement>) => {
    ctx.fire(event.clientX, event.clientY, 'rice', 1);
    setBlessings((count) => count + 1);
  };

  return (
    <>
      <TempleDefs />
      {gateGone ? null : <MandirGate ctx={ctx} />}

      <main className={styles.page} aria-hidden={!opened} inert={!opened}>
        {/* The walk in: a pinned stage that the scroll moves you through. */}
        <div ref={walk} className={styles.walk}>
          <div className={styles.sticky}>
            <div className={styles.sky} />
            <div className={styles.dolly}>
              <Mandap className={styles.mandap} fireClass={styles.fire} />
              <AisleFloor className={styles.floor} />
              <Toran className={styles.hallToran} count={15} />
              {LAMPS.map((lamp) =>
                [-1, 1].map((side) => (
                  <div
                    key={`${lamp.pair}-${side}`}
                    className={styles.lamp}
                    data-right={side > 0 ? '' : undefined}
                    style={
                      {
                        '--t': lamp.lights,
                        '--s': lamp.scale,
                        bottom: `calc(var(--u) * ${lamp.bottom})`,
                        [side < 0 ? 'left' : 'right']: `calc(var(--u) * ${lamp.side})`,
                      } as CSSProperties
                    }
                  >
                    <span className={styles.lampGlow} />
                    <LampStand className={styles.lampStand} flameClass={styles.flame} />
                  </div>
                )),
              )}
            </div>

            <div className={styles.petals} aria-hidden>
              {PETALS.map((petal, i) => (
                <span
                  key={i}
                  className={styles.petal}
                  data-gold={petal.gold ? '' : undefined}
                  style={
                    {
                      left: `${petal.left}%`,
                      animationDelay: `${petal.delay}s`,
                      animationDuration: `${petal.duration}s`,
                      '--sway': `${petal.sway}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>

            <div className={styles.hero}>
              {blessing ? (
                <p className={styles.invocation} lang="sa">
                  {GANESH_BLESSING.heading}
                </p>
              ) : (
                <Kalash className={styles.heroKalash} />
              )}
              <h1 className={styles.heroNames} style={{ '--ns': nameSize } as CSSProperties} aria-label={ctx.title}>
                <span className={styles.heroName} aria-hidden>
                  {invitation.nameOne}
                </span>
                <span className={styles.heroJoin} aria-hidden>
                  {joiner(invitation)}
                </span>
                <span className={`${styles.heroName} ${styles.heroNameTwo}`} aria-hidden>
                  {invitation.nameTwo}
                </span>
              </h1>
              <p className={styles.heroDate}>
                {formatDay(invitation.date, 'weekday')} · {formatDay(invitation.date)}
              </p>
            </div>

            <div className={styles.cue} aria-hidden>
              <span className={styles.cueText}>Scroll to walk in</span>
              <span className={styles.cueArrow} />
            </div>
          </div>
        </div>
        <div ref={sentinel} className={baseStyles.sentinel} aria-hidden />

        {/* The families' words, and the names to bless. */}
        <section className={styles.families} aria-label="The invitation">
          <Toran className={styles.sectionToran} count={11} />
          <Kalash className={styles.kalash} />
          {blessing ? (
            <div className={styles.shloka} data-reveal="up">
              <p className={styles.shlokaVerse} lang="sa">
                {GANESH_BLESSING.verse}
              </p>
              <p className={styles.shlokaMeaning}>{GANESH_BLESSING.meaning}</p>
            </div>
          ) : null}
          <p className={styles.hostLine} data-reveal="up">
            {hostLine}
          </p>
          <p className={styles.lead} data-reveal="up">
            {info.lead}
          </p>

          <button type="button" className={styles.blessNames} onClick={bless} data-reveal="zoom" aria-label={`Bless ${ctx.title} with akshata`}>
            <span className={styles.blessName}>{invitation.nameOne}</span>
            <span className={styles.blessJoin}>{joiner(invitation)}</span>
            <span className={styles.blessName}>{invitation.nameTwo}</span>
          </button>
          <p className={styles.blessNote} aria-live="polite">
            {blessings === 0
              ? ctx.theme.copy.showerHint
              : `${blessings} ${blessings === 1 ? 'handful' : 'handfuls'} of akshata, with your blessings`}
          </p>
          {invitation.tagline ? (
            <p className={styles.tagline} data-reveal="up">
              {invitation.tagline}
            </p>
          ) : null}

          {ctx.photos[0] ? (
            <figure className={styles.portrait} data-reveal="zoom">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ctx.photos[0]} alt="" draggable={false} />
              <Toran className={styles.varmala} count={9} />
            </figure>
          ) : null}
        </section>

        <Gathbandhan invitation={invitation} onTie={(knot) => ctx.fireFrom(knot, 'rice', 1.4)} />

        <section className={styles.counting} aria-label="Countdown">
          <p className={styles.kicker} data-reveal="up">
            Counting down
          </p>
          <h2 className={styles.sectionTitle} data-reveal="up">
            Until the pheras
          </h2>
          <div data-reveal="up" style={{ '--i': 1 } as CSSProperties}>
            <BellCountdown ctx={ctx} />
          </div>
          <div className={styles.actions} data-reveal="up" style={{ '--i': 2 } as CSSProperties}>
            {ctx.hasReply ? (
              <a className={styles.solid} href="#rsvp" onClick={ctx.goToReply}>
                RSVP
              </a>
            ) : null}
            <a className={styles.ghost} href={`/api/v1/cards/${ctx.slug}/calendar`}>
              Add to calendar
            </a>
          </div>
        </section>

        <TemplePath ctx={ctx} />

        {invitation.dressCode ? (
          <p className={styles.dress} data-reveal="up">
            Dress code <span>{invitation.dressCode}</span>
          </p>
        ) : null}

        <div className={baseStyles.wrap}>
          <VenueBlock ctx={ctx} />
        </div>
        <MomentsBlock ctx={ctx} />
        <ReplyBlock ctx={ctx} />
        <FooterBlock ctx={ctx} />
      </main>

      {ctx.hasReply ? (
        <a
          className={baseStyles.pill}
          href="#rsvp"
          onClick={ctx.goToReply}
          data-show={pill && gateGone ? '' : undefined}
          tabIndex={pill ? 0 : -1}
        >
          RSVP
        </a>
      ) : null}
    </>
  );
}
