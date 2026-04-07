export function useBeep() {
  const playTone = (frequency: number, duration: number) => {
    try {
      const ctx = new AudioContext();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.frequency.value = frequency;
      gain.gain.value = 0.3;
      oscillator.start();
      setTimeout(() => {
        oscillator.stop();
        ctx.close();
      }, duration);
    } catch {}
  };

  const beepSuccess = () => playTone(800, 150);
  const beepError = () => {
    playTone(300, 200);
    setTimeout(() => playTone(200, 300), 250);
  };
  const beepScan = () => playTone(1000, 100);

  return { beepSuccess, beepError, beepScan };
}
