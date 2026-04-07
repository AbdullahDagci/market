import { useState, useCallback } from 'react';
import { format, subDays } from 'date-fns';
import { DateRangePicker } from '../../../components/form/DateRangePicker';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { Button } from '../../../components/ui/button';
import { Filter } from 'lucide-react';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';
import type { ReportFilters as Filters } from '../types/reports';
import type { SelectOption } from '../../../components/form/SearchableSelect';

interface ReportFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  showCategory?: boolean;
}

export function ReportFilters({ filters, onChange, showCategory = false }: ReportFiltersProps) {
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: filters.startDate ? new Date(filters.startDate) : subDays(new Date(), 30),
    to: filters.endDate ? new Date(filters.endDate) : new Date(),
  });
  const [store, setStore] = useState<SelectOption | null>(null);
  const [category, setCategory] = useState<SelectOption | null>(null);

  const loadStores = useCallback(async (input: string) => {
    const res = await apiClient.get('/stores', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  }, []);

  const loadCategories = useCallback(async (input: string) => {
    const res = await apiClient.get('/categories', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  }, []);

  const handleApply = () => {
    onChange({
      startDate: dateRange.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined,
      endDate: dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined,
      storeId: store?.value ?? undefined,
      categoryId: category?.value ?? undefined,
    });
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-72">
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Tarih Aralığı</label>
        <DateRangePicker
          from={dateRange.from}
          to={dateRange.to}
          onChange={setDateRange}
        />
      </div>
      <div className="w-56">
        <label className="mb-1 block text-xs font-medium text-muted-foreground">Mağaza</label>
        <AsyncSelect
          loadOptions={loadStores}
          value={store}
          onChange={setStore}
          placeholder="Mağaza seçin..."
        />
      </div>
      {showCategory && (
        <div className="w-56">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Kategori</label>
          <AsyncSelect
            loadOptions={loadCategories}
            value={category}
            onChange={setCategory}
            placeholder="Kategori seçin..."
          />
        </div>
      )}
      <Button onClick={handleApply} size="sm">
        <Filter className="mr-1.5 h-4 w-4" />
        Filtrele
      </Button>
    </div>
  );
}
