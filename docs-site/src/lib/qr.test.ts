import { qrDownloads } from './qr';

describe('qrDownloads', () => {
  it('gives a large PNG and a vector copy of the same link', async () => {
    const { png, svg } = await qrDownloads('https://occasio-greetings.vercel.app/c/abc123');

    expect(png.startsWith('data:image/png;base64,')).toBe(true);
    // The PNG header carries the width: large enough to print sharp.
    const header = Buffer.from(png.split(',')[1]!, 'base64');
    expect(header.readUInt32BE(16)).toBeGreaterThanOrEqual(1500);

    const markup = decodeURIComponent(svg.split(',')[1]!);
    expect(markup).toContain('<svg');
    expect(markup).toContain('#14110d');
  });
});
