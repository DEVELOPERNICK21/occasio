'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Landing } from '@/lib/landing';
import type { PricingChoiceId } from '@/lib/pricing';
import { StoreButtons, usePlatform } from './StoreButtons';
import styles from './landing.module.css';

const scrollTo = (element: Element | null) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
};

/**
 * The top of the front page, built so a visitor finds their thing in one tap: four picture tiles with their
 * prices, then that one's real samples, what it includes and the way to the app. `/#wedding`, `/#birthday`,
 * `/#engagement` and `/#wish` open straight on one, for links in ads and posts.
 */
export function LandingFunnel({ offers, season, note, finePrint, appStore }: Omit<Landing, 'description' | 'playStore'>) {
  const [picked, setPicked] = useState<PricingChoiceId>(offers[0]!.id);
  const [barShown, setBarShown] = useState(false);
  const tiles = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLElement>(null);
  const platform = usePlatform();
  const offer = offers.find((item) => item.id === picked) ?? offers[0]!;

  const show = useCallback(
    (id: PricingChoiceId) => {
      setPicked(id);
      const hash = offers.find((item) => item.id === id)?.hash;
      if (hash) window.history.replaceState(null, '', `#${hash}`);
      scrollTo(shelf.current);
    },
    [offers],
  );

  // A link that names one (`/#wedding`) opens on it.
  useEffect(() => {
    const open = () => {
      const named = offers.find((item) => `#${item.hash}` === window.location.hash);
      if (!named) return;
      setPicked(named.id);
      scrollTo(shelf.current);
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [offers]);

  // Once the tiles have scrolled away, the price and the app stay within reach on a phone.
  useEffect(() => {
    const top = tiles.current;
    const end = document.getElementById('get');
    if (!top || !('IntersectionObserver' in window)) return;
    const seen = new Map<Element, boolean>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) seen.set(entry.target, entry.isIntersecting);
      const past = !seen.get(top) && top.getBoundingClientRect().bottom < 0;
      setBarShown(past && !(end && seen.get(end)));
    });
    observer.observe(top);
    if (end) observer.observe(end);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>On the App Store and Google Play</p>
        <h1 className={styles.title}>Invitations and wishes that open like a present</h1>
        <p className={styles.lead}>Make it on your phone, send one link on WhatsApp. No app needed to open it.</p>

        {season ? (
          <button type="button" className={styles.season} onClick={() => show('wish')}>
            {season.text} <span>See the wish →</span>
          </button>
        ) : null}

        <h2 className={styles.ask}>What are you celebrating?</h2>
        <div ref={tiles} className={styles.tiles}>
          {offers.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={styles.tile}
              aria-pressed={item.id === picked}
              onClick={() => show(item.id)}
            >
              <Image
                src={item.tileImage}
                alt=""
                fill
                sizes="(min-width: 768px) 230px, 46vw"
                priority={index < 4}
                style={{ objectPosition: item.tileFocus }}
              />
              <span className={styles.tileText}>
                <span className={styles.tileName}>{item.tile}</span>
                <span className={styles.tilePrice}>
                  {item.price}
                  {/* A screen reader does not say "crossed out"; the note below gives the date. */}
                  {item.regular ? <s> {item.regular}</s> : null}
                </span>
              </span>
            </button>
          ))}
        </div>
        {note ? <p className={styles.note}>{note}</p> : null}
      </section>

      <section id="samples" ref={shelf} className={styles.shelf}>
        {offers.map((item) => (
          <div key={item.id} hidden={item.id !== picked}>
            <div className={styles.shelfHead}>
              <h2>{item.heading}</h2>
              <p>{item.intro}</p>
            </div>
            <ul className={styles.samples}>
              {item.samples.map((design) => (
                <li key={design.href}>
                  <a href={design.href} target="_blank" rel="noopener noreferrer" className={styles.sample}>
                    <span className={styles.shot}>
                      <Image src={design.image} alt="" fill sizes="(min-width: 768px) 200px, 56vw" />
                      <span className={styles.try}>Try it</span>
                    </span>
                    <span className={styles.sampleName}>{design.name}</span>
                    <span className={styles.sampleLine}>{design.line}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className={styles.buy}>
              <p className={styles.buyPrice}>
                <strong>{item.price}</strong>
                {item.regular ? <s>{item.regular}</s> : null}
                <span>one payment, not a subscription</span>
              </p>
              {item.note ? <p className={styles.buyNote}>{item.note}</p> : null}
              <ul className={styles.gets}>
                {item.gets.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <div className={styles.buttons}>
                <StoreButtons playStore={item.playStore} appStore={appStore} />
              </div>
              {item.firstFree ? <p className={styles.free}>Your first one is free.</p> : null}
            </div>
          </div>
        ))}
      </section>

      <section id="prices" className={styles.band}>
        <div className={styles.inner}>
          <h2>Prices</h2>
          <p className={styles.bandLead}>Pay once for what you send. No subscription.</p>
          <ul className={styles.prices}>
            {offers.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => show(item.id)}>
                  <span className={styles.priceName}>
                    {item.name}
                    <small>{item.forWhat}</small>
                  </span>
                  <span className={styles.priceFigure}>
                    {item.price}
                    {item.regular ? <s>{item.regular}</s> : null}
                  </span>
                  <span className={styles.priceGo} aria-hidden>
                    →
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {note ? <p className={styles.note}>{note}</p> : null}
          <ul className={styles.fine}>
            {finePrint.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </section>

      {barShown ? (
        <div className={styles.bar}>
          <p>
            <span>{offer.tile}</span>
            <strong>
              {offer.price}
              {offer.regular ? <s> {offer.regular}</s> : null}
            </strong>
          </p>
          <a
            className="landing-btn-primary"
            href={platform === 'android' ? offer.playStore : platform === 'ios' ? appStore : '#get'}
            {...(platform === 'other' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          >
            Get the app
          </a>
        </div>
      ) : null}
    </>
  );
}
