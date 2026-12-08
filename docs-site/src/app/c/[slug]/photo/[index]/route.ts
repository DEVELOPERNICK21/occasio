import { inlinePhoto } from '@/lib/cardPhotos';
import { allowCardPhotoRead, recordCardMiss } from '@/lib/cardReadLimit';
import { MAX_PHOTOS } from '@/lib/creationMedia';
import { lookupCardBySlug } from '@/lib/creationsServer';
import { clientIp } from '@/lib/rateLimit';

export const runtime = 'nodejs';

type RouteContext = {
  params: Promise<{ slug: string; index: string }>;
};

function refuse(status: 404 | 429): Response {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * One photo of an open card (see lib/cardPhotos.ts). A locked, expired or missing card gives nothing:
 * a locked card's photos still arrive only with the right passcode, from the unlock route.
 */
export async function GET(request: Request, context: RouteContext) {
  const { slug, index } = await context.params;
  const place = Number(index);
  if (!/^\d$/.test(index) || place >= MAX_PHOTOS || slug.length < 6 || slug.length > 32) {
    return refuse(404);
  }

  const ip = clientIp(request);
  if (!allowCardPhotoRead(ip)) return refuse(429);

  const result = await lookupCardBySlug(slug);
  if (result.status === 'not_found') recordCardMiss(ip);
  if (result.status !== 'found') return refuse(404);

  const photo = inlinePhoto(result.card.mediaUrls?.[place]);
  if (!photo) return refuse(404);

  return new Response(photo.bytes, {
    headers: {
      'Content-Type': photo.type,
      // Kept by this guest's own browser only, never by a shared cache: it is somebody's photo.
      // The address changes with the photo, so a day-old copy is never the wrong one.
      'Cache-Control': 'private, max-age=86400, immutable',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}
