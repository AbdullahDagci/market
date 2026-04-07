import { useState, useCallback } from 'react';
import type { ColDef } from 'ag-grid-community';
import { Play } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { Button } from '../../../components/ui/button';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { backgroundJobApi } from '../api/systemApi';
import { useTriggerBackgroundJob } from '../hooks/useSystem';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { BackgroundJobDto } from '../types/system';

const STATUS_LABELS: Record<string, string> = {
  idle: 'Bekliyor',
  running: 'Çalışıyor',
  failed: 'Hatalı',
  disabled: 'Devre Dışı',
};

const columns: ColDef<BackgroundJobDto>[] = [
  { field: 'name', headerName: 'İş Adı', flex: 1 },
  { field: 'cronExpression', headerName: 'Cron', width: 120 },
  {
    field: 'status',
    headerName: 'Durum',
    width: 120,
    cellRenderer: 'statusBadge',
    valueGetter: (params) => STATUS_LABELS[params.data?.status ?? ''] ?? params.data?.status,
  },
  {
    field: 'lastRunAt',
    headerName: 'Son Çalışma',
    width: 170,
    valueFormatter: (params) => (params.value ? formatDateTime(params.value) : ''),
  },
  {
    field: 'nextRunAt',
    headerName: 'Sonraki Çalışma',
    width: 170,
    valueFormatter: (params) => (params.value ? formatDateTime(params.value) : ''),
  },
  {
    field: 'lastError',
    headerName: 'Hata',
    flex: 1,
    cellClass: 'text-red-500',
  },
  {
    colId: 'actions',
    headerName: 'İşlemler',
    width: 100,
    sortable: false,
    filter: false,
    floatingFilter: false,
    cellRenderer: 'actionsCellRenderer',
  },
];

export default function BackgroundJobsPage() {
  const [triggerTarget, setTriggerTarget] = useState<BackgroundJobDto | null>(null);
  const [tableKey, setTableKey] = useState(0);
  const triggerMutation = useTriggerBackgroundJob();

  const fetchData = useCallback(
    async (params: {
      pageNumber: number;
      pageSize: number;
      sortField?: string;
      sortDirection?: string;
      search?: string;
    }) => {
      return backgroundJobApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      });
    },
    [],
  );

  const columnsWithActions: ColDef<BackgroundJobDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          actions: (data: BackgroundJobDto) => [
            {
              label: 'Tetikle',
              icon: Play,
              onClick: () => setTriggerTarget(data),
            },
          ],
        },
      };
    }
    return col;
  });

  const handleTrigger = () => {
    if (!triggerTarget) return;
    triggerMutation.mutate(triggerTarget.id, {
      onSuccess: () => {
        setTriggerTarget(null);
        setTableKey((k) => k + 1);
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Arka Plan İşler"
        description="Zamanlanmış görevleri yönetin"
      />

      <DataTable<BackgroundJobDto>
        key={tableKey}
        tableId="background-jobs"
        columns={columnsWithActions}
        fetchData={fetchData}
        searchPlaceholder="İş ara..."
        exportFilename="arka-plan-isler"
      />

      <ConfirmDialog
        open={!!triggerTarget}
        onOpenChange={(open) => !open && setTriggerTarget(null)}
        title="İşi Tetikle"
        description="Bu arka plan işini şimdi çalıştırmak istediğinizden emin misiniz?"
        confirmLabel="Tetikle"
        onConfirm={handleTrigger}
        isLoading={triggerMutation.isPending}
      />
    </div>
  );
}
