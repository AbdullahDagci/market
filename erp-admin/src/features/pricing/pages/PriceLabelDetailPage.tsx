import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Printer, Check } from 'lucide-react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { DataTable } from '../../../components/data-table/DataTable';
import { usePriceLabelBatch, useMarkItemPrinted } from '../hooks/usePriceLabels';
import { formatCurrency, formatDateTime } from '../../../lib/utils/formatters';
import type {
  PriceLabelItemDto,
  LabelBatchStatus,
  LabelSize,
} from '../types/priceLabel';

const STATUS_MAP: Record<LabelBatchStatus, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  Pending: { label: 'Bekliyor', variant: 'outline' },
  PartiallyPrinted: { label: 'Kısmi Basıldı', variant: 'secondary' },
  Printed: { label: 'Basıldı', variant: 'default' },
};

const SIZE_MAP: Record<LabelSize, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  Small: { label: 'Küçük', variant: 'outline' },
  Standard: { label: 'Standart', variant: 'secondary' },
  Large: { label: 'Büyük', variant: 'default' },
  Shelf: { label: 'Raf', variant: 'default' },
};

export default function PriceLabelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: batch, isLoading, refetch } = usePriceLabelBatch(id ?? '');
  const markPrintedMutation = useMarkItemPrinted();
  const [selectedItems, setSelectedItems] = useState<PriceLabelItemDto[]>([]);

  if (isLoading) return <PageSkeleton />;

  if (!batch) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Batch bulunamadı.</p>
      </div>
    );
  }

  const statusInfo = STATUS_MAP[batch.status];
  const percent = batch.totalLabels > 0 ? Math.round((batch.printedLabels / batch.totalLabels) * 100) : 0;

  const handleMarkPrinted = async (itemId: string) => {
    markPrintedMutation.mutate(itemId, {
      onSuccess: () => refetch(),
    });
  };

  const handleBulkMarkPrinted = async () => {
    const unprintedSelected = selectedItems.filter((item) => !item.isPrinted);
    for (const item of unprintedSelected) {
      await markPrintedMutation.mutateAsync(item.id);
    }
    refetch();
  };

  const handlePrint = () => {
    window.print();
  };

  function PriceChangeRenderer(props: ICellRendererParams) {
    const row = props.data as PriceLabelItemDto;
    const isIncrease = row.newPrice > row.oldPrice;
    const isDecrease = row.newPrice < row.oldPrice;
    return (
      <span className="text-sm">
        <span className="text-muted-foreground">{formatCurrency(row.oldPrice)}</span>
        <span className="mx-1">
          {isIncrease ? '\u2191' : isDecrease ? '\u2193' : '='}
        </span>
        <span className={`font-medium ${isIncrease ? 'text-red-600' : isDecrease ? 'text-green-600' : ''}`}>
          {formatCurrency(row.newPrice)}
        </span>
      </span>
    );
  }

  function LabelSizeBadge(props: ICellRendererParams) {
    const info = SIZE_MAP[props.value as LabelSize];
    if (!info) return <span>{props.value}</span>;
    return <Badge variant={info.variant}>{info.label}</Badge>;
  }

  function PrintedRenderer(props: ICellRendererParams) {
    const row = props.data as PriceLabelItemDto;
    if (row.isPrinted) {
      return (
        <span className="inline-flex items-center gap-1 text-sm text-green-600">
          <Check className="h-4 w-4" />
          Basıldı
        </span>
      );
    }
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleMarkPrinted(row.id)}
        disabled={markPrintedMutation.isPending}
        data-no-row-click
      >
        Yazdırıldı Olarak İşaretle
      </Button>
    );
  }

  const columns: ColDef<PriceLabelItemDto>[] = [
    { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
    { field: 'productCode', headerName: 'Ürün Kodu', width: 130 },
    {
      headerName: 'Fiyat Değişimi',
      width: 250,
      cellRenderer: PriceChangeRenderer,
    },
    { field: 'labelSize', headerName: 'Etiket Boyutu', width: 130, cellRenderer: LabelSizeBadge },
    {
      colId: 'isPrinted',
      headerName: 'Durum',
      width: 220,
      cellRenderer: PrintedRenderer,
      sortable: false,
      filter: false,
    },
  ];

  const fetchItems = async () => ({
    items: batch.items,
    totalCount: batch.items.length,
    pageNumber: 1,
    pageSize: batch.items.length || 20,
    totalPages: 1,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Batch ${batch.batchNumber}`}
        description={`${batch.storeName} - Fiyat etiketi batch detayı`}
        backTo="/sales/price-labels"
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Yazdır
            </Button>
          </div>
        }
      />

      {/* Batch Bilgi Kartı */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Batch No</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{batch.batchNumber}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Mağaza</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{batch.storeName}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">İlerleme</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">
              {batch.printedLabels} / {batch.totalLabels}
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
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
            <p className="mt-1 text-sm text-muted-foreground">{percent}% tamamlandı</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Oluşturulma</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">{formatDateTime(batch.createdAt)}</div>
            {batch.createdBy && (
              <p className="mt-1 text-sm text-muted-foreground">{batch.createdBy}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Etiket Ögeleri */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Etiket Ögeleri ({batch.items.length})</CardTitle>
          {selectedItems.length > 0 && selectedItems.some((item) => !item.isPrinted) && (
            <Button
              size="sm"
              onClick={handleBulkMarkPrinted}
              disabled={markPrintedMutation.isPending}
            >
              <Check className="mr-2 h-4 w-4" />
              Seçilenleri Yazdırıldı İşaretle ({selectedItems.filter((i) => !i.isPrinted).length})
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <DataTable<PriceLabelItemDto>
            tableId="price-label-items"
            columns={columns}
            fetchData={fetchItems}
            rowSelection="multiple"
            onSelectionChanged={setSelectedItems}
            searchPlaceholder="Ürün ara..."
            exportFilename={`etiketler-${batch.batchNumber}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}
