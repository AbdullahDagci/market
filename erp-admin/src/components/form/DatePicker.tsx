import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { tr } from 'react-day-picker/locale';
import { format } from 'date-fns';
import * as Popover from '@radix-ui/react-popover';
import { CalendarDays } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface DatePickerProps {
  value?: Date;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Tarih seçin',
  disabled = false,
  minDate,
  maxDate,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild disabled={disabled}>
        <button
          type="button"
          className={cn(
            'flex h-10 w-full items-center rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <CalendarDays className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          {value ? format(value, 'dd.MM.yyyy') : placeholder}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          className="z-50 rounded-md border bg-background p-3 shadow-md"
          align="start"
          sideOffset={4}
        >
          <DayPicker
            mode="single"
            selected={value}
            onSelect={(date) => {
              onChange(date ?? undefined);
              setOpen(false);
            }}
            locale={tr}
            disabled={[
              ...(minDate ? [{ before: minDate }] : []),
              ...(maxDate ? [{ after: maxDate }] : []),
            ]}
            classNames={{
              root: 'text-sm',
              months: 'flex flex-col',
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
