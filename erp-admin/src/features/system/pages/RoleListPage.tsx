import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { roleApi } from '../api/systemApi';
import type { RoleDto } from '../types/system';

const columns: ColDef<RoleDto>[] = [
  { field: 'name', headerName: 'Rol Adı', flex: 1, minWidth: 180 },
  { field: 'description', headerName: 'Açıklama', flex: 1, minWidth: 200 },
  {
    field: 'isSystem',
    headerName: 'Sistem Rolü',
    width: 130,
    cellRenderer: 'statusBadge',
    cellRendererParams: {
      statusMap: {
        Evet: { label: 'Evet', bg: 'bg-blue-100', text: 'text-blue-700' },
        Hayır: { label: 'Hayır', bg: 'bg-gray-100', text: 'text-gray-700' },
      },
    },
    valueGetter: (params) => (params.data?.isSystem ? 'Evet' : 'Hayır'),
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

export default function RoleListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      roleApi.getAll({
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        sortField: params.sortField,
        sortDirection: params.sortDirection,
        search: params.search,
      }),
    []
  );

  const columnsWithActions: ColDef<RoleDto>[] = columns.map((col) => {
    if (col.colId === 'actions') {
      return {
        ...col,
        cellRendererParams: {
          onView: (data: RoleDto) => navigate(`/system/roles/${data.id}`),
          onEdit: (data: RoleDto) => navigate(`/system/roles/${data.id}`),
        },
      };
    }
    return col;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roller"
        description="Kullanıcı rollerini yönetin"
        actions={
          <Button onClick={() => navigate('/system/roles/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Rol
          </Button>
        }
      />
      <DataTable<RoleDto>
        tableId="system-roles"
        columns={columnsWithActions}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/system/roles/${row.id}`)}
        searchPlaceholder="Rol ara..."
        exportFilename="roller"
      />
    </div>
  );
}
