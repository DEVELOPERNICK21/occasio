import { FREE_LINK_TTL_DAYS, PRO_LINK_TTL_DAYS } from '@/lib/cardAllowance';
import { StoreButtons } from './StoreButtons';
import styles from './landing.module.css';

const paidLinkLasts = PRO_LINK_TTL_DAYS === 365 ? '1 year' : `${PRO_LINK_TTL_DAYS} days`;

const STEPS = [
  {
    title: 'Pick a design',
    body: 'Type the names, the day and the place in the app. Add photos if you like.',
  },
  {
    title: 'Send one link',
    body: 'Share it on WhatsApp or anywhere else. Every guest gets the same link.',
  },
  {
    title: 'They open it',
    body: 'It plays in their browser with a countdown, the plan and directions. They reply to you on WhatsApp.',
  },
];

const QUESTIONS = [
  {
    q: 'Do my guests need the app?',
    a: 'No. The link opens in the browser on any phone or computer.',
  },
  {
    q: 'Can I change the date or venue after sending?',
    a: 'Yes. Change it in the app and the same link shows the new details.',
  },
  {
    q: 'How long does the link work?',
    a: `A paid invitation link works for ${paidLinkLasts}. A free card or invitation, and a wish card, work for ${FREE_LINK_TTL_DAYS} days.`,
  },
  {
    q: 'Is it a subscription?',
    a: 'No. You pay once for each invitation or wish, and nothing renews.',
  },
  {
    q: 'Do I need photos?',
    a: 'Not for an invitation. It opens with your names either way.',
  },
  {
    q: 'Who can see my card?',
    a: 'Only people with the link. Cards are unlisted and do not appear in search.',
  },
];

/** What a buyer asks before paying, then the way to the app. */
export function LandingDetails({ playStore, appStore }: { playStore: string; appStore: string }) {
  return (
    <>
      <section className={styles.section}>
        <div className={styles.inner}>
          <h2>How it works</h2>
          <ol className={styles.steps}>
            {STEPS.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="questions" className={styles.section}>
        <div className={styles.inner}>
          <h2>Questions</h2>
          <div className={styles.questions}>
            {QUESTIONS.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="get" className={`landing-closing-cta ${styles.closing}`}>
        <div className={styles.inner}>
          <h2>Ready for the day</h2>
          <p>Get Occasio, make it in a few minutes and send the link.</p>
          <div className={styles.buttons}>
            <StoreButtons playStore={playStore} appStore={appStore} />
          </div>
          <p className={styles.received}>Someone sent you a card? Open their link. It plays right in your browser.</p>
        </div>
      </section>
    </>
  );
}
