'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { platformOf } from '@/components/MakeYoursActions';
import { CelebrationCanvas, type CelebrationHandle } from '@/components/story/fx/CelebrationCanvas';
import { Pip, type PipMood } from '@/components/story/fx/Pip';
import { momentThemeFor, type MomentTheme } from '@/lib/experience/momentTheme';
import type { PricingChoice, PricingChoiceId } from '@/lib/pricing';
import styles from './pricing.module.css';

type Look = {
  theme: MomentTheme;
  mood: PipMood;
  /** The colour of the picked button, price and main action. Dark enough for white text. */
  tint: string;
  /** Page background. */
  wash: string;
};

const wash = (top: string, side: string, bottom: string) =>
  `radial-gradient(90% 45% at 10% 0%, ${top}, transparent 70%), radial-gradient(80% 40% at 100% 12%, ${side}, transparent 70%), linear-gradient(180deg, #fffaf6 0%, ${bottom} 100%)`;

const START: Look = {
  theme: momentThemeFor('birthday'),
  mood: 'hopeful',
  tint: '#b8433f',
  wash: wash('#ffd9cf', '#ffe8b8', '#fdeee8'),
};

const anniversary = momentThemeFor('anniversary');

const LOOKS: Record<PricingChoiceId, Look> = {
  wedding: {
    theme: {
      ...anniversary,
      costume: 'flower_crown',
      mascot: { light: '#FFE3A8', base: '#F2B84B', shade: '#C98F26', cheek: '#E8615D' },
      palette: ['#8C2F45', '#D4A24C', '#F6D9A8', '#E8615D', '#FFFFFF'],
    },
    mood: 'joy',
    tint: '#8c2f45',
    wash: wash('#f4cfa0', '#eab3bd', '#fbeadf'),
  },
  ceremony: {
    theme: anniversary,
    mood: 'wink',
    tint: '#b03060',
    wash: wash('#ffc4d6', '#ffe0c7', '#ffeaf0'),
  },
  gathering: {
    theme: momentThemeFor('birthday'),
    mood: 'joy',
    tint: '#b4471a',
    wash: wash('#ffc9a8', '#cfe0ff', '#fff0e4'),
  },
  wish: {
    theme: momentThemeFor('just_because'),
    mood: 'wink',
    tint: '#6a45b8',
    wash: wash('#dccbff', '#c9ecf2', '#f3eeff'),
  },
};

/** Tapping Pip shows another feeling. Only happy ones: a price page never guilts anyone. */
const PIP_TAPS: { mood: PipMood; says: string }[] = [
  { mood: 'shocked', says: 'Oh. That tickles.' },
  { mood: 'sassy', says: 'Paper cards could never.' },
  { mood: 'wink', says: 'Your first one is free.' },
  { mood: 'joy', says: 'Pip likes you.' },
];

type Props = {
  choices: PricingChoice[];
  note: string | null;
  finePrint: string[];
  stores: { play: string; apple: string };
};

export function PricingChooser({ choices, note, finePrint, stores }: Props) {
  const [picked, setPicked] = useState<PricingChoiceId | null>(null);
  const [tap, setTap] = useState<number | null>(null);
  const [platform, setPlatform] = useState<ReturnType<typeof platformOf>>('other');
  const fx = useRef<CelebrationHandle>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setPlatform(platformOf(navigator.userAgent));
  }, []);

  // After the draw, so the confetti already has the new colours.
  useEffect(() => {
    if (picked && origin.current) fx.current?.burst(origin.current, 0.7);
  }, [picked]);

  const choice = choices.find((item) => item.id === picked) ?? null;
  const look = picked ? LOOKS[picked] : START;
  const pipTap = tap === null ? null : PIP_TAPS[tap % PIP_TAPS.length]!;
  const mood = pipTap?.mood ?? look.mood;
  const says = pipTap?.says ?? choice?.pipSays ?? 'Tap one. Pip will dress up.';
  const priceNote = choice ? choice.note : note;

  const pick = (id: PricingChoiceId, event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    origin.current = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    setPicked(id);
    setTap(null);
    navigator.vibrate?.(12);
  };

  const vars = { '--tint': look.tint, '--wash': look.wash } as CSSProperties;

  return (
    <main className={styles.page} style={vars}>
      <CelebrationCanvas ref={fx} preset={look.theme.fx} colors={look.theme.palette} />

      <div className={styles.column}>
        <header className={styles.top}>
          <Link href="/" className={styles.brand}>
            Occasio
          </Link>
          <span className={styles.free}>First one free</span>
        </header>

        <h1 className={styles.title}>What are we celebrating?</h1>

        <div className={styles.stage}>
          <p className={styles.bubble} aria-live="polite">
            {says}
          </p>
          <button
            type="button"
            className={styles.pip}
            onClick={() => setTap((value) => (value === null ? 0 : value + 1))}
            aria-label="Tap Pip"
          >
            <Pip mood={mood} theme={look.theme} size={132} holdsGift={!picked && !pipTap} />
          </button>
        </div>

        <div className={styles.choices} role="group" aria-label="Choose what you are celebrating">
          {choices.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.choice}
              aria-pressed={item.id === picked}
              onClick={(event) => pick(item.id, event)}
            >
              <span className={styles.choiceName}>{item.name}</span>
              <span className={styles.choicePrice}>
                {item.price}
                {/* A screen reader does not say "crossed out"; the note below gives the date. */}
                {item.regular ? <s className={styles.regular}> {item.regular}</s> : null}
              </span>
            </button>
          ))}
        </div>

        {priceNote ? <p className={styles.note}>{priceNote}</p> : null}

        <section className={styles.card} aria-live="polite">
          {choice ? (
            <div key={choice.id} className={styles.reveal}>
              <p className={styles.forWhat}>{choice.forWhat}</p>
              <ul className={styles.gets}>
                {choice.gets.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <a className={styles.sample} href={choice.sample} target="_blank" rel="noopener noreferrer">
                See a real sample
              </a>
            </div>
          ) : (
            <p className={styles.hint}>
              Invitations and wishes that open on any phone. Pay once per invitation. Guests need no app.
            </p>
          )}
        </section>

        <div className={styles.actions}>
          {platform !== 'ios' ? (
            <a className={styles.primary} href={stores.play} target="_blank" rel="noopener noreferrer">
              {platform === 'android' ? 'Make yours free' : 'Google Play'}
            </a>
          ) : null}
          {platform !== 'android' ? (
            <a className={styles.primary} href={stores.apple} target="_blank" rel="noopener noreferrer">
              {platform === 'ios' ? 'Make yours free' : 'App Store'}
            </a>
          ) : null}
        </div>

        <details className={styles.more}>
          <summary>Good to know</summary>
          <ul>
            {finePrint.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p>
            <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link>
          </p>
        </details>
      </div>
    </main>
  );
}
