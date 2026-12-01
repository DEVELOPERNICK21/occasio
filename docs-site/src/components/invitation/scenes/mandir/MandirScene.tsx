'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  GANESH_BLESSING,
  OCCASION_INFO,
  eventMapsUrl,
  formatDay,
  formatTime,
  mapsUrl,
  type Invitation,
} from '@/lib/invitation';
import { useCountdown } from '../../Countdown';
import { Invocation } from '../../Invocation';
import { useScene } from '../../scroll';
import { FooterBlock, ReplyBlock } from '../Closing';
import { CoupleRide, EventArt } from '../ceremony/Ceremony';
import type { SceneContext } from '../context';
import { fitNameSize } from '../typography';
import baseStyles from '../../invitation.module.css';
import { MANDIR_ART } from './art';
import { mandirFonts } from './fonts';
import { Gathbandhan } from './Gathbandhan';
import { MandirGate } from './MandirGate';
import { lampLightsAt } from './temple';
import styles from './mandir.module.css';

/**
 * Where the lamp flames are in the aisle photograph, nearest pair first, as percentages of it (the
 * right-hand lamp of each pair mirrors the left), and how wide each one's light spreads.
 */
const FLAMES = [
  { x: 6.5, y: 50.6, size: 22 },
  { x: 23.5, y: 53.4, size: 13 },
  { x: 31, y: 54.4, size: 9 },
  { x: 35.6, y: 55.4, size: 6.5 },
];
const LAMPS = FLAMES.flatMap((flame, pair) =>
  [flame.x, 100 - flame.x].map((x, side) => ({
    key: `${pair}-${side}`,
    x,
    y: flame.y,
    size: flame.size,
    lights: lampLightsAt(pair, FLAMES.length, 0.06, 0.46),
  })),
);

/** Sparks rising from the lamps in the warm air: positions fixed, so the server and the phone agree. */
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  left: 8 + ((i * 47) % 84),
  bottom: 18 + ((i * 31) % 34),
  delay: ((i * 37) % 80) / 10,
  duration: 6 + ((i * 23) % 50) / 10,
  drift: ((i * 29) % 40) - 20,
  size: 2 + (i % 3),
}));

/**
 * A photograph across the whole width between two parts of the page, its edges melting into the
 * paper, drifting a little slower than the page as it passes.
 */
function PhotoBand({ src, focus = '50% 50%' }: { src: string; focus?: string }) {
  const band = useScene<HTMLDivElement>('pass');
  return (
    <div ref={band} className={styles.band} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.bandPhoto} src={src} alt="" loading="lazy" draggable={false} style={{ objectPosition: focus }} />
    </div>
  );
}

/**
 * Rose and marigold petals showered over the guest as they come through the doors, as they are over
 * a baraat at the gate (public/invitation/petal-*.svg, shaded and veined). Each falls swaying from
 * side to side while it tumbles over, catching and losing the light; the larger ones are nearer and a
 * touch out of focus. Fixed values, so the server and the phone agree.
 */
const PETAL_KINDS = ['rose', 'marigold', 'gold', 'rose', 'marigold'] as const;
const SHOWER = Array.from({ length: 22 }, (_, i) => {
  const size = 9 + ((i * 17) % 9);
  return {
    left: (i * 53 + 11) % 100,
    delay: 1.9 + ((i * 37) % 28) / 10,
    duration: 5.2 + ((i * 29) % 34) / 10,
    tumble: 1.6 + ((i * 19) % 14) / 10,
    size,
    near: size >= 15,
    sway: 14 + ((i * 31) % 30),
    spin: ((i * 47) % 2 ? 1 : -1) * (300 + ((i * 13) % 240)),
    kind: PETAL_KINDS[i % PETAL_KINDS.length]!,
  };
});

/** What joins the two names: "weds" at a wedding, an ampersand otherwise. */
function joiner(invitation: Invitation): string {
  return invitation.occasion === 'wedding' ? 'weds' : '&';
}

/** The countdown, under a small brass bell that gives a swing with each second. */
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
    <div className={styles.countBox}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.countBell}
        data-odd={(parts?.seconds ?? 0) % 2 ? '' : undefined}
        src={MANDIR_ART.bell}
        alt=""
        aria-hidden
        draggable={false}
        loading="lazy"
      />
      <div className={styles.counts} role="timer" aria-label="Time until the celebration begins">
        {cells.map(([label, value]) => (
          <div key={label} className={styles.countCell}>
            <span className={styles.countNumber}>{value === null ? '--' : String(value).padStart(2, '0')}</span>
            <span className={styles.countLabel}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * The celebrations, one after another down a thread of gold. Each has its own small picture, the way
 * there, and a lamp the guest lights to say they will come (the lamps they light go into their reply).
 */
function Celebrations({ ctx }: { ctx: SceneContext }) {
  const { invitation, theme, entries, lit } = ctx;
  const all = entries.length > 0 && lit.size === entries.length;
  return (
    <section className={styles.path} aria-labelledby="path-title">
      <Invocation blessing={invitation.blessing} className={styles.sectionInvocation} />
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
            <li key={`${event.title}-${index}`} className={styles.step} data-lit={on ? '' : undefined}>
              <span className={styles.stepMark} aria-hidden>
                <span className={styles.flame} data-lit={on ? '' : undefined} />
              </span>
              <article className={styles.eventCard} data-reveal="up">
                <div className={styles.eventHead}>
                  <div>
                    <p className={styles.eventWhen}>
                      {formatDay(event.date, 'weekday')} · {formatDay(event.date, 'short')}
                    </p>
                    <h3 className={styles.eventTitle}>{title}</h3>
                  </div>
                  <EventArt title={title} className={styles.eventArt} />
                </div>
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
                  <a className={styles.chip} {...ctx.calendarLink(event)}>
                    Save the date
                  </a>
                </div>
                <button
                  type="button"
                  className={styles.lampButton}
                  aria-pressed={on}
                  // The embers rise from the diya's flame (the button's first child), not from the words.
                  onClick={(e) => ctx.toggleToken(index, (e.currentTarget.firstElementChild as HTMLElement | null) ?? e.currentTarget)}
                >
                  <span className={styles.diya} data-lit={on ? '' : undefined} aria-hidden>
                    <span className={styles.flame} data-lit={on ? '' : undefined} />
                  </span>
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
 * Where it is, as a card: the kalash over the name and the address, and the way there. Not a picture
 * of a place, since the pictures here are the temple's, not the venue's.
 */
function Venue({ ctx }: { ctx: SceneContext }) {
  const { invitation } = ctx;
  return (
    <section className={styles.venue} aria-labelledby="venue-title">
      <Invocation blessing={invitation.blessing} className={styles.sectionInvocation} />
      <p className={styles.kicker} data-reveal="up">
        The venue
      </p>
      <div className={styles.venueCard} data-reveal="up">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.venueKalash} src={MANDIR_ART.kalash} alt="" aria-hidden draggable={false} loading="lazy" />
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
 * The last thing a guest sees: the mandap at dusk again, the two of them riding up on their scooter,
 * and the names, as the page lets them go.
 */
function Farewell({ ctx }: { ctx: SceneContext }) {
  const { invitation } = ctx;
  return (
    <section className={styles.farewell} aria-label="Closing">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.farewellPhoto} src={MANDIR_ART.aisle} alt="" aria-hidden draggable={false} loading="lazy" />
      <div className={styles.farewellEmbers} aria-hidden>
        {SPARKS.map((spark, i) => (
          <span
            key={i}
            className={styles.spark}
            style={
              {
                left: `${spark.left}%`,
                bottom: `${spark.bottom}%`,
                width: spark.size,
                height: spark.size,
                animationDelay: `${spark.delay}s`,
                animationDuration: `${spark.duration + 2}s`,
                '--drift': `${spark.drift}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className={styles.farewellText}>
        <CoupleRide className={styles.farewellRide} />
        <p className={styles.farewellKicker} data-reveal="up">
          With your blessings
        </p>
        <p className={styles.farewellNames} data-reveal="up">
          {invitation.nameOne}
          <span className={styles.farewellJoin}> {joiner(invitation)} </span>
          {invitation.nameTwo}
        </p>
        <p className={styles.farewellDate} data-reveal="up">
          {formatDay(invitation.date, 'weekday')} · {formatDay(invitation.date)}
        </p>
      </div>
    </section>
  );
}

/**
 * The temple invitation, in pictures. Ring the bell and the carved doors open; scroll and you walk
 * down the aisle at dusk as the lamps come alight one pair after another, towards the mandap and its
 * fire, with the names in the sky above. Then the families' words, with the names to bless with a
 * toss of akshata; the date, revealed by tying the gathbandhan; a countdown under a small bell; and
 * the celebrations, each with a lamp to light. The reply closes the page.
 */
export function MandirScene({ ctx }: { ctx: SceneContext }) {
  const { invitation, opened, gateGone, hostLine } = ctx;
  const walk = useScene<HTMLDivElement>('pin');
  const sentinel = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState(false);
  const [blessings, setBlessings] = useState(0);
  const info = OCCASION_INFO[invitation.occasion];
  const blessing = invitation.blessing !== 'none';
  const longest = invitation.nameOne.length >= invitation.nameTwo.length ? invitation.nameOne : invitation.nameTwo;
  const nameSize = fitNameSize(longest, 300, 34, 58);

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

  // Every touch lights a small lamp: a tap anywhere that is not a control gives a glow and a few embers.
  const touchLight = (event: React.MouseEvent<HTMLElement>) => {
    if (!opened) return;
    if ((event.target as HTMLElement).closest('a, button, input, textarea, select, label, summary')) return;
    ctx.fire(event.clientX, event.clientY, 'embers', 0.45);
  };

  const bless = (event: React.MouseEvent<HTMLElement>) => {
    ctx.fire(event.clientX, event.clientY, 'rice', 1);
    setBlessings((count) => count + 1);
  };

  return (
    <div className={`${styles.fonts} ${mandirFonts}`}>
      {gateGone ? null : <MandirGate ctx={ctx} />}

      <main className={styles.page} aria-hidden={!opened} inert={!opened} onClick={touchLight}>
        {/* The walk in: a pinned stage that the scroll moves you through. */}
        <div ref={walk} className={styles.walk}>
          <div className={styles.sticky}>
            <div className={styles.aisleSides} aria-hidden />
            <div className={styles.scene} aria-hidden>
              <div className={styles.dolly}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={styles.aisle} src={MANDIR_ART.aisle} alt="" draggable={false} fetchPriority="high" />
                <div className={styles.dusk} />
                <span className={styles.fireGlow} />
                {LAMPS.map((lamp) => (
                  <span
                    key={lamp.key}
                    className={styles.lampLight}
                    style={
                      {
                        '--t': lamp.lights,
                        left: `${lamp.x}%`,
                        top: `${lamp.y}%`,
                        width: `${lamp.size}%`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
              <div className={styles.sparks}>
                {SPARKS.map((spark, i) => (
                  <span
                    key={i}
                    className={styles.spark}
                    style={
                      {
                        left: `${spark.left}%`,
                        bottom: `${spark.bottom}%`,
                        width: spark.size,
                        height: spark.size,
                        animationDelay: `${spark.delay}s`,
                        animationDuration: `${spark.duration}s`,
                        '--drift': `${spark.drift}px`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            </div>

            <div className={styles.hero}>
              {blessing ? (
                <div className={styles.heroInvocation}>
                  <Invocation blessing={invitation.blessing} tone="light" size="large" />
                </div>
              ) : (
                <p className={styles.heroEyebrow}>{ctx.theme.copy.gateEyebrow}</p>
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

            {opened ? (
              <div className={styles.shower} aria-hidden>
                {SHOWER.map((petal, i) => (
                  <span
                    key={i}
                    className={styles.showerPetal}
                    data-near={petal.near ? '' : undefined}
                    style={
                      {
                        left: `${petal.left}%`,
                        '--s': `${petal.size}px`,
                        '--sway': `${petal.sway}px`,
                        '--spin': `${petal.spin}deg`,
                        '--tumble': `${petal.tumble}s`,
                        animationDelay: `${petal.delay}s`,
                        animationDuration: `${petal.duration}s`,
                      } as CSSProperties
                    }
                  >
                    <i data-kind={petal.kind} />
                  </span>
                ))}
              </div>
            ) : null}

            <div className={styles.cue} aria-hidden>
              <span className={styles.cueText}>Scroll to walk in</span>
              <span className={styles.cueLine} />
            </div>
          </div>
        </div>
        <div ref={sentinel} className={baseStyles.sentinel} aria-hidden />

        {/* The families' words, and the names to bless. */}
        <section className={styles.families} aria-label="The invitation">
          {blessing ? (
            <div data-reveal="up">
              <Invocation blessing={invitation.blessing} size="large" />
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.kalash} src={MANDIR_ART.kalash} alt="" aria-hidden draggable={false} loading="lazy" data-reveal="up" />
          )}
          {blessing ? (
            <div className={styles.shloka} data-reveal="up">
              <p className={styles.shlokaVerse} lang="sa">
                {GANESH_BLESSING.verse}
              </p>
              <p className={styles.shlokaMeaning}>{GANESH_BLESSING.meaning}</p>
            </div>
          ) : null}
          <span className={styles.rule} aria-hidden />
          <p className={styles.hostLine} data-reveal="up">
            {hostLine}
          </p>
          <p className={styles.lead} data-reveal="up">
            {info.lead}
          </p>

          <button type="button" className={styles.blessNames} onClick={bless} data-reveal="zoom" aria-label={`Bless ${ctx.title} with akshata`}>
            <span className={styles.blessName}>{invitation.nameOne}</span>
            {invitation.parentsOne ? <span className={styles.blessParents}>{invitation.parentsOne}</span> : null}
            <span className={styles.blessJoin}>{joiner(invitation)}</span>
            <span className={styles.blessName}>{invitation.nameTwo}</span>
            {invitation.parentsTwo ? <span className={styles.blessParents}>{invitation.parentsTwo}</span> : null}
          </button>
          <p className={styles.blessNote} aria-live="polite">
            {blessings === 0
              ? ctx.theme.copy.showerHint
              : `${blessings} ${blessings === 1 ? 'handful' : 'handfuls'} of akshata, with your blessings`}
          </p>
          {ctx.card.message ? (
            <p className={styles.familyNote} data-reveal="up">
              {ctx.card.message}
            </p>
          ) : null}
          {invitation.tagline ? (
            <p className={styles.tagline} data-reveal="up">
              {invitation.tagline}
            </p>
          ) : null}

          {ctx.photos[0] || ctx.defaultPhoto ? (
            <figure className={styles.portrait} data-reveal="zoom" data-ours={ctx.photos[0] ? undefined : ''}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ctx.photos[0] ?? ctx.defaultPhoto!} alt="" draggable={false} />
            </figure>
          ) : null}
        </section>

        <Gathbandhan invitation={invitation} onTie={(knot) => ctx.fireFrom(knot, 'rice', 1.4)} />

        <PhotoBand src={MANDIR_ART.photoKalash} focus="48% 50%" />

        <section className={styles.counting} aria-label="Countdown">
          <Invocation blessing={invitation.blessing} className={styles.sectionInvocation} />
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
            <a className={styles.ghost} {...ctx.calendarLink()}>
              Add to calendar
            </a>
          </div>
        </section>

        <Celebrations ctx={ctx} />

        <PhotoBand src={MANDIR_ART.photoHands} focus="45% 50%" />

        {invitation.dressCode ? (
          <p className={styles.dress} data-reveal="up">
            Dress code <span>{invitation.dressCode}</span>
          </p>
        ) : null}

        <Venue ctx={ctx} />
        <Invocation blessing={invitation.blessing} className={styles.closingInvocation} />
        <ReplyBlock ctx={ctx} />
        <Farewell ctx={ctx} />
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
    </div>
  );
}
