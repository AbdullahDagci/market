import type { ColDef } from 'ag-grid-community';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Skeleton } from '../../../components/ui/skeleton';
import { DataTable } from '../../../components/data-table/DataTable';
import { useOkcZReports } from '../hooks/useOkcDevices';
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';
import type { ZReportDto } from '../types/okcDevice';
import type { PagedResult } from '../../../lib/api/types';

const columns: ColDef<ZReportDto>[] = [
  {
    field: 'reportDate',
    headerName: 'Tarih',
    width: 140,
    valueFormatter: (params: { value: string }) => (params.value ? formatDate(params.value) : ''),
  },
  {
    field: 'reportNumber',
    headerName: 'Rapor No',
    width: 120,
  },
  {
    field: 'totalSales',
    headerName: 'Toplam Satış',
    flex: 1,
    type: 'rightAligned',
    valueFormatter: (params: { value: number }) => formatCurrency(params.value ?? 0),
  },
  {
    field: 'totalReturns',
    headerName: 'Toplam İade',
    flex: 1,
    type: 'rightAligned',
    valueFormatter: (params: { value: number }) => formatCurrency(params.value ?? 0),
  },
];

interface ZReportHistoryProps {
  deviceId: string;
}

export function ZReportHistory({ deviceId }: ZReportHistoryProps) {
  const { data: reports, isLoading } = useOkcZReports(deviceId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Z-Raporu Geçmişi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const items = reports ?? [];

  const fetchData = async (): Promise<PagedResult<ZReportDto>> => ({
    items,
    totalCount: items.length,
    pageNumber: 1,
    pageSize: items.length || 20,
    totalPages: 1,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Z-Raporu Geçmişi</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Henüz Z-raporu bulunmuyor
          </p>
        ) : (
          <DataTable<ZReportDto>
            tableId="z-reports"
            columns={columns}
            fetchData={fetchData}
            searchPlaceholder="Rapor ara..."
            exportFilename="z-raporlari"
          />
        )}
      </CardContent>
    </Card>
  );
}
