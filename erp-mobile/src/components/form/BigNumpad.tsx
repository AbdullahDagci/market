import { useState, useCallback } from 'react';
import { Delete, Check } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface BigNumpadProps {
  value?: string;
  onChange?: (value: string) => void;
  onConfirm: (value: number) => void;
  maxValue?: number;
  allowDecimal?: boolean;
  unit?: string;
  label?: string;
}

export function BigNumpad({
  value: externalValue,
  onChange,
  onConfirm,
  maxValue,
  allowDecimal = false,
  unit = 'adet',
  label = 'Miktar',
}: BigNumpadProps) {
  const [internalValue, setInternalValue] = useState('');
  const value = externalValue ?? internalValue;

  const setValue = useCallback(
    (v: string) => {
      if (onChange) onChange(v);
      else setInternalValue(v);
    },
    [onChange]
  );

  const handlePress = (key: string) => {
    if (key === '.' && !allowDecimal) return;
    if (key === '.' && value.includes('.')) return;

    const next = value + key;
    const num = parseFloat(next);

    if (maxValue && num > maxValue) return;
    setValue(next);
  };

  const handleDelete = () => {
    setValue(value.slice(0, -1));
  };

  const handleConfirm = () => {
    const num = parseFloat(value);
    if (!isNaN(num) && num > 0) {
      onConfirm(num);
      setValue('');
    }
  };

  const numValue = parseFloat(value) || 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="text-center">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <div className="mt-1 flex items-baseline justify-center gap-2">
          <span className={cn('text-4xl font-bold', numValue > 0 ? 'text-blue-700' : 'text-slate-300')}>
            {value || '0'}
          </span>
          <span className="text-lg text-slate-500">{unit}</span>
        </div>
        {maxValue !== undefined && (
          <span className="text-xs text-slate-400">Maks: {maxValue} {unit}</span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((key) => (
          <button
            key={key}
            onClick={() => handlePress(key)}
            className="flex h-14 items-center justify-center rounded-xl bg-white text-2xl font-semibold text-slate-800 shadow-sm border border-slate-200 active:bg-slate-100 active:scale-95 transition-transform"
          >
            {key}
          </button>
        ))}
        <button
          onClick={allowDecimal ? () => handlePress('.') : undefined}
          disabled={!allowDecimal}
          className="flex h-14 items-center justify-center rounded-xl bg-white text-2xl font-semibold text-slate-800 shadow-sm border border-slate-200 active:bg-slate-100 disabled:opacity-30"
        >
          ,
        </button>
        <button
          onClick={() => handlePress('0')}
          className="flex h-14 items-center justify-center rounded-xl bg-white text-2xl font-semibold text-slate-800 shadow-sm border border-slate-200 active:bg-slate-100 active:scale-95 transition-transform"
        >
          0
        </button>
        <button
          onClick={handleDelete}
          className="flex h-14 items-center justify-center rounded-xl bg-slate-200 text-slate-700 active:bg-slate-300 active:scale-95 transition-transform"
        >
          <Delete className="h-6 w-6" />
        </button>
      </div>

      <button
        onClick={handleConfirm}
        disabled={numValue <= 0}
        className="flex h-14 items-center justify-center gap-2 rounded-xl bg-green-600 text-lg font-bold text-white active:bg-green-700 disabled:opacity-40 active:scale-[0.98] transition-transform"
      >
        <Check className="h-6 w-6" />
        Onayla
      </button>
    </div>
  );
}
