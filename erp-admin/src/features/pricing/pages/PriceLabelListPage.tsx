import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { priceLabelApi } from '../api/priceLabelApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import { GenerateLabelBatchModal } from '../components/GenerateLabelBatchModal';
import type { PriceLabelBatchListDto, LabelBatchStatus } from '../types/priceLabel';

const STATUS_MAP: Record<LabelBatchStatus, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  Pending: { label: 'Bekliyor', variant: 'outline' },
  PartiallyPrinted: { label: 'Kısmi Basıldı', variant: 'secondary' },
  Printed: { label: 'Basıldı', variant: 'default' },
};

function BatchStatusBadge(props: ICellRendererParams) {
  const info = STATUS_MAP[props.value as LabelBatchStatus];
  if (!info) return <span>{props.value}</span>;
  return <Badge variant={info.variant}>{info.label}</Badge>;
}

function ProgressRenderer(props: ICellRendererParams) {
  const row = props.data as PriceLabelBatchListDto;
  const percent = row.totalLabels > 0 ? Math.round((row.printedLabels / row.totalLabels) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium">
        {row.printedLabels}/{row.totalLabels}
      </span>
      <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all ${
            percent === 100
              ? 'bg-green-500'
              : percent > 0
                ? 'bg-blue-500'
                : 'bg-muted-foreground/30'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

const columns: ColDef<PriceLabelBatchListDto>[] = [
  { field: 'batchNumber', headerName: 'Batch No', width: 150 },
  { field: 'storeName', headerName: 'Mağaza', flex: 1, minWidth: 180 },
  { field: 'status', headerName: 'Durum', width: 140, cellRenderer: BatchStatusBadge },
  { field: 'totalLabels', headerName: 'Toplam Etiket', width: 130, type: 'rightAligned' },
  {
    headerName: 'İlerleme',
    width: 160,
    cellRenderer: ProgressRenderer,
  },
  {
    field: 'createdAt',
    headerName: 'Oluşturulma',
    width: 160,
    valueFormatter: (p) => (p.value ? formatDateTime(p.value) : '-'),
  },
];

export default function PriceLabelListPage() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      priceLabelApi.getBatches({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refreshKey]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fiyat Etiketleri"
        description="Fiyat etiketi batch yönetimi"
        actions={
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Manuel Batch Oluştur
          </Button>
        }
      />
      <DataTable<PriceLabelBatchListDto>
        tableId="price-labels"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/sales/price-labels/${row.id}`)}
        searchPlaceholder="Batch no veya mağaza ara..."
        exportFilename="fiyat-etiketleri"
      />

      <GenerateLabelBatchModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={() => {
          setIsModalOpen(false);
          setRefreshKey((k) => k + 1);
        }}
      />
    </div>
  );
}
