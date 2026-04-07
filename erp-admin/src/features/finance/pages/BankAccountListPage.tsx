import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table';
import { bankAccountApi } from '../api/financeApi';
import type { BankAccountDto, BankAccountFilter } from '../types/finance';
import { formatCurrency } from '../../../lib/utils/formatters';

const columns: ColDef<BankAccountDto>[] = [
  {
    field: 'name',
    headerName: 'Hesap Adı',
    flex: 2,
    minWidth: 180,
  },
  {
    field: 'bankName',
    headerName: 'Banka Adı',
    flex: 1.5,
    minWidth: 150,
  },
  {
    field: 'accountNo',
    headerName: 'Hesap No',
    flex: 1,
    minWidth: 140,
  },
  {
    field: 'iban',
    headerName: 'IBAN',
    flex: 2,
    minWidth: 250,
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

export default function BankAccountListPage() {
  const navigate = useNavigate();

  const fetchData = (params: BankAccountFilter) =>
    bankAccountApi.getAll(params);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Banka Hesapları"
        description="Banka hesaplarını ve bakiyelerini görüntüleyin"
      />
      <DataTable<BankAccountDto>
        tableId="bank-accounts"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/finance/bank-accounts/${row.id}`)}
        searchPlaceholder="Banka hesabı ara..."
        exportFilename="banka-hesaplari"
      />
    </div>
  );
}
