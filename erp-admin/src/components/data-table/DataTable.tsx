import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AgGridReact, type CustomCellRendererProps } from 'ag-grid-react';
import {
  AllCommunityModule,
  ModuleRegistry,
  type ColDef,
  type GridReadyEvent,
  type PaginationChangedEvent,
  type SortChangedEvent,
  type ColumnResizedEvent,
  type ColumnVisibleEvent,
  type SelectionChangedEvent,
  type GridApi,
} from 'ag-grid-community';
import { Search } from 'lucide-react';
import { Input } from '../ui/input';
import { AG_GRID_LOCALE_TR } from './AG_GRID_LOCALE_TR';
import { saveColumnState, loadColumnState } from './ColumnStateManager';
import { StatusBadge } from './StatusBadge';
import { ActionsCellRenderer } from './ActionsCellRenderer';
import { ExportButtons } from './ExportButtons';
import { BulkActionBar } from './BulkActionBar';
import type { PagedResult } from '../../lib/api/types';

ModuleRegistry.registerModules([AllCommunityModule]);

interface FetchParams {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  filters?: Record<string, unknown>;
  search?: string;
}

interface DataTableProps<T> {
  tableId: string;
  columns: ColDef<T>[];
  fetchData: (params: FetchParams) => Promise<PagedResult<T>>;
  pageSize?: number;
  onRowClick?: (data: T) => void;
  onSelectionChanged?: (selectedRows: T[]) => void;
  rowSelection?: 'single' | 'multiple';
  searchPlaceholder?: string;
  exportFilename?: string;
  headerActions?: ReactNode;
  bulkActions?: (selectedRows: T[]) => ReactNode;
}

const defaultColDef: ColDef = {
  resizable: true,
  sortable: true,
  filter: true,
  floatingFilter: true,
  minWidth: 80,
};

const components: Record<string, (props: CustomCellRendererProps) => ReactNode> = {
  statusBadge: StatusBadge,
  actionsCellRenderer: ActionsCellRenderer,
};

export function DataTable<T>({
  tableId,
  columns,
  fetchData,
  pageSize = 20,
  onRowClick,
  onSelectionChanged,
  rowSelection,
  searchPlaceholder = 'Ara...',
  exportFilename,
  headerActions,
  bulkActions,
}: DataTableProps<T>) {
  const gridRef = useRef<AgGridReact<T>>(null);
  const [rowData, setRowData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedRows, setSelectedRows] = useState<T[]>([]);
  const [sortField, setSortField] = useState<string | undefined>();
  const [sortDirection, setSortDirection] = useState<string | undefined>();

  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);

  const loadData = useCallback(
    async (page: number, sort?: string, dir?: string, searchTerm?: string) => {
      setLoading(true);
      try {
        const result = await fetchData({
          pageNumber: page,
          pageSize,
          sortField: sort,
          sortDirection: dir,
          search: searchTerm,
        });
        setRowData(result.items);
        setTotalRows(result.totalCount);
      } finally {
        setLoading(false);
      }
    },
    [fetchData, pageSize]
  );

  useEffect(() => {
    loadData(currentPage, sortField, sortDirection, search);
  }, [currentPage, sortField, sortDirection, loadData, search]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setSearch(val);
      setCurrentPage(1);
    }, 400);
  };

  const onGridReady = (event: GridReadyEvent) => {
    const saved = loadColumnState(tableId);
    if (saved) {
      event.api.applyColumnState({ state: saved as Parameters<GridApi['applyColumnState']>[0]['state'], applyOrder: true });
    }
  };

  const persistColumnState = useCallback(() => {
    const api = gridRef.current?.api;
    if (api) {
      saveColumnState(tableId, api.getColumnState());
    }
  }, [tableId]);

  const handleSortChanged = (_event: SortChangedEvent) => {
    const api = gridRef.current?.api;
    if (!api) return;
    const sortModel = api.getColumnState().filter((c) => c.sort);
    if (sortModel.length > 0) {
      setSortField(sortModel[0].colId);
      setSortDirection(sortModel[0].sort ?? undefined);
    } else {
      setSortField(undefined);
      setSortDirection(undefined);
    }
    setCurrentPage(1);
    persistColumnState();
  };

  const handleColumnResized = (event: ColumnResizedEvent) => {
    if (event.finished) persistColumnState();
  };

  const handleColumnVisible = (_event: ColumnVisibleEvent) => {
    persistColumnState();
  };

  const handleSelectionChanged = (_event: SelectionChangedEvent) => {
    const api = gridRef.current?.api;
    if (!api) return;
    const rows = api.getSelectedRows() as T[];
    setSelectedRows(rows);
    onSelectionChanged?.(rows);
  };

  const handleRowClicked = (event: any) => {
    // Actions kolonuna tıklandıysa satır tıklamasını tetikleme
    const colId = event.column?.getColId?.() ?? '';
    if (colId === 'actions') return;

    // Buton veya buton içindeki elemente tıklandıysa tetikleme
    const target = event.event?.target as HTMLElement | null;
    if (target?.closest('button') || target?.closest('[data-no-row-click]')) return;

    if (event.data && onRowClick) {
      onRowClick(event.data);
    }
  };

  const clearSelection = () => {
    gridRef.current?.api?.deselectAll();
    setSelectedRows([]);
  };

  const totalPages = Math.ceil(totalRows / pageSize);

  return (
    <div className="flex flex-col gap-3">
      {/* Üst Çubuk */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            onChange={handleSearchChange}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <ExportButtons
            gridRef={gridRef}
            filename={exportFilename ?? tableId}
          />
          {headerActions}
        </div>
      </div>

      {/* Toplu İşlem Çubuğu */}
      {bulkActions && selectedRows.length > 0 && (
        <BulkActionBar selectedCount={selectedRows.length} onClearSelection={clearSelection}>
          {bulkActions(selectedRows)}
        </BulkActionBar>
      )}

      {/* AG Grid */}
      <div className="ag-theme-quartz w-full" style={{ height: 'calc(100vh - 280px)', minHeight: 400 }}>
        <AgGridReact<T>
          ref={gridRef}
          rowData={rowData}
          columnDefs={columns}
          defaultColDef={defaultColDef}
          components={components}
          localeText={AG_GRID_LOCALE_TR}
          loading={loading}
          rowSelection={rowSelection ? { mode: rowSelection === 'multiple' ? 'multiRow' : 'singleRow', checkboxes: !!rowSelection } : undefined}
          onGridReady={onGridReady}
          onSortChanged={handleSortChanged}
          onColumnResized={handleColumnResized}
          onColumnVisible={handleColumnVisible}
          onSelectionChanged={handleSelectionChanged}
          onRowClicked={handleRowClicked}
          overlayNoRowsTemplate="Görüntülenecek kayıt bulunamadı"
          suppressCellFocus
          animateRows={false}
        />
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Toplam {totalRows} kayıt
        </span>
        <div className="flex items-center gap-2">
          <button
            className="rounded px-2 py-1 hover:bg-muted disabled:opacity-50"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Önceki
          </button>
          <span>
            Sayfa {currentPage} / {totalPages || 1}
          </span>
          <button
            className="rounded px-2 py-1 hover:bg-muted disabled:opacity-50"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Sonraki
          </button>
        </div>
      </div>
    </div>
  );
}
