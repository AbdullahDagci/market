import Select, { type ClassNamesConfig, type GroupBase } from 'react-select';
import { cn } from '../../lib/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  options: SelectOption[];
  value?: SelectOption | null;
  onChange: (option: SelectOption | null) => void;
  placeholder?: string;
  isClearable?: boolean;
  isDisabled?: boolean;
  isMulti?: boolean;
  isLoading?: boolean;
  noOptionsMessage?: string;
  className?: string;
}

const selectClassNames: ClassNamesConfig<SelectOption, boolean, GroupBase<SelectOption>> = {
  control: ({ isFocused, isDisabled }) =>
    cn(
      'flex min-h-10 w-full rounded-md border border-input bg-background px-3 py-1 text-sm transition-colors',
      isFocused && 'ring-2 ring-ring ring-offset-2 ring-offset-background',
      isDisabled && 'cursor-not-allowed opacity-50'
    ),
  placeholder: () => 'text-muted-foreground',
  input: () => 'text-foreground',
  singleValue: () => 'text-foreground',
  multiValue: () => 'bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 text-xs',
  multiValueLabel: () => 'text-secondary-foreground',
  multiValueRemove: () => 'hover:bg-destructive hover:text-destructive-foreground rounded-sm ml-1',
  menu: () => 'mt-1 rounded-md border border-input bg-background shadow-md z-50',
  menuList: () => 'p-1',
  option: ({ isFocused, isSelected }) =>
    cn(
      'rounded-sm px-2 py-1.5 text-sm cursor-pointer',
      isFocused && 'bg-accent text-accent-foreground',
      isSelected && 'bg-primary text-primary-foreground'
    ),
  noOptionsMessage: () => 'text-muted-foreground text-sm p-2',
  loadingMessage: () => 'text-muted-foreground text-sm p-2',
  indicatorSeparator: () => 'hidden',
  dropdownIndicator: () => 'text-muted-foreground',
  clearIndicator: () => 'text-muted-foreground hover:text-foreground cursor-pointer',
};

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Seçiniz...',
  isClearable = true,
  isDisabled = false,
  isMulti = false,
  isLoading = false,
  noOptionsMessage = 'Sonuç bulunamadı',
  className,
}: SearchableSelectProps) {
  return (
    <Select<SelectOption, boolean>
      options={options}
      value={value}
      onChange={(val) => {
        if (isMulti) {
          onChange(val as unknown as SelectOption | null);
        } else {
          onChange(val as SelectOption | null);
        }
      }}
      placeholder={placeholder}
      isClearable={isClearable}
      isDisabled={isDisabled}
      isMulti={isMulti as false}
      isLoading={isLoading}
      isSearchable
      noOptionsMessage={() => noOptionsMessage}
      classNames={selectClassNames}
      unstyled
      className={className}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
      menuPosition="fixed"
      styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
    />
  );
}
