import { useState } from 'react';
import { Keyboard, Search } from 'lucide-react';

interface ManualEntryProps {
  onSubmit: (barcode: string) => void;
  placeholder?: string;
}

export function ManualEntry({ onSubmit, placeholder = 'Barkod numarasını girin...' }: ManualEntryProps) {
  const [value, setValue] = useState('');

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (trimmed) {
      onSubmit(trimmed);
      setValue('');
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-xl bg-white p-3 shadow-sm border border-slate-200">
      <Keyboard className="h-5 w-5 shrink-0 text-slate-400" />
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        placeholder={placeholder}
        className="flex-1 border-0 bg-transparent text-base outline-none placeholder:text-slate-400"
      />
      <button
        onClick={handleSubmit}
        disabled={!value.trim()}
        className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-700 text-white disabled:opacity-40 active:bg-blue-800"
      >
        <Search className="h-5 w-5" />
      </button>
    </div>
  );
}
