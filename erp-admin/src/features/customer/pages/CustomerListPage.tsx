import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { customerApi } from '../api/customerApi';
import { CustomerType, type CustomerDto } from '../types/customer';
import { formatCurrency } from '../../../lib/utils/formatters';

const CUSTOMER_TYPE_LABELS: Record<number, string> = {
  [CustomerType.Individual]: 'Bireysel',
  [CustomerType.Corporate]: 'Kurumsal',
};

const columns: ColDef<CustomerDto>[] = [
  { field: 'code', headerName: 'Kod', width: 120 },
  { field: 'name', headerName: 'Ad Soyad', flex: 1, minWidth: 200 },
  { field: 'phone', headerName: 'Telefon', width: 150 },
  {
    field: 'customerType',
    headerName: 'Tip',
    width: 120,
    cellRenderer: 'statusBadge',
    cellRendererParams: {
      statusMap: {
        [CustomerType.Individual]: { label: 'Bireysel', bg: 'bg-blue-100', text: 'text-blue-700' },
        [CustomerType.Corporate]: { label: 'Kurumsal', bg: 'bg-purple-100', text: 'text-purple-700' },
      },
    },
    valueFormatter: (params: { value: number }) => CUSTOMER_TYPE_LABELS[params.value] ?? String(params.value),
  },
  {
    field: 'balance',
    headerName: 'Bakiye',
    width: 130,
    type: 'rightAligned',
    valueFormatter: (params: { value: number }) => formatCurrency(params.value),
  },
  {
    field: 'isActive',
    headerName: 'Durum',
    width: 100,
    cellRenderer: 'statusBadge',
    cellRendererParams: {
      statusMap: {
        true: { label: 'Aktif', bg: 'bg-green-100', text: 'text-green-700' },
        false: { label: 'Pasif', bg: 'bg-gray-100', text: 'text-gray-700' },
      },
    },
  },
];

export default function CustomerListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      customerApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Müşteriler"
        description="Müşteri listesi ve yönetimi"
        actions={
          <Button onClick={() => navigate('/customers/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Müşteri
          </Button>
        }
      />
      <DataTable<CustomerDto>
        tableId="customers"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/customers/${row.id}`)}
        searchPlaceholder="Müşteri ara (ad, telefon, kod)..."
        exportFilename="musteriler"
      />
    </div>
  );
}
