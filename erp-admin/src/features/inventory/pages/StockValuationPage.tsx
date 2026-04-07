import { useState, useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { Card, CardContent } from '../../../components/ui/card';
import { inventoryApi } from '../api/inventoryApi';
import { useValuationSummary } from '../hooks/useInventory';
import { formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import type { StockValuationDto } from '../types/inventory';

const COST_METHOD_OPTIONS = [
  { value: '', label: 'Tümü' },
  { value: 'FIFO', label: 'FIFO' },
  { value: 'WeightedAverage', label: 'Ağırlıklı Ortalama' },
];

const columns: ColDef<StockValuationDto>[] = [
  { field: 'sku', headerName: 'SKU', width: 120 },
  { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
  { field: 'categoryName', headerName: 'Kategori', width: 160 },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  {
    field: 'quantity',
    headerName: 'Miktar',
    width: 110,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'unitCost',
    headerName: 'Birim Maliyet',
    width: 130,
    type: 'numericColumn',
    valueFormatter: (params) => formatCurrency(params.value ?? 0),
  },
  {
    field: 'totalValue',
    headerName: 'Toplam Değer',
    width: 140,
    type: 'numericColumn',
    valueFormatter: (params) => formatCurrency(params.value ?? 0),
  },
  {
    field: 'costMethod',
    headerName: 'Maliyet Metodu',
    width: 140,
    valueGetter: (params) => params.data?.costMethod === 'FIFO' ? 'FIFO' : 'Ağırlıklı Ort.',
  },
];

export default function StockValuationPage() {
  const [locationId, setLocationId] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('');
  const [costMethod, setCostMethod] = useState('');

  const { data: summary } = useValuationSummary({ locationId: locationId || undefined, categoryId: categoryId || undefined, costMethod: costMethod || undefined, search: undefined });

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getValuation({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
        locationId: locationId || undefined,
        categoryId: categoryId || undefined,
        costMethod: costMethod || undefined,
      });
    },
    [locationId, categoryId, costMethod]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stok Değerleme"
        description="Stok değerleme raporu"
      />

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Lokasyon</label>
              <AsyncSelect
                value={locationId ? { value: locationId, label: locationLabel } : null}
                onChange={(opt) => {
                  setLocationId(opt?.value ?? '');
                  setLocationLabel(opt?.label ?? '');
                }}
                loadOptions={inventoryApi.searchLocations}
                placeholder="Tüm lokasyonlar"
                isClearable
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Kategori</label>
              <AsyncSelect
                value={categoryId ? { value: categoryId, label: categoryLabel } : null}
                onChange={(opt) => {
                  setCategoryId(opt?.value ?? '');
                  setCategoryLabel(opt?.label ?? '');
                }}
                loadOptions={inventoryApi.searchCategories}
                placeholder="Tüm kategoriler"
                isClearable
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Maliyet Metodu</label>
              <SearchableSelect
                options={COST_METHOD_OPTIONS}
                value={COST_METHOD_OPTIONS.find((o) => o.value === costMethod) ?? null}
                onChange={(opt) => setCostMethod(opt?.value ?? '')}
                placeholder="Tümü"
                isClearable
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Toplam Kalem" value={formatQuantity(summary.totalItems)} />
          <SummaryCard label="Toplam Miktar" value={formatQuantity(summary.totalQuantity)} />
          <SummaryCard label="Toplam Değer" value={formatCurrency(summary.totalValue)} />
          <SummaryCard label="Ort. Birim Maliyet" value={formatCurrency(summary.averageUnitCost)} />
        </div>
      )}

      <DataTable<StockValuationDto>
        tableId="stock-valuation"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün ara..."
        exportFilename="stok-degerleme"
      />
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
