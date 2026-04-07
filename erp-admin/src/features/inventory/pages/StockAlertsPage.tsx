import { useState, useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { CheckCheck } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { BulkActionBar } from '../../../components/data-table/BulkActionBar';
import { Button } from '../../../components/ui/button';
import { inventoryApi } from '../api/inventoryApi';
import { useMarkAlertsRead } from '../hooks/useInventory';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { StockAlertDto } from '../types/inventory';

const ALERT_TYPE_LABELS: Record<string, string> = {
  min_stock: 'Min. Stok',
  max_stock: 'Maks. Stok',
  expiry: 'Son Kullanma',
  zero_stock: 'Sıfır Stok',
};

const SEVERITY_LABELS: Record<string, string> = {
  warning: 'Uyarı',
  critical: 'Kritik',
};

const columns: ColDef<StockAlertDto>[] = [
  {
    field: 'alertType',
    headerName: 'Tip',
    width: 130,
    cellRenderer: 'statusBadge',
    checkboxSelection: true,
    headerCheckboxSelection: true,
    valueGetter: (params) => ALERT_TYPE_LABELS[params.data?.alertType ?? ''] ?? params.data?.alertType,
  },
  {
    field: 'severity',
    headerName: 'Önem',
    width: 100,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => SEVERITY_LABELS[params.data?.severity ?? ''] ?? params.data?.severity,
  },
  { field: 'productName', headerName: 'Ürün', flex: 1, minWidth: 200 },
  { field: 'sku', headerName: 'SKU', width: 120 },
  { field: 'locationName', headerName: 'Lokasyon', width: 160 },
  { field: 'message', headerName: 'Mesaj', flex: 1, minWidth: 200 },
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 160,
    valueFormatter: (params) => params.value ? formatDateTime(params.value) : '',
  },
  {
    field: 'isRead',
    headerName: 'Okundu',
    width: 100,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => params.data?.isRead ? 'Okundu' : 'Yeni',
  },
];

export default function StockAlertsPage() {
  const [selectedRows, setSelectedRows] = useState<StockAlertDto[]>([]);
  const markReadMutation = useMarkAlertsRead();

  const fetchData = useCallback(
    async (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) => {
      return inventoryApi.getAlerts({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
      });
    },
    []
  );

  const handleMarkRead = () => {
    const unreadIds = selectedRows.filter((r) => !r.isRead).map((r) => r.id);
    if (unreadIds.length === 0) return;
    markReadMutation.mutate(
      { alertIds: unreadIds },
      {
        onSuccess: () => setSelectedRows([]),
      }
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stok Uyarıları"
        description="Stok seviyesi ve son kullanma tarihi uyarıları"
      />

      <DataTable<StockAlertDto>
        tableId="stock-alerts"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Ürün ara..."
        exportFilename="stok-uyarilari"
        rowSelection="multiple"
        onSelectionChanged={setSelectedRows}
        bulkActions={(rows) => (
          <BulkActionBar
            selectedCount={rows.length}
            onClearSelection={() => setSelectedRows([])}
          >
            <Button size="sm" onClick={handleMarkRead} disabled={markReadMutation.isPending}>
              <CheckCheck className="mr-2 h-4 w-4" />
              Okundu İşaretle
            </Button>
          </BulkActionBar>
        )}
      />
    </div>
  );
}
