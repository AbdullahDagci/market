import React from 'react';
import { Delete } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface NumpadProps {
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  maxLength?: number;
  allowDecimal?: boolean;
  className?: string;
}

export const Numpad: React.FC<NumpadProps> = ({
  value,
  onChange,
  onEnter,
  maxLength = 10,
  allowDecimal = true,
  className,
}) => {
  const handlePress = (key: string) => {
    if (key === 'backspace') {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === 'clear') {
      onChange('');
      return;
    }
    if (key === 'enter') {
      onEnter?.();
      return;
    }
    if (key === '.' && (!allowDecimal || value.includes('.'))) return;
    if (value.length >= maxLength) return;
    // Başta 0 varsa ve nokta yoksa, ikinci 0 ekleme
    if (value === '0' && key !== '.') {
      onChange(key);
      return;
    }
    onChange(value + key);
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', '.'];

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {/* Display */}
      <div className="bg-gray-900 rounded-lg px-4 py-3 text-right text-2xl font-mono text-white min-h-[56px] flex items-center justify-end border border-gray-600">
        {value || '0'}
      </div>

      {/* Keys */}
      <div className="grid grid-cols-3 gap-2">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handlePress(key)}
            className={cn(
              'min-h-[64px] rounded-lg font-bold text-xl transition-all ripple-effect',
              'flex items-center justify-center',
              key === 'clear'
                ? 'bg-yellow-600 hover:bg-yellow-700 active:bg-yellow-800 text-white text-base'
                : key === '.'
                ? allowDecimal
                  ? 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white'
                  : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                : 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white'
            )}
            disabled={key === '.' && !allowDecimal}
          >
            {key === 'clear' ? 'C' : key}
          </button>
        ))}
      </div>

      {/* Bottom row: backspace + enter */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => handlePress('backspace')}
          className="min-h-[64px] rounded-lg bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white flex items-center justify-center ripple-effect"
        >
          <Delete size={28} />
        </button>
        {onEnter && (
          <button
            type="button"
            onClick={() => handlePress('enter')}
            className="min-h-[64px] rounded-lg bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-bold text-lg flex items-center justify-center ripple-effect"
          >
            TAMAM
          </button>
        )}
      </div>
    </div>
  );
};
