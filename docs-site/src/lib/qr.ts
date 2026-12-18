import QRCode from 'qrcode';

/**
 * One link as a QR code for print. Level Q lets about a quarter of it be smudged or covered and
 * still scan; the margin of 4 is the quiet border scanners expect.
 */
const PRINT = { margin: 4, errorCorrectionLevel: 'Q', color: { dark: '#14110d', light: '#ffffff' } } as const;

/** A QR code as an SVG address, sharp at any size, for an `<img>` or a download. */
export async function qrSvg(url: string): Promise<string> {
  const svg = await QRCode.toString(url, { ...PRINT, type: 'svg' });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export async function qrDownloads(url: string): Promise<{ png: string; svg: string }> {
  const [png, svg] = await Promise.all([QRCode.toDataURL(url, { ...PRINT, width: 1600 }), qrSvg(url)]);
  return { png, svg };
}
