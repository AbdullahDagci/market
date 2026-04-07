import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { promotionApi } from '../api/pricingApi';
import { formatDate } from '../../../lib/utils/formatters';
import type { PromotionDto } from '../types/pricing';
import { PromotionType, PromotionStatus } from '../types/pricing';

const TYPE_MAP: Record<PromotionType, string> = {
  [PromotionType.PercentageDiscount]: 'Yüzde İndirim',
  [PromotionType.AmountDiscount]: 'Tutar İndirim',
  [PromotionType.BuyXGetYFree]: 'X Al Y Bedava',
  [PromotionType.BundlePrice]: 'Paket Fiyat',
  [PromotionType.SecondItemDiscount]: '2. Ürün İndirim',
};

const STATUS_MAP: Record<PromotionStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  [PromotionStatus.Draft]: { label: 'Taslak', variant: 'outline' },
  [PromotionStatus.Active]: { label: 'Aktif', variant: 'default' },
  [PromotionStatus.Expired]: { label: 'Süresi Dolmuş', variant: 'secondary' },
  [PromotionStatus.Cancelled]: { label: 'İptal', variant: 'destructive' },
};

function TypeBadge(props: ICellRendererParams) {
  const label = TYPE_MAP[props.value as PromotionType] ?? props.value;
  return <Badge variant="outline">{label}</Badge>;
}

function StatusBadge(props: ICellRendererParams) {
  const info = STATUS_MAP[props.value as PromotionStatus];
  if (!info) return <span>{props.value}</span>;
  return <Badge variant={info.variant}>{info.label}</Badge>;
}

const columns: ColDef<PromotionDto>[] = [
  { field: 'code', headerName: 'Kod', width: 130 },
  { field: 'name', headerName: 'Promosyon Adı', flex: 1, minWidth: 200 },
  { field: 'type', headerName: 'Tip', width: 150, cellRenderer: TypeBadge },
  { field: 'status', headerName: 'Durum', width: 130, cellRenderer: StatusBadge },
  {
    field: 'startDate',
    headerName: 'Başlangıç',
    width: 120,
    valueFormatter: (p) => (p.value ? formatDate(p.value) : '-'),
  },
  {
    field: 'endDate',
    headerName: 'Bitiş',
    width: 120,
    valueFormatter: (p) => (p.value ? formatDate(p.value) : '-'),
  },
  { field: 'ruleCount', headerName: 'Kural', width: 80, type: 'rightAligned' },
];

export default function PromotionListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      promotionApi.getAll({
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
        title="Promosyonlar"
        description="Promosyon kampanya yönetimi"
        actions={
          <Button onClick={() => navigate('/sales/promotions/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Promosyon
          </Button>
        }
      />
      <DataTable<PromotionDto>
        tableId="promotions"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/sales/promotions/${row.id}`)}
        searchPlaceholder="Promosyon kodu veya adı ara..."
        exportFilename="promosyonlar"
      />
    </div>
  );
}
