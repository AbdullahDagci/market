import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { priceListApi } from '../api/pricingApi';
import type { PriceListDto } from '../types/pricing';

function DefaultBadge(props: ICellRendererParams) {
  return props.value ? (
    <Badge variant="default">Varsayılan</Badge>
  ) : null;
}

function StatusBadge(props: ICellRendererParams) {
  return (
    <Badge variant={props.value ? 'default' : 'secondary'}>
      {props.value ? 'Aktif' : 'Pasif'}
    </Badge>
  );
}

const columns: ColDef<PriceListDto>[] = [
  { field: 'name', headerName: 'Fiyat Listesi Adı', flex: 1, minWidth: 200 },
  { field: 'isDefault', headerName: 'Varsayılan', width: 130, cellRenderer: DefaultBadge },
  { field: 'isActive', headerName: 'Durum', width: 110, cellRenderer: StatusBadge },
  { field: 'itemCount', headerName: 'Kalem Sayısı', width: 130, type: 'rightAligned' },
  {
    field: 'description',
    headerName: 'Açıklama',
    width: 220,
    valueFormatter: (p) => p.value ?? '-',
  },
];

export default function PriceListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      priceListApi.getAll({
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
        title="Fiyat Listeleri"
        description="Ürün fiyatlandırma listeleri yönetimi"
        actions={
          <Button onClick={() => navigate('/sales/price-lists/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Fiyat Listesi
          </Button>
        }
      />
      <DataTable<PriceListDto>
        tableId="price-lists"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/sales/price-lists/${row.id}`)}
        searchPlaceholder="Fiyat listesi ara..."
        exportFilename="fiyat-listeleri"
      />
    </div>
  );
}
