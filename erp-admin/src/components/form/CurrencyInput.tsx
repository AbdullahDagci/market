import { useState, useRef, type ChangeEvent, type FocusEvent } from 'react';
import { cn } from '../../lib/utils/cn';

interface CurrencyInputProps {
  value?: number;
  onChange: (value: number | undefined) => void;
  prefix?: string;
  decimalScale?: number;
  disabled?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  className?: string;
}

function formatDisplay(val: number, decimalScale: number): string {
  const parts = val.toFixed(decimalScale).split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decimalScale > 0 ? `${intPart},${parts[1]}` : intPart;
}

function parseInput(raw: string): number | undefined {
  const cleaned = raw.replace(/\./g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? undefined : num;
}

export function CurrencyInput({
  value,
  onChange,
  prefix = '₺',
  decimalScale = 2,
  disabled = false,
  placeholder,
  min,
  max,
  className,
}: CurrencyInputProps) {
  const [focused, setFocused] = useState(false);
  const [rawValue, setRawValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const displayValue = focused
    ? rawValue
    : value != null
      ? formatDisplay(value, decimalScale)
      : '';

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    // Allow digits, dots (thousand sep), comma (decimal sep), minus
    if (input !== '' && !/^-?[\d.,]*$/.test(input)) return;
    setRawValue(input);

    const parsed = parseInput(input);
    if (parsed !== undefined) {
      const clamped = clamp(parsed, min, max);
      if (clamped !== parsed) return;
    }
    onChange(parsed);
  };

  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    if (value != null) {
      const raw = decimalScale > 0
        ? value.toFixed(decimalScale).replace('.', ',')
        : value.toString();
      setRawValue(raw);
      // Select all on focus
      requestAnimationFrame(() => e.target.select());
    } else {
      setRawValue('');
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseInput(rawValue);
    if (parsed !== undefined) {
      const clamped = clamp(parsed, min, max);
      onChange(clamped);
    } else if (rawValue === '') {
      onChange(undefined);
    }
  };

  return (
    <div
      className={cn(
        'flex h-10 w-full items-center rounded-md border border-input bg-background text-sm ring-offset-background',
        'focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      <span className="flex h-full items-center border-r border-input bg-muted px-3 text-muted-foreground">
        {prefix}
      </span>
      <input
        ref={inputRef}
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder={placeholder}
        className="h-full w-full bg-transparent px-3 text-right outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
      />
    </div>
  );
}

function clamp(val: number, min?: number, max?: number): number {
  if (min != null && val < min) return min;
  if (max != null && val > max) return max;
  return val;
}
