import { useCallback } from 'react';

// Singleton AudioContext to avoid browser throttling and lifecycle issues
let audioCtx: AudioContext | null = null;

const getAudioCtx = () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
};

export function useNotificationSound() {
  const unlockAudio = useCallback(() => {
    const ctx = getAudioCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().then(() => {
        console.debug('[Audio] System unlocked and resumed');
      });
    }
  }, []);

  const playNotification = useCallback(() => {
    try {
      const ctx = getAudioCtx();
      if (!ctx || ctx.state !== 'running') {
        console.warn('[Audio] System not running. User interaction required.');
        return;
      }
      
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = 'sine';
      // Ghostly ping
      oscillator.frequency.setValueAtTime(400, ctx.currentTime); 
      oscillator.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);

      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05); // Fade in like a ghost
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4); // Slow fade out

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.error('AudioContext error or blocked by browser', e);
    }
  }, []);

  return { playNotification, unlockAudio };
}
