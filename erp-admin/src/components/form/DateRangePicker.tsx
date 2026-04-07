import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { tr } from 'react-day-picker/locale';
import { format } from 'date-fns';
import * as Popover from '@radix-ui/react-popover';
import { CalendarDays } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface DateRangePickerProps {
  from?: Date;
  to?: Date;
  onChange: (range: { from?: Date; to?: Date }) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function DateRangePicker({
  from,
  to,
  onChange,
  placeholder = 'Tarih aralığı seçin',
  disabled = false,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);

  const formatRange = () => {
    if (from && to) return `${format(from, 'dd.MM.yyyy')} - ${format(to, 'dd.MM.yyyy')}`;
    if (from) return `${format(from, 'dd.MM.yyyy')} - ...`;
    return placeholder;
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild disabled={disabled}>
        <button
          type="button"
          className={cn(
            'flex h-10 w-full items-center rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            !from && 'text-muted-foreground',
            className
          )}
        >
          <CalendarDays className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          {formatRange()}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className="z-50 rounded-md border bg-background p-3 shadow-md"
          align="start"
          sideOffset={4}
        >
          <DayPicker
            mode="range"
            selected={from || to ? { from, to } : undefined}
            onSelect={(range) => {
              onChange({ from: range?.from, to: range?.to });
              if (range?.from && range?.to) setOpen(false);
            }}
            locale={tr}
            numberOfMonths={2}
            classNames={{
              root: 'text-sm',
              months: 'flex gap-4',
              month_caption: 'flex justify-center py-1 text-sm font-medium',
              nav: 'flex items-center justify-between absolute inset-x-0 top-0 px-1',
              button_previous: 'inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent',
              button_next: 'inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent',
              weekdays: 'flex',
              weekday: 'w-9 text-center text-xs font-medium text-muted-foreground',
              week: 'flex mt-1',
              day: 'h-9 w-9 text-center text-sm',
              day_button: 'h-9 w-9 rounded-md hover:bg-accent inline-flex items-center justify-center',
              selected: 'bg-primary text-primary-foreground hover:bg-primary',
              range_start: 'bg-primary text-primary-foreground rounded-l-md',
              range_end: 'bg-primary text-primary-foreground rounded-r-md',
              range_middle: 'bg-accent text-accent-foreground',
              today: 'font-bold text-primary',
              disabled: 'text-muted-foreground opacity-50',
              outside: 'text-muted-foreground opacity-50',
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
