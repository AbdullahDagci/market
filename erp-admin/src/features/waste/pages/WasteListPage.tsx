import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { wasteApi } from '../api/wasteApi';
import { formatDateTime, formatCurrency } from '../../../lib/utils/formatters';
import type { WasteRecordDto } from '../types/waste';

const STATUS_MAP: Record<number, { label: string; bg: string; text: string }> = {
  0: { label: 'Taslak', bg: 'bg-gray-100', text: 'text-gray-700' },
  1: { label: 'Onay Bekliyor', bg: 'bg-yellow-100', text: 'text-yellow-700' },
  2: { label: 'Onaylandı', bg: 'bg-green-100', text: 'text-green-700' },
  3: { label: 'Reddedildi', bg: 'bg-red-100', text: 'text-red-700' },
};

const columns: ColDef<WasteRecordDto>[] = [
  { field: 'wasteNumber', headerName: 'Kayıt No', width: 140 },
  { field: 'locationName', headerName: 'Lokasyon', flex: 1 },
  {
    field: 'totalCost',
    headerName: 'Toplam Maliyet',
    width: 160,
    valueFormatter: (params) => formatCurrency(params.value),
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 140,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: STATUS_MAP },
  },
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 160,
    valueFormatter: (params) => formatDateTime(params.value),
  },
];

export default function WasteListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      wasteApi.getAll({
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
        title="Fire Kayıtları"
        description="Ürün fire ve zayi işlemleri"
        actions={
          <Button onClick={() => navigate('/wastage/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Fire Kaydı
          </Button>
        }
      />
      <DataTable<WasteRecordDto>
        tableId="waste-records"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/wastage/${row.id}`)}
        searchPlaceholder="Kayıt no veya lokasyon ara..."
        exportFilename="fire-kayitlari"
      />
    </div>
  );
}
