import type { Metadata } from 'next';
import Link from 'next/link';
import { MakeYoursActions } from '@/components/MakeYoursActions';
import { OCCASION_INFO } from '@/lib/invitation';
import { legal } from '@/lib/legal';
import { demoLink, readMakeYoursAsk } from '@/lib/makeYours';

export const metadata: Metadata = {
  title: 'Make an invitation like this',
  description:
    'One link for every guest, with the plan of the day, the place on a map and a reply on WhatsApp. Your first invitation is free.',
  alternates: { canonical: `${legal.website}/make` },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * Where a guest lands from "Make an invitation like this" at the end of an invitation: the same
 * occasion and design, what making one takes, and one tap to the app or its store page.
 */
export default async function MakeYoursPage({ searchParams }: Props) {
  const ask = readMakeYoursAsk(await searchParams);
  const label = OCCASION_INFO[ask.occasion].label.toLowerCase();
  const couple = OCCASION_INFO[ask.occasion].couple;

  return (
    <section className="mx-auto max-w-2xl px-6 py-14 md:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Occasio invitations</p>
      <h1 className="landing-section-title mt-3 text-3xl md:text-4xl">{`Make your ${label} invitation like this one`}</h1>
      <p className="mt-4 text-lg text-[var(--ink-soft)]">
        One link for every guest, with a countdown, the plan of the day, the place on a map and a reply on WhatsApp.
      </p>

      {couple ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/invitation/couple-standing.webp"
          alt=""
          width={220}
          height={220}
          className="mx-auto mt-8 h-auto w-44 md:w-52"
        />
      ) : null}

      <ol className="mt-8 grid gap-3">
        {[
          'Answer three questions: the names, the day and the place.',
          'Add the parts of the day, like the mehendi or the reception, if there are any.',
          'Send one link to the family group. Guests reply to you on WhatsApp.',
        ].map((step, index) => (
          <li
            key={step}
            className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--ink)]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-white">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-[var(--ink-soft)]">
        Your first invitation is free with a Google or Apple account. It takes about five minutes.
      </p>

      <MakeYoursActions ask={ask} />

      <p className="mt-6 text-sm text-[var(--muted)]">
        <Link href={demoLink(ask)} className="underline underline-offset-4 hover:text-[var(--ink)]">
          See the example again
        </Link>
      </p>
    </section>
  );
}
