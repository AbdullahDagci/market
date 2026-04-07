import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SuccessAnimationProps {
  message?: string;
  onComplete?: () => void;
  duration?: number;
}

export function SuccessAnimation({
  message = 'Başarılı!',
  onComplete,
  duration = 1500,
}: SuccessAnimationProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40">
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-8 shadow-xl animate-in zoom-in-50 duration-300">
        <CheckCircle2 className="h-16 w-16 text-green-500" />
        <span className="text-lg font-bold text-slate-900">{message}</span>
      </div>
    </div>
  );
}
