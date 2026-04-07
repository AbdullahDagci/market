import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { Check, X } from 'lucide-react';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { transferSuggestionApi } from '../api/transferSuggestionApi';
import { formatDateTime, formatQuantity } from '../../../lib/utils/formatters';
import { useAcceptSuggestion, useRejectSuggestion } from '../hooks/useTransferSuggestions';
import type { SuggestionListDto } from '../types/transferSuggestion';

const STATUS_MAP: Record<string, { label: string; bg: string; text: string }> = {
  pending: { label: 'Beklemede', bg: 'bg-yellow-100', text: 'text-yellow-700' },
  accepted: { label: 'Kabul Edildi', bg: 'bg-green-100', text: 'text-green-700' },
  rejected: { label: 'Reddedildi', bg: 'bg-red-100', text: 'text-red-700' },
  expired: { label: 'Suresi Doldu', bg: 'bg-gray-100', text: 'text-gray-700' },
};

export default function TransferSuggestionListPage() {
  const navigate = useNavigate();
  const acceptMutation = useAcceptSuggestion();
  const rejectMutation = useRejectSuggestion();

  const [confirmAction, setConfirmAction] = useState<{ id: string; action: 'accept' | 'reject' } | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('pending');

  const columns: ColDef<SuggestionListDto>[] = [
    { field: 'sourceName', headerName: 'Kaynak', flex: 1, minWidth: 150 },
    { field: 'destinationName', headerName: 'Hedef', flex: 1, minWidth: 150 },
    { field: 'productName', headerName: 'Urun', flex: 1, minWidth: 180 },
    { field: 'sku', headerName: 'SKU', width: 120 },
    {
      field: 'suggestedQuantity',
      headerName: 'Onerilen Miktar',
      width: 140,
      type: 'numericColumn',
      valueFormatter: (params) => `${formatQuantity(params.value)} ${params.data?.unit ?? ''}`,
    },
    {
      field: 'sourceStock',
      headerName: 'Kaynak Stok',
      width: 120,
      type: 'numericColumn',
      valueFormatter: (params) => formatQuantity(params.value),
    },
    {
      field: 'destinationStock',
      headerName: 'Hedef Stok',
      width: 120,
      type: 'numericColumn',
      valueFormatter: (params) => formatQuantity(params.value),
    },
    {
      field: 'status',
      headerName: 'Durum',
      width: 130,
      cellRenderer: 'statusBadge',
      cellRendererParams: { statusMap: STATUS_MAP },
    },
    {
      field: 'createdAt',
      headerName: 'Tarih',
      width: 160,
      valueFormatter: (params) => formatDateTime(params.value),
    },
    {
      headerName: 'Islemler',
      width: 140,
      sortable: false,
      filter: false,
      cellRenderer: (params: ICellRendererParams<SuggestionListDto>) => {
        if (params.data?.status !== 'pending') return null;
        return (
          <div className="flex items-center gap-1 py-1">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-green-600 hover:text-green-700 hover:bg-green-50"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmAction({ id: params.data!.id, action: 'accept' });
              }}
            >
              <Check className="mr-1 h-3 w-3" />
              Kabul
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmAction({ id: params.data!.id, action: 'reject' });
              }}
            >
              <X className="mr-1 h-3 w-3" />
              Ret
            </Button>
          </div>
        );
      },
    },
  ];

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      transferSuggestionApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
        status: statusFilter || undefined,
      }),
    [statusFilter]
  );

  const handleConfirmAction = () => {
    if (!confirmAction) return;

    if (confirmAction.action === 'accept') {
      acceptMutation.mutate(confirmAction.id, {
        onSuccess: () => setConfirmAction(null),
      });
    } else {
      rejectMutation.mutate(confirmAction.id, {
        onSuccess: () => setConfirmAction(null),
      });
    }
  };

  const statusFilterOptions = [
    { value: '', label: 'Tumu' },
    { value: 'pending', label: 'Beklemede' },
    { value: 'accepted', label: 'Kabul Edildi' },
    { value: 'rejected', label: 'Reddedildi' },
    { value: 'expired', label: 'Suresi Doldu' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transfer Onerileri"
        description="Sistem tarafindan olusturulan stok transfer onerileri"
      />

      {/* Durum Filtresi */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">Durum:</span>
        {statusFilterOptions.map((opt) => (
          <Button
            key={opt.value}
            variant={statusFilter === opt.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter(opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      <DataTable<SuggestionListDto>
        tableId="transfer-suggestions"
        columns={columns}
        fetchData={fetchData}
        searchPlaceholder="Urun, kaynak veya hedef ara..."
        exportFilename="transfer-onerileri"
      />

      {/* Onay Dialog */}
      <ConfirmDialog
        open={!!confirmAction}
        onOpenChange={(open) => { if (!open) setConfirmAction(null); }}
        title={confirmAction?.action === 'accept' ? 'Oneriyi Kabul Et' : 'Oneriyi Reddet'}
        description={
          confirmAction?.action === 'accept'
            ? 'Bu transfer onerisini kabul etmek istediginize emin misiniz? Kabul edildiginde transfer emri olusturulacaktir.'
            : 'Bu transfer onerisini reddetmek istediginize emin misiniz?'
        }
        confirmLabel={confirmAction?.action === 'accept' ? 'Kabul Et' : 'Reddet'}
        variant={confirmAction?.action === 'reject' ? 'destructive' : undefined}
        onConfirm={handleConfirmAction}
        isLoading={acceptMutation.isPending || rejectMutation.isPending}
      />
    </div>
  );
}
