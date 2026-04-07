import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Ban, Trash2 } from 'lucide-react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { couponApi } from '../api/couponApi';
import { useDeactivateCoupon, useDeleteCoupon } from '../hooks/useCoupons';
import { formatDate } from '../../../lib/utils/formatters';
import type { CouponListDto, CouponType, UsageType } from '../types/coupon';

const TYPE_MAP: Record<CouponType, { label: string; className: string }> = {
  PercentageDiscount: { label: '%', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
  FixedAmountDiscount: { label: 'TL', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
  FreeProduct: { label: 'Hediye', className: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' },
};

const USAGE_TYPE_MAP: Record<UsageType, string> = {
  SingleUse: 'Tek Kullanım',
  MultiUse: 'Çoklu',
  PerCustomer: 'Müşteri Başına',
};

function CouponTypeBadge(props: ICellRendererParams) {
  const info = TYPE_MAP[props.value as CouponType];
  if (!info) return <span>{props.value}</span>;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${info.className}`}>
      {info.label}
    </span>
  );
}

function StatusBadge(props: ICellRendererParams) {
  return (
    <Badge variant={props.value ? 'default' : 'secondary'}>
      {props.value ? 'Aktif' : 'Pasif'}
    </Badge>
  );
}

function UsageBadge(props: ICellRendererParams) {
  const label = USAGE_TYPE_MAP[props.value as UsageType] ?? props.value;
  return <Badge variant="outline">{label}</Badge>;
}

export default function CouponListPage() {
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);
  const [deactivateId, setDeactivateId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const deactivateMutation = useDeactivateCoupon();
  const deleteMutation = useDeleteCoupon();

  function UsageRenderer(props: ICellRendererParams) {
    const row = props.data as CouponListDto;
    const max = row.maxUsageCount;
    const current = row.currentUsageCount;
    return (
      <span className="text-sm">
        {current}{max != null ? ` / ${max}` : ''}
      </span>
    );
  }

  function DateRangeRenderer(props: ICellRendererParams) {
    const row = props.data as CouponListDto;
    return (
      <span className="text-xs text-muted-foreground">
        {formatDate(row.startDate)} - {formatDate(row.endDate)}
      </span>
    );
  }

  function ActionsRenderer(props: ICellRendererParams) {
    const row = props.data as CouponListDto;
    return (
      <div className="flex items-center gap-1" data-no-row-click>
        {row.isActive && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeactivateId(row.id)}
            title="Devre Dışı Bırak"
          >
            <Ban className="h-4 w-4 text-orange-500" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setDeleteId(row.id)}
          title="Sil"
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    );
  }

  const columns: ColDef<CouponListDto>[] = [
    { field: 'code', headerName: 'Kod', width: 130 },
    { field: 'name', headerName: 'Kupon Adı', flex: 1, minWidth: 200 },
    { field: 'couponType', headerName: 'Tip', width: 110, cellRenderer: CouponTypeBadge },
    {
      field: 'discountValue',
      headerName: 'İndirim',
      width: 120,
      type: 'rightAligned',
      valueFormatter: (p) => {
        const row = p.data as CouponListDto | undefined;
        if (!row) return '-';
        if (row.couponType === 'PercentageDiscount') return `%${p.value}`;
        if (row.couponType === 'FixedAmountDiscount') return `${p.value} TL`;
        return '-';
      },
    },
    { field: 'usageType', headerName: 'Kullanım Tipi', width: 140, cellRenderer: UsageBadge },
    {
      headerName: 'Kullanım',
      width: 110,
      cellRenderer: UsageRenderer,
      type: 'rightAligned',
    },
    {
      headerName: 'Tarih Aralığı',
      width: 200,
      cellRenderer: DateRangeRenderer,
    },
    { field: 'isActive', headerName: 'Durum', width: 100, cellRenderer: StatusBadge },
    {
      colId: 'actions',
      headerName: '',
      width: 100,
      cellRenderer: ActionsRenderer,
      sortable: false,
      filter: false,
      resizable: false,
    },
  ];

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      couponApi.getAll({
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
        title="Kuponlar"
        description="Kupon kampanya yönetimi"
        actions={
          <Button onClick={() => navigate('/sales/coupons/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Kupon
          </Button>
        }
      />
      <DataTable<CouponListDto>
        tableId="coupons"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/sales/coupons/${row.id}`)}
        searchPlaceholder="Kupon kodu veya adı ara..."
        exportFilename="kuponlar"
      />

      {/* Deactivate Confirm */}
      <ConfirmDialog
        open={!!deactivateId}
        onOpenChange={() => setDeactivateId(null)}
        title="Kuponu Devre Dışı Bırak"
        description="Bu kuponu devre dışı bırakmak istediğinize emin misiniz? Kupon artık kullanılamayacaktır."
        variant="destructive"
        confirmLabel="Devre Dışı Bırak"
        onConfirm={() => {
          if (deactivateId) {
            deactivateMutation.mutate(deactivateId, {
              onSuccess: () => {
                setDeactivateId(null);
                setRefreshKey((k) => k + 1);
              },
            });
          }
        }}
        isLoading={deactivateMutation.isPending}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Kuponu Sil"
        description="Bu kuponu silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        variant="destructive"
        confirmLabel="Sil"
        onConfirm={() => {
          if (deleteId) {
            deleteMutation.mutate(deleteId, {
              onSuccess: () => {
                setDeleteId(null);
                setRefreshKey((k) => k + 1);
              },
            });
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
