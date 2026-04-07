interface DateInputProps {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  min?: string;
  max?: string;
}

export function DateInput({ value, onChange, label, min, max }: DateInputProps) {
  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      )}
      <input
        type="date"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
      />
    </div>
  );
}
