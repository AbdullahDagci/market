import { useState } from 'react';
import { ChevronDown, Check, X, Search } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface Option {
  value: string;
  label: string;
}

interface MobileSelectProps {
  options: Option[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  searchable?: boolean;
}

export function MobileSelect({
  options,
  value,
  onChange,
  placeholder = 'Seçiniz...',
  label,
  searchable = true,
}: MobileSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selected = options.find((o) => o.value === value);
  const filtered = search
    ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <>
      <div>
        {label && (
          <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
        )}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-4 py-3 text-left text-base active:bg-slate-50"
        >
          <span className={selected ? 'text-slate-900' : 'text-slate-400'}>
            {selected?.label || placeholder}
          </span>
          <ChevronDown className="h-5 w-5 text-slate-400" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <h2 className="text-lg font-semibold text-slate-900">{label || 'Seçim Yapın'}</h2>
            <button
              onClick={() => { setOpen(false); setSearch(''); }}
              className="flex h-10 w-10 items-center justify-center rounded-full active:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {searchable && (
            <div className="border-b border-slate-200 px-4 py-2">
              <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Ara..."
                  className="flex-1 border-0 bg-transparent text-base outline-none placeholder:text-slate-400"
                  autoFocus
                />
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">Sonuç bulunamadı</p>
            ) : (
              filtered.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    setSearch('');
                  }}
                  className={cn(
                    'flex w-full items-center justify-between px-4 py-4 text-left text-base border-b border-slate-100 active:bg-blue-50',
                    option.value === value && 'bg-blue-50'
                  )}
                >
                  <span className={cn(option.value === value && 'font-semibold text-blue-700')}>
                    {option.label}
                  </span>
                  {option.value === value && <Check className="h-5 w-5 text-blue-700" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}
