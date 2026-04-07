export function useVibrate() {
  const vibrate = (pattern: number | number[] = 50) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const vibrateSuccess = () => vibrate(50);
  const vibrateError = () => vibrate([100, 50, 100]);
  const vibrateTap = () => vibrate(20);

  return { vibrate, vibrateSuccess, vibrateError, vibrateTap };
}
