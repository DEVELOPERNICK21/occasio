import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { IpadToStore } from '@/components/IpadToStore';
import { cleanSource, downloadLinks, downloadTarget } from '@/lib/download';
import { legal } from '@/lib/legal';
import { qrSvg } from '@/lib/qr';

export const metadata: Metadata = {
  title: 'Get the Occasio app',
  description: 'Occasio for iPhone and Android. Open this link on your phone and it takes you to the right store.',
  alternates: { canonical: `${legal.website}/download` },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * The one link to put in a bio or a caption. A phone goes straight to its own store; a computer sees this page,
 * with both stores and a QR code that is this same link, so scanning it with a phone does the same.
 */
export default async function DownloadPage({ searchParams }: Props) {
  const src = cleanSource((await searchParams).src);
  const store = downloadTarget((await headers()).get('user-agent') ?? '', src);
  if (store) redirect(store);

  const links = downloadLinks(src);
  const code = await qrSvg(`${legal.website}/download?src=qr`);

  return (
    <section className="mx-auto max-w-2xl px-6 py-14 text-center md:py-20">
      <IpadToStore href={links.ios} />
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Occasio</p>
      <h1 className="landing-section-title mt-3 text-3xl md:text-4xl">Get Occasio on your phone</h1>
      <p className="mt-4 text-lg text-[var(--ink-soft)]">
        Point your phone camera at the code. It opens the right store for your phone.
      </p>

      <div className="mx-auto mt-8 w-60 rounded-2xl border border-[var(--border)] bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={code} alt="QR code that opens the Occasio store page on a phone" width={216} height={216} className="block h-auto w-full" />
      </div>

      <p className="mt-8 text-sm text-[var(--muted)]">Or choose your store</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        <a className="landing-btn-primary" href={links.ios} target="_blank" rel="noopener noreferrer">
          Download on the App Store
        </a>
        <a className="landing-btn-primary" href={links.android} target="_blank" rel="noopener noreferrer">
          Get it on Google Play
        </a>
      </div>

      <p className="mt-6 text-sm text-[var(--muted)]">Your first card is free with a Google or Apple account.</p>
    </section>
  );
}
