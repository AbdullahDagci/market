import { useRef, useState } from 'react';
import { cn } from '../../lib/utils/cn';
import { Check } from 'lucide-react';

interface SwipeableCardProps {
  children: React.ReactNode;
  onSwipeRight?: () => void;
  confirmText?: string;
}

export function SwipeableCard({
  children,
  onSwipeRight,
  confirmText = 'Onayla',
}: SwipeableCardProps) {
  const startXRef = useRef(0);
  const [offsetX, setOffsetX] = useState(0);
  const [swiped, setSwiped] = useState(false);
  const threshold = 120;

  const handleTouchStart = (e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const diff = e.touches[0].clientX - startXRef.current;
    if (diff > 0) setOffsetX(Math.min(diff, 200));
  };

  const handleTouchEnd = () => {
    if (offsetX > threshold) {
      setSwiped(true);
      onSwipeRight?.();
    }
    setOffsetX(0);
  };

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div
        className={cn(
          'absolute inset-y-0 left-0 flex items-center bg-green-500 px-4 text-white transition-opacity',
          offsetX > 30 ? 'opacity-100' : 'opacity-0'
        )}
        style={{ width: offsetX || 0 }}
      >
        <Check className="h-6 w-6" />
        <span className="ml-2 text-sm font-bold">{confirmText}</span>
      </div>
      <div
        className={cn(
          'relative bg-white transition-transform',
          swiped && 'translate-x-full opacity-0 transition-all duration-300'
        )}
        style={{ transform: swiped ? undefined : `translateX(${offsetX}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  );
}
