import { useState, useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { Badge } from '../../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { DiffViewer } from '../../../components/common/DiffViewer';
import { auditLogApi } from '../api/systemApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { AuditLogDto } from '../types/system';

const ACTION_LABELS: Record<string, string> = {
  Create: 'Oluşturma',
  Update: 'Güncelleme',
  Delete: 'Silme',
};

const columns: ColDef<AuditLogDto>[] = [
  {
    field: 'createdAt',
    headerName: 'Tarih',
    width: 170,
    valueFormatter: (params) => (params.value ? formatDateTime(params.value) : ''),
  },
  { field: 'entityType', headerName: 'Varlık', width: 140 },
  {
    field: 'action',
    headerName: 'Aksiyon',
    width: 120,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => ACTION_LABELS[params.data?.action ?? ''] ?? params.data?.action,
  },
  { field: 'userName', headerName: 'Kullanıcı', flex: 1 },
  { field: 'ipAddress', headerName: 'IP Adresi', width: 140 },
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

export default function AuditLogPage() {
  const [selectedLog, setSelectedLog] = useState<AuditLogDto | null>(null);

  const fetchData = useCallback(
    async (params: {
      pageNumber: number;
      pageSize: number;
      sortField?: string;
      sortDirection?: string;
      search?: string;
    }) => {
      return auditLogApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    [],
  );

  const columnsWithActions: ColDef<AuditLogDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: AuditLogDto) => setSelectedLog(data),
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Denetim Günlüğü"
        description="Sistemdeki tüm değişiklikleri takip edin"
      />

      <DataTable<AuditLogDto>
        tableId="audit-logs"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(data) => setSelectedLog(data)}
        searchPlaceholder="Denetim kaydı ara..."
        exportFilename="denetim-gunlugu"
      />

      <Dialog open={selectedLog !== null} onOpenChange={(open) => !open && setSelectedLog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Değişiklik Detayı</DialogTitle>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-muted-foreground">Varlık Tipi: </span>
                  <span>{selectedLog.entityType}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Varlık ID: </span>
                  <span>{selectedLog.entityId}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Aksiyon: </span>
                  <Badge variant="outline">
                    {ACTION_LABELS[selectedLog.action] ?? selectedLog.action}
                  </Badge>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Kullanıcı: </span>
                  <span>{selectedLog.userName}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">Tarih: </span>
                  <span>{formatDateTime(selectedLog.createdAt)}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">IP Adresi: </span>
                  <span>{selectedLog.ipAddress}</span>
                </div>
              </div>

              <DiffViewer
                oldValue={selectedLog.oldValues ?? {}}
                newValue={selectedLog.newValues ?? {}}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
