import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchLinkEnd } from '@/lib/fetchCardFromFirestore';
import { qrDownloads } from '@/lib/qr';
import { parseDemoSlug } from '@/lib/recipientCard';
import { shareUrlForSlug } from '@/lib/shareBase';

type Props = {
  params: Promise<{ slug: string }>;
};

export const metadata: Metadata = {
  title: 'QR code for a printed card',
  robots: { index: false, follow: false },
};

const endDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

const TIPS = [
  'Print it at least 2.5 cm wide.',
  'Keep the white border around it.',
  'Scan the first proof with a phone before the rest are printed.',
  'Write a line under it, such as “Scan to open the invitation and reply”.',
];

const BUTTON =
  'inline-flex min-h-12 items-center justify-center rounded-xl px-6 text-sm font-medium transition';

/**
 * The host's page for a printed card: the link of one invitation (or wish) as a QR code, to
 * download for the printer. It shows nothing from the card itself, only the link the host already
 * shares, so it needs no sign-in.
 */
export default async function CardQrPage({ params }: Props) {
  const { slug } = await params;
  const demo = parseDemoSlug(slug) !== null;
  const link = demo ? null : await fetchLinkEnd(slug);
  // A mistyped link must not end up on two hundred printed cards.
  if (link?.status === 'not_found') notFound();

  const url = shareUrlForSlug(slug);
  const expired = link?.status === 'expired';
  const code = expired ? null : await qrDownloads(url);

  return (
    <main className="flex min-h-screen flex-col items-center bg-[var(--bg)] px-4 py-12">
      <div className="w-full max-w-sm text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">Occasio</p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">
          {expired ? 'This link has expired' : 'QR code for a printed card'}
        </h1>
        {code ? (
          <>
            <p className="mt-2 text-sm text-[var(--ink-soft)]">
              Print this on the card. A guest points their phone camera at it and the link opens.
            </p>
            <div className="mx-auto mt-6 w-64 rounded-2xl border border-black/10 bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={code.png} alt={`QR code for ${url}`} width={232} height={232} className="block h-auto w-full" />
            </div>
            <p className="mt-3 break-all text-xs text-[var(--ink-soft)]">{url}</p>
            {link?.status === 'live' && link.endsAt ? (
              <p className="mt-4 text-sm text-[var(--ink)]">
                This link works until <strong>{endDay.format(link.endsAt)}</strong>. A printed code cannot be changed, so
                check that is after your event.
              </p>
            ) : null}
            <div className="mt-6 grid gap-3">
              <a className={`${BUTTON} bg-[var(--accent)] text-white hover:bg-[#174a3e]`} href={code.png} download="occasio-qr.png">
                Download picture (PNG)
              </a>
              <a className={`${BUTTON} border border-[var(--accent)] text-[var(--accent)]`} href={code.svg} download="occasio-qr.svg">
                Download for the printer (SVG)
              </a>
            </div>
            <ul className="mt-8 list-disc space-y-1 pl-5 text-left text-sm text-[var(--ink-soft)]">
              {TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-3 text-sm text-[var(--ink-soft)]">
            A QR code would open the same expired page. Make the invitation again to get a new link.
          </p>
        )}
        <Link href={`/c/${slug}`} className="mt-8 inline-block text-sm font-medium text-[var(--accent)] underline">
          Open the link
        </Link>
      </div>
    </main>
  );
}
