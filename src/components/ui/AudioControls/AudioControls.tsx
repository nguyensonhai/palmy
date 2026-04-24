'use client';

/**
 * @file AudioControls UI component
 * Floating glassmorphism panel for volume and mute controls
 */

import { useAppStore, selectAudio } from '@/stores/app.store';
import styles from './AudioControls.module.css';

export function AudioControls() {
  const audio = useAppStore(selectAudio);
  const { toggleMute, setMasterVolume } = useAppStore();

  return (
    <div className={styles.panel} aria-label="Audio controls">
      <button
        className={styles.muteBtn}
        onClick={toggleMute}
        aria-label={audio.muted ? 'Unmute' : 'Mute'}
        title={audio.muted ? 'Unmute' : 'Mute'}
      >
        {audio.muted ? '🔇' : '🔊'}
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
