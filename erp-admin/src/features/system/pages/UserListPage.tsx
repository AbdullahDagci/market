import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { userApi } from '../api/systemApi';
import type { UserDto } from '../types/system';
import { formatDateTime } from '../../../lib/utils/formatters';

const columns: ColDef<UserDto>[] = [
  {
    field: 'fullName',
    headerName: 'Ad Soyad',
    flex: 1,
    minWidth: 180,
  },
  { field: 'email', headerName: 'E-posta', flex: 1, minWidth: 200 },
  {
    field: 'roles',
    headerName: 'Roller',
    flex: 1,
    minWidth: 160,
    valueGetter: (params) =>
      params.data?.roles?.map((r) => r.name).join(', ') ?? '',
  },
  {
    field: 'isActive',
    headerName: 'Durum',
    width: 100,
    cellRenderer: 'statusBadge',
    cellRendererParams: {
      statusMap: {
        Aktif: { label: 'Aktif', bg: 'bg-green-100', text: 'text-green-700' },
        Pasif: { label: 'Pasif', bg: 'bg-gray-100', text: 'text-gray-700' },
      },
    },
    valueGetter: (params) => (params.data?.isActive ? 'Aktif' : 'Pasif'),
  },
  {
    field: 'lastLoginAt',
    headerName: 'Son Giriş',
    width: 160,
    valueFormatter: (params) =>
      params.value ? formatDateTime(params.value) : '',
  },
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

export default function UserListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      userApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  const columnsWithActions: ColDef<UserDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: UserDto) => navigate(`/system/users/${data.id}`),
          onEdit: (data: UserDto) => navigate(`/system/users/${data.id}`),
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kullanıcılar"
        description="Sistem kullanıcılarını yönetin"
        actions={
          <Button onClick={() => navigate('/system/users/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Kullanıcı
          </Button>
        }
      />
      <DataTable<UserDto>
        tableId="system-users"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/system/users/${row.id}`)}
        searchPlaceholder="Kullanıcı ara (ad, e-posta)..."
        exportFilename="kullanicilar"
      />
    </div>
  );
}
