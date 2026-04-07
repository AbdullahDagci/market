import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { requisitionTemplateApi } from '../api/requisitionTemplateApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { TemplateListDto } from '../types/requisitionTemplate';

const ACTIVE_MAP: Record<string, { label: string; bg: string; text: string }> = {
  true: { label: 'Aktif', bg: 'bg-green-100', text: 'text-green-700' },
  false: { label: 'Pasif', bg: 'bg-gray-100', text: 'text-gray-700' },
};

const columns: ColDef<TemplateListDto>[] = [
  { field: 'name', headerName: 'Sablon Adi', flex: 1, minWidth: 200 },
  {
    field: 'storeName',
    headerName: 'Magaza',
    width: 180,
    valueGetter: (params) => params.data?.storeName ?? 'Tum magazalar',
  },
  {
    field: 'lineCount',
    headerName: 'Kalem Sayisi',
    width: 120,
    type: 'numericColumn',
  },
  {
    field: 'usageCount',
    headerName: 'Kullanim',
    width: 110,
    type: 'numericColumn',
  },
  {
    field: 'isActive',
    headerName: 'Durum',
    width: 110,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: ACTIVE_MAP },
    valueGetter: (params) => String(params.data?.isActive ?? false),
  },
  {
    field: 'createdAt',
    headerName: 'Olusturulma',
    width: 160,
    valueFormatter: (params) => formatDateTime(params.value),
  },
];

export default function TemplateListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      requisitionTemplateApi.getAll({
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
        title="Talep Sablonlari"
        description="Tekrarlayan magazа taleplerini hizlandirmak icin sablonlar"
        actions={
          <Button onClick={() => navigate('/transfer/templates/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Sablon
          </Button>
        }
      />
      <DataTable<TemplateListDto>
        tableId="requisition-templates"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/transfer/templates/${row.id}`)}
        searchPlaceholder="Sablon adi veya magaza ara..."
        exportFilename="talep-sablonlari"
      />
    </div>
  );
}
