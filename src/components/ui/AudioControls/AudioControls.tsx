'use client';

/**
 * @file AudioControls
 * Floating glassmorphism panel for mute toggle and master volume.
 * Uses inline SVG icons from /public/icons/ instead of emoji.
 */

import Image from 'next/image';
import { useAppStore, selectAudio } from '@/stores/app.store';
import styles from './AudioControls.module.css';

export function AudioControls() {
  const audio = useAppStore(selectAudio);
  const { toggleMute, setMasterVolume } = useAppStore();

  const iconSrc = audio.muted ? '/icons/volume-mute.svg' : '/icons/volume-on.svg';
  const iconAlt = audio.muted ? 'Unmute audio' : 'Mute audio';

  return (
    <div className={styles.panel} aria-label="Audio controls">
      <button
        className={styles.muteBtn}
        onClick={toggleMute}
        aria-label={audio.muted ? 'Unmute' : 'Mute'}
        title={audio.muted ? 'Unmute' : 'Mute'}
      >
        <Image src={iconSrc} alt={iconAlt} width={20} height={20} className={styles.icon} />
      </button>
      <input
        id="master-volume"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={audio.masterVolume}
        onChange={(e) => setMasterVolume(Number(e.target.value))}
        className={styles.slider}
        aria-label="Master volume"
        disabled={audio.muted}
      />
    </div>
  );
}
