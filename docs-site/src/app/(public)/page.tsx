import type { Metadata } from 'next';
import { LandingDetails } from '@/components/landing/LandingDetails';
import { LandingFunnel } from '@/components/landing/LandingFunnel';
import { landingAt } from '@/lib/landing';

const title = 'Occasio: invitations and wishes on one link';
const image = { url: '/landing/share.jpg', width: 1200, height: 630 };

// Built again every hour, so the launch prices and the season line change on their date without a deploy.
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const { description } = landingAt(new Date());
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website', images: [image] },
  };
}

export default function LandingPage() {
  const { offers, season, note, finePrint, appStore, playStore } = landingAt(new Date());
  return (
    <>
      <LandingFunnel offers={offers} season={season} note={note} finePrint={finePrint} appStore={appStore} />
      <LandingDetails playStore={playStore} appStore={appStore} />
    </>
  );
}
