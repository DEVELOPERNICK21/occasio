'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Invitation } from '@/lib/invitation';
import { mandirFonts } from '../mandir/fonts';
import { ART, PETAL_ART } from './art';
import { daysIn, heartPath, monthGrid } from './calendar';
import { VIDEO_SECONDS } from './timeline';
import { VIDEO_H, VIDEO_W, drawCard, videoFileName, videoType, type VideoArt, type VideoCard, type VideoFonts } from './video';
import styles from './savedate.module.css';

function canRecord(): boolean {
  return (
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    'captureStream' in HTMLCanvasElement.prototype &&
    videoType((type) => MediaRecorder.isTypeSupported(type)) !== null
  );
}

function picture(src: string): Promise<HTMLImageElement | undefined> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(undefined);
    image.src = src;
  });
}

/** The page's own fonts and line heights, read from the card on screen, so the video matches it. */
async function pageFonts(): Promise<VideoFonts> {
  const find = (name: string | undefined) => (name ? document.querySelector<Element>(`.${name}`) : null);
  const family = (name: string | undefined, fallback: string) => {
    const element = find(name);
    return element ? getComputedStyle(element).fontFamily : fallback;
  };
  const stage = find(styles.stage);
  const unit = (stage?.getBoundingClientRect().height ?? window.innerHeight) / 800;
  const line = (name: string | undefined, size: number) => {
    const element = find(name);
    const height = element ? parseFloat(getComputedStyle(element).lineHeight) : NaN;
    return Number.isFinite(height) && unit > 0 ? height / unit : size * 1.2;
  };
  const fonts: VideoFonts = {
    script: family(styles.banner, 'cursive'),
    display: family(styles.archText, 'Georgia, serif'),
    body: family(styles.card, 'system-ui, sans-serif'),
    weekdayLine: line(styles.weekdays, 15),
    yearLine: line(styles.year, 15),
    whenLine: line(styles.when, 12.5),
  };
  await Promise.all([
    document.fonts.load(`40px ${fonts.script}`),
    document.fonts.load(`700 40px ${fonts.display}`),
    document.fonts.load(`40px ${fonts.display}`),
    document.fonts.load(`800 40px ${fonts.body}`),
  ]).catch(() => undefined);
  return fonts;
}

type Step =
  | { name: 'idle' }
  | { name: 'making'; done: number }
  | { name: 'ready'; url: string; file: File; share: boolean }
  | { name: 'failed'; why: string };

type Props = {
  invitation: Invitation;
  title: string;
  banner: string;
  heading: string;
  when: string;
};

/**
 * "Save as video": the card drawn again, frame by frame, into a 1080 by 1920 video (video.ts) that
 * the guest or the host can share to WhatsApp or keep. It is made on the phone as it plays, so it
 * takes as long as the card (about ten seconds) and the page has to stay open meanwhile. Browsers
 * that cannot record show no button.
 */
export function SaveVideo({ invitation, title, banner, heading, when }: Props) {
  const [able, setAble] = useState(false);
  const [step, setStep] = useState<Step>({ name: 'idle' });
  const canvas = useRef<HTMLCanvasElement>(null);
  const stop = useRef(false);

  useEffect(() => setAble(canRecord()), []);

  // Let go of the finished video's memory when the sheet closes or the page goes.
  const url = step.name === 'ready' ? step.url : null;
  useEffect(() => (url ? () => URL.revokeObjectURL(url) : undefined), [url]);

  const close = useCallback(() => {
    stop.current = true;
    setStep({ name: 'idle' });
  }, []);

  const make = useCallback(async () => {
    const grid = monthGrid(invitation.date);
    if (!grid) return;
    stop.current = false;
    setStep({ name: 'making', done: 0 });
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const element = canvas.current;
    const context = element?.getContext('2d');
    const type = videoType((kind) => MediaRecorder.isTypeSupported(kind));
    if (!element || !context || !type) {
      setStep({ name: 'failed', why: 'This browser cannot make videos. Try Chrome or Safari.' });
      return;
    }

    const [frame, rose, couple, peach, blush, blossom, leaf] = await Promise.all([
      picture(ART.frame),
      picture(ART.rose),
      picture(ART.couple),
      picture(PETAL_ART.peach),
      picture(PETAL_ART.blush),
      picture(PETAL_ART.blossom),
      picture(PETAL_ART.leaf),
    ]);
    const art: VideoArt = { frame, rose, couple, petals: { peach, blush, blossom, leaf } };
    const fonts = await pageFonts();
    const card: VideoCard = {
      banner,
      heading,
      grid,
      path: heartPath(grid.day, daysIn(grid)),
      names: title,
      when,
    };

    const gone = () => {
      if (document.visibilityState === 'hidden') stop.current = true;
    };
    document.addEventListener('visibilitychange', gone);
    try {
      drawCard(context, 0, card, art, fonts);
      const stream = element.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 10_000_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      const stopped = new Promise((resolve) => {
        recorder.onstop = resolve;
      });
      recorder.start(500);
      const started = performance.now();
      let shown = 0;
      const finished = await new Promise<boolean>((resolve) => {
        const tick = (now: number) => {
          if (stop.current) {
            resolve(false);
            return;
          }
          const t = (now - started) / 1000;
          drawCard(context, Math.min(t, VIDEO_SECONDS), card, art, fonts);
          // A few updates a second are enough for the meter.
          if (t - shown > 0.25) {
            shown = t;
            setStep({ name: 'making', done: Math.min(1, t / VIDEO_SECONDS) });
          }
          if (t >= VIDEO_SECONDS) resolve(true);
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      recorder.stop();
      await stopped;
      stream.getTracks().forEach((track) => track.stop());
      if (!finished) {
        if (document.visibilityState === 'hidden') {
          setStep({ name: 'failed', why: 'The page was left while the video was being made. Keep it open and try again.' });
        }
        return;
      }
      const kind = type.split(';')[0]!;
      const file = new File([new Blob(chunks, { type: kind })], videoFileName(title, type), { type: kind });
      const share = typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
      setStep({ name: 'ready', url: URL.createObjectURL(file), file, share });
    } catch {
      setStep({ name: 'failed', why: 'The video could not be made on this phone. Try again, or in another browser.' });
    } finally {
      document.removeEventListener('visibilitychange', gone);
    }
  }, [banner, heading, invitation.date, title, when]);

  const share = useCallback(async () => {
    if (step.name !== 'ready') return;
    try {
      await navigator.share({ files: [step.file], title: `Save the date: ${title}` });
    } catch {
      // Closing the share sheet is not a failure; the download is still there.
    }
  }, [step, title]);

  if (!able) return null;

  return (
    <>
      <button type="button" className={styles.save} onClick={make}>
        Save as video
      </button>
      {step.name !== 'idle'
        ? createPortal(
            <div className={`${styles.sheet} ${mandirFonts}`} role="dialog" aria-modal="true" aria-labelledby="video-title">
              <div className={styles.sheetBox}>
                <canvas ref={canvas} className={styles.preview} width={VIDEO_W} height={VIDEO_H} aria-hidden />
                <p className={styles.sheetTitle} id="video-title">
                  {step.name === 'making' ? 'Making your video' : step.name === 'ready' ? 'Your video is ready' : 'No video this time'}
                </p>
                {step.name === 'making' ? (
                  <>
                    <p className={styles.sheetNote}>Full HD, about ten seconds. Keep this page open while it is made.</p>
                    <div className={styles.meter} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(step.done * 100)}>
                      <span style={{ width: `${step.done * 100}%` }} />
                    </div>
                  </>
                ) : null}
                {step.name === 'failed' ? <p className={styles.sheetNote}>{step.why}</p> : null}
                <div className={styles.sheetActions}>
                  {step.name === 'ready' && step.share ? (
                    <button type="button" className={`${styles.save} ${styles.primary}`} onClick={share}>
                      Share or save
                    </button>
                  ) : null}
                  {step.name === 'ready' ? (
                    <a className={`${styles.save} ${step.share ? '' : styles.primary}`} href={step.url} download={step.file.name}>
                      Download
                    </a>
                  ) : null}
                  <button type="button" className={styles.save} onClick={close}>
                    {step.name === 'making' ? 'Cancel' : 'Close'}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
