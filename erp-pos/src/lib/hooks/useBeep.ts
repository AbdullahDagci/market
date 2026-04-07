import { useCallback, useRef } from 'react';

type BeepType = 'success' | 'error' | 'warning';

const frequencies: Record<BeepType, number[]> = {
  success: [800],
  error: [300, 300],
  warning: [600],
};

const durations: Record<BeepType, number> = {
  success: 150,
  error: 200,
  warning: 250,
};

export function useBeep() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    return ctxRef.current;
  }, []);

  const beep = useCallback(
    (type: BeepType = 'success') => {
      try {
        const ctx = getContext();
        const freqs = frequencies[type];
        const duration = durations[type];

        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = freq;
          osc.type = 'sine';
          gain.gain.value = 0.3;
          const startTime = ctx.currentTime + i * (duration / 1000 + 0.05);
          osc.start(startTime);
          osc.stop(startTime + duration / 1000);
        });
      } catch {
        // Audio not available
      }
    },
    [getContext]
  );

  return { beep };
}
