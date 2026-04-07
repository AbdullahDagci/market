import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { goodsReceiptApi } from '../api/procurementApi';
import type { GoodsReceiptDto } from '../types/procurement';

const columns: ColDef<GoodsReceiptDto>[] = [
  { field: 'number', headerName: 'GR No', width: 150 },
  { field: 'purchaseOrderNumber', headerName: 'PO No', width: 150 },
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 140,
    valueFormatter: (params) =>
      params.value ? new Date(params.value).toLocaleDateString('tr-TR') : '',
  },
  {
    field: 'receivedBy',
    headerName: 'Teslim Alan',
    flex: 1,
    minWidth: 160,
    valueGetter: (params) => params.data?.receivedBy?.fullName ?? '',
  },
  {
    field: 'lines',
    headerName: 'Kalem Sayısı',
    width: 120,
    cellClass: 'text-right',
    valueGetter: (params) => params.data?.lines?.length ?? 0,
  },
  {
    colId: 'actions',
    headerName: 'İşlemler',
    width: 120,
    sortable: false,
    filter: false,
    floatingFilter: false,
    cellRenderer: 'actionsCellRenderer',
  },
];

export default function GoodsReceiptListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return goodsReceiptApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    []
  );

  const columnsWithActions: ColDef<GoodsReceiptDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: GoodsReceiptDto) => navigate(`/purchasing/receiving/${data.id}`),
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mal Kabul"
        description="Mal kabul kayıtlarını görüntüle ve yönet"
        actions={
          <Button onClick={() => navigate('/purchasing/receiving/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Mal Kabul
          </Button>
        }
      />

      <DataTable<GoodsReceiptDto>
        tableId="goods-receipts-list"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/purchasing/receiving/${data.id}`)}
        searchPlaceholder="Mal kabul ara..."
        exportFilename="mal-kabul"
      />
    </div>
  );
}
