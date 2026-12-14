/** The two calls the QR page makes; the package ships no types of its own. */
declare module 'qrcode' {
  type Options = {
    type?: 'svg';
    width?: number;
    /** The white border, in modules. Scanners need it. */
    margin?: number;
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
    color?: { dark?: string; light?: string };
  };
  const QRCode: {
    toDataURL(text: string, options?: Options): Promise<string>;
    toString(text: string, options?: Options): Promise<string>;
  };
  export default QRCode;
}
