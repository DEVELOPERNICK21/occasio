/**
 * A card keeps its photos inside its own record as `data:` addresses (there is no file store).
 * Written into the page, each one was sent twice (in the HTML and again in React's data), the page
 * could not appear until they had arrived, and the browser could not keep them. So the page names
 * each photo by a short address, and `/c/[slug]/photo/[index]` hands it out.
 */
const INLINE_PHOTO = /^data:(image\/(?:jpeg|png|webp|heic));base64,([A-Za-z0-9+/=]+)$/;

/** A short mark of the photo itself, so a changed photo gets a new address and no stale copy is shown. */
function mark(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/** The card with each stored photo swapped for its address. Other addresses are left as they are. */
export function withPhotoAddresses<T extends { mediaUrls?: string[] }>(card: T, slug: string): T {
  if (!card.mediaUrls?.some((url) => INLINE_PHOTO.test(url))) return card;
  return {
    ...card,
    // The number is the photo's place in the stored list, which the photo route reads.
    mediaUrls: card.mediaUrls.map((url, index) =>
      INLINE_PHOTO.test(url) ? `/c/${encodeURIComponent(slug)}/photo/${index}?v=${mark(url)}` : url,
    ),
  };
}

/** The picture inside a stored `data:` address, or null for anything else. */
export function inlinePhoto(url: string | undefined): { type: string; bytes: Uint8Array<ArrayBuffer> } | null {
  const match = url ? INLINE_PHOTO.exec(url) : null;
  if (!match) return null;
  const binary = atob(match[2]!);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return { type: match[1]!, bytes };
}
