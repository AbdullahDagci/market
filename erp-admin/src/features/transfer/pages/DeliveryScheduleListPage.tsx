import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { ScheduleCalendarView } from '../components/ScheduleCalendarView';
import { deliveryScheduleApi } from '../api/deliveryScheduleApi';
import { formatDateTime } from '../../../lib/utils/formatters';
import { DAY_OF_WEEK_LABELS } from '../types/deliverySchedule';
import type { DayOfWeek, ScheduleListDto } from '../types/deliverySchedule';
import { useSchedules } from '../hooks/useDeliverySchedules';

const ACTIVE_MAP: Record<string, { label: string; bg: string; text: string }> = {
  true: { label: 'Aktif', bg: 'bg-green-100', text: 'text-green-700' },
  false: { label: 'Pasif', bg: 'bg-gray-100', text: 'text-gray-700' },
};

const columns: ColDef<ScheduleListDto>[] = [
  { field: 'storeName', headerName: 'Magaza', flex: 1, minWidth: 180 },
  { field: 'warehouseName', headerName: 'Depo', width: 160 },
  {
    field: 'dayOfWeek',
    headerName: 'Gun',
    width: 120,
    valueFormatter: (params) => DAY_OF_WEEK_LABELS[params.value as DayOfWeek] ?? '',
  },
  { field: 'cutoffTime', headerName: 'Son Siparis', width: 120 },
  { field: 'deliveryTime', headerName: 'Teslimat Saati', width: 130 },
  {
    field: 'isActive',
    headerName: 'Durum',
    width: 100,
    cellRenderer: 'statusBadge',
    cellRendererParams: { statusMap: ACTIVE_MAP },
    valueGetter: (params) => String(params.data?.isActive ?? false),
  },
  {
    field: 'exceptionCount',
    headerName: 'Istisnalar',
    width: 110,
    type: 'numericColumn',
  },
  {
    field: 'createdAt',
    headerName: 'Olusturulma',
    width: 160,
    valueFormatter: (params) => formatDateTime(params.value),
  },
];

export default function DeliveryScheduleListPage() {
  const navigate = useNavigate();

  // Takvim gorunumu icin tum takvimleri yukle
  const { data: calendarData } = useSchedules({
    pageNumber: 1,
    pageSize: 200,
  });

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      deliveryScheduleApi.getAll({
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
        title="Teslimat Takvimleri"
        description="Magazalara teslimat gun ve saatleri"
        actions={
          <Button onClick={() => navigate('/transfer/delivery-schedules/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Takvim
          </Button>
        }
      />

      {/* Takvim Gorunumu */}
      {calendarData && calendarData.items.length > 0 && (
        <ScheduleCalendarView
          schedules={calendarData.items}
          onCellClick={(scheduleId) => navigate(`/transfer/delivery-schedules/${scheduleId}`)}
        />
      )}

      {/* Liste Gorunumu */}
      <DataTable<ScheduleListDto>
        tableId="delivery-schedules"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/transfer/delivery-schedules/${row.id}`)}
        searchPlaceholder="Magaza veya depo ara..."
        exportFilename="teslimat-takvimleri"
      />
    </div>
  );
}
