'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GANESH_BLESSING, OCCASION_INFO, formatDay, formatTime, type Invitation } from '@/lib/invitation';
import { useCountdown } from '../../Countdown';
import { CoupleParents, Invocation } from '../../Invocation';
import { FooterBlock, ReplyBlock } from '../Closing';
import { CEREMONY_ART } from '../ceremony/art';
import { Farewell, HostPhotos, PictureVenue, ceremonyFonts } from '../ceremony/Ceremony';
import type { SceneContext } from '../context';
import { dateSpan } from '../dates';
import { mandirFonts } from '../mandir/fonts';
import { fitNameSize } from '../typography';
import baseStyles from '../../invitation.module.css';
import { ArchFrame } from './PalaceArt';
import { PalaceGate } from './PalaceGate';
import { Windows } from './Windows';
import styles from './palace.module.css';

/** What the occasion is called on an invitation to it. */
function ceremonyName(invitation: Invitation): string {
  switch (invitation.occasion) {
    case 'wedding':
      return 'Wedding Ceremony';
    case 'engagement':
      return 'Engagement Ceremony';
    case 'anniversary':
      return 'Anniversary Celebration';
    default:
      return OCCASION_INFO[invitation.occasion].label;
  }
}

/** The countdown as four brass plates, like the numbers beside a palace door. */
function PlaqueCountdown({ ctx }: { ctx: SceneContext }) {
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
    <div className={styles.plates} role="timer" aria-label="Time until the celebration begins">
      {cells.map(([label, value]) => (
        <div key={label} className={styles.brass}>
          <span key={label === 'Seconds' ? label : (value ?? 'x')} className={styles.brassNumber}>
            {value === null ? '--' : String(value).padStart(2, '0')}
          </span>
          <span className={styles.brassLabel}>{label}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * The Pink City palace, built on photographs of the lotus gate at the City Palace in Jaipur. You
 * pull a ring and the two golden doors swing open on a lit hall. The page opens on a plum satin arch
 * that holds the whole invitation at once: the invocation, the names, the days, the place and the
 * host's own photograph in a small arch at its foot, above the marble terrace. Then the shloka and
 * the families, the countdown in brass, the events as shuttered windows, and the reply.
 */
export function PalaceScene({ ctx }: { ctx: SceneContext }) {
  const { invitation, opened, gateGone, hostLine } = ctx;
  const sentinel = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState(false);
  const info = OCCASION_INFO[invitation.occasion];
  const blessing = invitation.blessing !== 'none';
  const longest = invitation.nameOne.length >= invitation.nameTwo.length ? invitation.nameOne : invitation.nameTwo;
  const size = fitNameSize(longest, 290, 34, 64, 0.42);
  const picture = ctx.photos[0] ?? ctx.defaultPhoto;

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

  const wave = (event: React.MouseEvent<HTMLElement>) => ctx.fire(event.clientX, event.clientY, 'petals', 0.8);

  const first = ctx.entries[0];
  const last = ctx.entries[ctx.entries.length - 1];
  const dates = dateSpan(first?.date ?? invitation.date, last?.date ?? invitation.date);

  return (
    <div className={`${styles.fonts} ${ceremonyFonts} ${mandirFonts}`}>
      {ctx.gateGone ? null : <PalaceGate ctx={ctx} />}

      <main className={styles.page} aria-hidden={!opened} inert={!opened}>
        <div className={styles.stage}>
          <div className={styles.wall} />
          <div className={styles.box}>
            <div className={styles.archWrap}>
              <ArchFrame className={styles.archLine} />
              <div className={styles.plum} />
            </div>

            <div className={styles.card}>
              <div className={styles.rise} style={{ '--r': 0 } as CSSProperties}>
                {blessing ? (
                  <Invocation blessing={invitation.blessing} tone="light" className={styles.shlokaHead} />
                ) : (
                  <p className={styles.lotusMark} aria-hidden>
                    &#10048;
                  </p>
                )}
              </div>
              <p className={`${styles.rise} ${styles.inviteSmall}`} style={{ '--r': 1 } as CSSProperties}>
                We cordially invite you to the
              </p>
              <p className={`${styles.rise} ${styles.inviteBig}`} style={{ '--r': 1 } as CSSProperties}>
                {ceremonyName(invitation)}
              </p>
              <h1 className={`${styles.rise} ${styles.names}`} style={{ '--r': 2, '--ns': size } as CSSProperties} aria-label={ctx.title}>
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
              <p className={`${styles.rise} ${styles.inviteDate}`} style={{ '--r': 3 } as CSSProperties}>
                {dates}
              </p>
              <p className={`${styles.rise} ${styles.inviteVenue}`} style={{ '--r': 3 } as CSSProperties}>
                {invitation.venueName}
                {ctx.entries.length === 1 && first?.time ? ` · ${formatTime(first.time)}` : ''}
              </p>

              {picture ? (
                <button
                  type="button"
                  className={`${styles.rise} ${styles.portrait}`}
                  style={{ '--r': 4 } as CSSProperties}
                  data-ours={ctx.photos[0] ? undefined : ''}
                  onClick={wave}
                  aria-label="Shower petals"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={picture} alt="" draggable={false} />
                </button>
              ) : null}
            </div>

            <div className={styles.terrace} />
          </div>
        </div>
        <div ref={sentinel} className={baseStyles.sentinel} aria-hidden />
        <section className={styles.families}>
          {blessing ? (
            <>
              <p className={styles.shloka} data-reveal="up">
                {GANESH_BLESSING.verse}
              </p>
              <p className={styles.shlokaMeaning} data-reveal="up">
                {GANESH_BLESSING.meaning}
              </p>
            </>
          ) : null}
          <p className={styles.hostCaps} data-reveal="up">
            {hostLine}
          </p>
          <p className={styles.leadItalic} data-reveal="up">
            {info.lead}
          </p>
          <div data-reveal="up">
            <CoupleParents invitation={invitation} className={styles.parents} />
          </div>
        </section>

        <section className={styles.counting} aria-label="Countdown">
          <p className={styles.kicker} data-reveal="up">
            Counting down
          </p>
          <div data-reveal="up" style={{ '--i': 1 } as CSSProperties}>
            <PlaqueCountdown ctx={ctx} />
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

        <Windows entries={ctx.entries} lit={ctx.lit} onToggle={ctx.toggleToken} />
        {invitation.dressCode ? (
          <p className={styles.dress} data-reveal="up">
            Dress code <span>{invitation.dressCode}</span>
          </p>
        ) : null}

        <PictureVenue ctx={ctx} />
        {/* The first photo is already in the arch at the top. */}
        <HostPhotos ctx={ctx} skip={1} />
        <ReplyBlock ctx={ctx} />
        <Farewell ctx={ctx} picture={CEREMONY_ART.palaceGate} focus="50% 30%" couple={false} />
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
