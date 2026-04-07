import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table';
import { Badge } from '../../../components/ui/badge';
import { currentAccountApi } from '../api/financeApi';
import type { CurrentAccountDto, CurrentAccountFilter } from '../types/finance';
import { CurrentAccountType } from '../types/finance';
import { formatCurrency } from '../../../lib/utils/formatters';

const columns: ColDef<CurrentAccountDto>[] = [
  {
    field: 'code',
    headerName: 'Kod',
    flex: 1,
    minWidth: 120,
  },
  {
    field: 'name',
    headerName: 'İsim',
    flex: 2,
    minWidth: 200,
  },
  {
    field: 'accountType',
    headerName: 'Tip',
    flex: 1,
    minWidth: 130,
    cellRenderer: (params: { value: CurrentAccountType }) => {
      const isSupplier = params.value === CurrentAccountType.Supplier;
      return (
        <Badge variant={isSupplier ? 'secondary' : 'default'}>
          {isSupplier ? 'Tedarikçi' : 'Müşteri'}
        </Badge>
      );
    },
  },
  {
    field: 'balance',
    headerName: 'Bakiye',
    flex: 1,
    minWidth: 150,
    type: 'rightAligned',
    cellRenderer: (params: { value: number }) => {
      const value = params.value ?? 0;
      const color = value > 0 ? 'text-green-600' : value < 0 ? 'text-red-600' : '';
      return <span className={color}>{formatCurrency(value)}</span>;
    },
  },
];

export default function CurrentAccountListPage() {
  const navigate = useNavigate();

  const fetchData = (params: CurrentAccountFilter) =>
    currentAccountApi.getAll(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cari Hesaplar"
        description="Tedarikçi ve müşteri cari hesaplarını görüntüleyin"
      />
      <DataTable<CurrentAccountDto>
        tableId="current-accounts"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/finance/accounts/${row.id}`)}
        searchPlaceholder="Cari hesap ara..."
        exportFilename="cari-hesaplar"
      />
    </div>
  );
}
