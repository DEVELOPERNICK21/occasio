import type { Metadata } from 'next';
import { PricingChooser } from '@/components/pricing/PricingChooser';
import { PRICING_STORES, pricingAt } from '@/lib/pricing';

const title = 'Occasio prices';

// Built again every hour, so the launch prices end on their date without a new deploy.
export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const { description } = pricingAt(new Date());
  return { title, description, openGraph: { title, description, type: 'website' } };
}

/** A page to send to a buyer: pick the occasion, see the price. Stands alone, without the site's header. */
export default function PricingPage() {
  const { choices, note, finePrint } = pricingAt(new Date());
  return <PricingChooser choices={choices} note={note} finePrint={finePrint} stores={PRICING_STORES} />;
}
