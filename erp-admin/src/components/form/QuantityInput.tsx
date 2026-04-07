import { type ChangeEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface QuantityInputProps {
  value?: number;
  onChange: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  decimalScale?: number;
  showButtons?: boolean;
  disabled?: boolean;
  className?: string;
}

export function QuantityInput({
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  decimalScale = 0,
  showButtons = true,
  disabled = false,
  className,
}: QuantityInputProps) {
  const clamp = (val: number) => {
    if (val < min) return min;
    if (max != null && val > max) return max;
    return parseFloat(val.toFixed(decimalScale));
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      onChange(undefined);
      return;
    }
    const parsed = parseFloat(raw.replace(',', '.'));
    if (!isNaN(parsed)) {
      onChange(clamp(parsed));
    }
  };

  const increment = () => {
    const current = value ?? min;
    onChange(clamp(current + step));
  };

  const decrement = () => {
    const current = value ?? min;
    onChange(clamp(current - step));
  };

  const displayValue = value != null
    ? decimalScale > 0
      ? value.toFixed(decimalScale).replace('.', ',')
      : value.toString()
    : '';

  return (
    <div
      className={cn(
        'flex h-10 items-center rounded-md border border-input bg-background text-sm ring-offset-background',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      {showButtons && (
        <button
          type="button"
          onClick={decrement}
          disabled={disabled || (value != null && value <= min)}
          className="flex h-full w-9 items-center justify-center border-r border-input text-muted-foreground hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
          tabIndex={-1}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
      )}
      <input
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        disabled={disabled}
        className="h-full w-full min-w-[3rem] bg-transparent text-center outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
      />
      {showButtons && (
        <button
          type="button"
          onClick={increment}
          disabled={disabled || (max != null && value != null && value >= max)}
          className="flex h-full w-9 items-center justify-center border-l border-input text-muted-foreground hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
          tabIndex={-1}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
