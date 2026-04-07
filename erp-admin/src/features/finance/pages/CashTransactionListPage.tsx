import { useState } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table';
import { Badge } from '../../../components/ui/badge';
import { AsyncSelect, DateRangePicker } from '../../../components/form';
import { cashTransactionApi, financeLookupApi } from '../api/financeApi';
import { CashTransactionType, type CashTransactionDto, type CashTransactionFilter } from '../types/finance';
import { formatCurrency, formatDateTime } from '../../../lib/utils/formatters';

const cashTxTypeLabels: Record<CashTransactionType, string> = {
  [CashTransactionType.CashIn]: 'Nakit Giriş',
  [CashTransactionType.CashOut]: 'Nakit Çıkış',
  [CashTransactionType.Sale]: 'Satış',
  [CashTransactionType.Return]: 'İade',
};

const cashTxTypeBadgeVariant: Record<CashTransactionType, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  [CashTransactionType.CashIn]: 'default',
  [CashTransactionType.CashOut]: 'destructive',
  [CashTransactionType.Sale]: 'secondary',
  [CashTransactionType.Return]: 'outline',
};

const columns: ColDef<CashTransactionDto>[] = [
  {
    field: 'date',
    headerName: 'Tarih',
    flex: 1,
    minWidth: 150,
    valueFormatter: (params) => formatDateTime(params.value),
  },
  {
    field: 'transactionType',
    headerName: 'Tür',
    flex: 1,
    minWidth: 130,
    cellRenderer: (params: { value: CashTransactionType }) => (
      <Badge variant={cashTxTypeBadgeVariant[params.value] ?? 'default'}>
        {cashTxTypeLabels[params.value] ?? params.value}
      </Badge>
    ),
  },
  {
    field: 'amount',
    headerName: 'Tutar',
    flex: 1,
    minWidth: 130,
    type: 'rightAligned',
    valueFormatter: (params) => formatCurrency(params.value),
  },
  {
    field: 'description',
    headerName: 'Açıklama',
    flex: 2,
    minWidth: 200,
  },
  {
    field: 'storeName',
    headerName: 'Mağaza',
    flex: 1,
    minWidth: 150,
  },
  {
    field: 'cashSessionId',
    headerName: 'Kasa Oturumu',
    flex: 1,
    minWidth: 140,
  },
];

export default function CashTransactionListPage() {
  const [storeFilter, setStoreFilter] = useState<{ value: string; label: string } | null>(null);
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

  const fetchData = (params: CashTransactionFilter) =>
    cashTransactionApi.getAll({
      ...params,
      storeId: storeFilter?.value,
      startDate: dateRange.from?.toISOString(),
      endDate: dateRange.to?.toISOString(),
    });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kasa İşlemleri"
        description="Mağaza kasa giriş/çıkış işlemlerini görüntüleyin"
      />

      <div className="flex items-center gap-4">
        <div className="w-64">
          <AsyncSelect
            loadOptions={financeLookupApi.searchStores}
            value={storeFilter}
            onChange={setStoreFilter}
            placeholder="Mağaza seçiniz..."
          />
        </div>
        <DateRangePicker
          from={dateRange.from}
          to={dateRange.to}
          onChange={setDateRange}
          placeholder="Tarih aralığı seçin"
        />
      </div>

      <DataTable<CashTransactionDto>
        tableId="cash-transactions"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Kasa işlemi ara..."
        exportFilename="kasa-islemleri"
      />
    </div>
  );
}
