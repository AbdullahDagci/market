import { useState, useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { ShoppingCart } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { BulkActionBar } from '../../../components/data-table/BulkActionBar';
import { Button } from '../../../components/ui/button';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { inventoryApi } from '../api/inventoryApi';
import { useConvertToRequest } from '../hooks/useInventory';
import { formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import type { ReorderSuggestionDto } from '../types/inventory';

const columns: ColDef<ReorderSuggestionDto>[] = [
  { field: 'sku', headerName: 'SKU', width: 120, checkboxSelection: true, headerCheckboxSelection: true },
  { field: 'productName', headerName: 'Ürün Adı', flex: 1, minWidth: 200 },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  {
    field: 'currentStock',
    headerName: 'Mevcut Stok',
    width: 120,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'reorderPoint',
    headerName: 'Sipariş Noktası',
    width: 140,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  {
    field: 'suggestedQuantity',
    headerName: 'Önerilen Miktar',
    width: 140,
    type: 'numericColumn',
    valueFormatter: (params) => formatQuantity(params.value ?? 0),
  },
  { field: 'preferredSupplierName', headerName: 'Tercih Edilen Tedarikçi', width: 180 },
  {
    field: 'estimatedCost',
    headerName: 'Tahmini Maliyet',
    width: 140,
    type: 'numericColumn',
    valueFormatter: (params) => formatCurrency(params.value ?? 0),
  },
];

export default function ReorderSuggestionsPage() {
  const [selectedRows, setSelectedRows] = useState<ReorderSuggestionDto[]>([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const convertMutation = useConvertToRequest();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getReorderSuggestions({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    []
  );

  const handleConvert = () => {
    convertMutation.mutate(
      { suggestionIds: selectedRows.map((r) => r.id) },
      {
        onSuccess: () => {
          setShowConfirm(false);
          setSelectedRows([]);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeniden Sipariş Önerileri"
        description="Otomatik hesaplanan stok yenileme önerileri"
      />

      <DataTable<ReorderSuggestionDto>
        tableId="reorder-suggestions"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün ara..."
        exportFilename="siparis-onerileri"
        rowSelection="multiple"
        onSelectionChanged={setSelectedRows}
        bulkActions={(rows) => (
          <BulkActionBar
            selectedCount={rows.length}
            onClearSelection={() => setSelectedRows([])}
          >
            <Button size="sm" onClick={() => setShowConfirm(true)}>
              <ShoppingCart className="mr-2 h-4 w-4" />
              Talebe Dönüştür
            </Button>
          </BulkActionBar>
        )}
      />

      <ConfirmDialog
        open={showConfirm}
        onOpenChange={setShowConfirm}
        title="Satın Alma Talebi Oluştur"
        description={`Seçili ${selectedRows.length} öneriden satın alma talebi oluşturulacak. Devam etmek istiyor musunuz?`}
        confirmLabel="Talep Oluştur"
        onConfirm={handleConvert}
        isLoading={convertMutation.isPending}
      />
    </div>
  );
}
