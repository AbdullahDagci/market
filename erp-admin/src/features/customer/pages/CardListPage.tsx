import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, CreditCard } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { CardForm } from '../components/CardForm';
import { BulkCardCreate } from '../components/BulkCardCreate';
import { cardApi } from '../api/cardApi';
import { useCreateCard, useBulkCreateCards } from '../hooks/useCards';
import { formatCurrency } from '../../../lib/utils/formatters';
import { CardStatus, type CardDto } from '../types/card';

const STATUS_LABELS: Record<string, string> = {
  [CardStatus.Active]: 'Aktif',
  [CardStatus.Inactive]: 'Pasif',
  [CardStatus.Blocked]: 'Bloke',
  [CardStatus.Expired]: 'Süresi Dolmuş',
};

const columns: ColDef<CardDto>[] = [
  { field: 'cardNumber', headerName: 'Kart No', width: 160, cellClass: 'font-mono' },
  {
    field: 'categoryName',
    headerName: 'Kategori',
    width: 150,
    cellRenderer: (params: { data: CardDto | undefined }) => {
      if (!params.data) return null;
      return (
        <Badge
          style={{
            backgroundColor: params.data.categoryColor + '20',
            color: params.data.categoryColor,
            borderColor: params.data.categoryColor,
          }}
        >
          {params.data.categoryName}
        </Badge>
      );
    },
  },
  { field: 'customerName', headerName: 'Müşteri', flex: 1, minWidth: 180, valueFormatter: (params: { value: string | null }) => params.value ?? '-' },
  {
    field: 'balance',
    headerName: 'Bakiye',
    width: 130,
    type: 'rightAligned',
    valueFormatter: (params: { value: number }) => formatCurrency(params.value),
  },
  {
    field: 'status',
    headerName: 'Durum',
    width: 130,
    cellRenderer: 'statusBadge',
    cellRendererParams: {
      statusMap: {
        [CardStatus.Active]: { label: 'Aktif', bg: 'bg-green-100', text: 'text-green-700' },
        [CardStatus.Inactive]: { label: 'Pasif', bg: 'bg-gray-100', text: 'text-gray-700' },
        [CardStatus.Blocked]: { label: 'Bloke', bg: 'bg-red-100', text: 'text-red-700' },
        [CardStatus.Expired]: { label: 'Süresi Dolmuş', bg: 'bg-orange-100', text: 'text-orange-700' },
      },
    },
    valueFormatter: (params: { value: string }) => STATUS_LABELS[params.value] ?? params.value,
  },
];

export default function CardListPage() {
  const navigate = useNavigate();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);

  const createMutation = useCreateCard();
  const bulkCreateMutation = useBulkCreateCards();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      cardApi.getAll({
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
        title="Kartlar"
        description="Müşteri kartları listesi ve yönetimi"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setBulkDialogOpen(true)}>
              <CreditCard className="mr-2 h-4 w-4" />
              Toplu Oluştur
            </Button>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Yeni Kart
            </Button>
          </div>
        }
      />

      <DataTable<CardDto>
        tableId="cards"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/customers/cards/${row.id}`)}
        searchPlaceholder="Kart ara (numara, müşteri)..."
        exportFilename="kartlar"
      />

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Kart Oluştur</DialogTitle>
          </DialogHeader>
          <CardForm
            onSubmit={(data) =>
              createMutation.mutate(data, { onSuccess: () => setCreateDialogOpen(false) })
            }
            onCancel={() => setCreateDialogOpen(false)}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Toplu Kart Oluştur</DialogTitle>
          </DialogHeader>
          <BulkCardCreate
            onSubmit={(data) =>
              bulkCreateMutation.mutate(data, { onSuccess: () => setBulkDialogOpen(false) })
            }
            onCancel={() => setBulkDialogOpen(false)}
            isLoading={bulkCreateMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
