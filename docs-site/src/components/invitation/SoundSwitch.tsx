'use client';

import { useEffect, useState } from 'react';
import { holdMusic, stopMusic } from '@/lib/experience/occasionMusic';
import { isSfxMuted, onSfxMuteChange, setSfxMuted } from '@/lib/experience/sfx';
import styles from './invitation.module.css';

/**
 * The music's switch on an invitation that has music. It is there from the entrance on, so a guest can
 * turn sound off before anything plays, and the choice is remembered. While it is on the page it also
 * holds the song whenever the page goes out of sight.
 */
export function SoundSwitch() {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(isSfxMuted());
    const unsubscribe = onSfxMuteChange(setMuted);
    const onVisibility = () => holdMusic(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      unsubscribe();
      document.removeEventListener('visibilitychange', onVisibility);
      stopMusic(300);
    };
  }, []);

  return (
    <button
      type="button"
      className={styles.sound}
      onClick={() => setSfxMuted(!muted)}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        <path
          d={muted ? 'M16 9l5 6M21 9l-5 6' : 'M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </button>
  );
}
