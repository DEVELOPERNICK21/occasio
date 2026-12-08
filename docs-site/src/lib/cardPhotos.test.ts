import { inlinePhoto, withPhotoAddresses } from './cardPhotos';

const PNG = 'data:image/png;base64,iVBORw0KGgo=';
const JPEG = 'data:image/jpeg;base64,/9j/4AAQ';

describe('card photos', () => {
  it('names each stored photo by an address, keeping its place in the list', () => {
    const card = { recipientName: 'A', mediaUrls: [PNG, '/demo/photo-1.jpg', JPEG] };
    const [first, second, third] = withPhotoAddresses(card, 'abc123').mediaUrls;
    expect(first).toMatch(/^\/c\/abc123\/photo\/0\?v=[a-z0-9]+$/);
    expect(second).toBe('/demo/photo-1.jpg');
    expect(third).toMatch(/^\/c\/abc123\/photo\/2\?v=[a-z0-9]+$/);
  });

  it('gives a changed photo a new address', () => {
    const address = (url: string) => withPhotoAddresses({ mediaUrls: [url] }, 'abc123').mediaUrls[0];
    expect(address(PNG)).toBe(address(PNG));
    expect(address(PNG)).not.toBe(address(JPEG));
  });

  it('leaves a card with no stored photo untouched', () => {
    const card = { mediaUrls: ['/demo/photo-1.jpg'] };
    expect(withPhotoAddresses(card, 'abc123')).toBe(card);
    const bare: { mediaUrls?: string[] } = {};
    expect(withPhotoAddresses(bare, 'abc123')).toBe(bare);
  });

  it('reads the picture out of a stored address and nothing else', () => {
    const photo = inlinePhoto(PNG);
    expect(photo?.type).toBe('image/png');
    expect(Array.from(photo?.bytes ?? [])).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(inlinePhoto('https://example.com/a.png')).toBeNull();
    expect(inlinePhoto('data:text/html;base64,PGI+')).toBeNull();
    expect(inlinePhoto(undefined)).toBeNull();
  });
});
