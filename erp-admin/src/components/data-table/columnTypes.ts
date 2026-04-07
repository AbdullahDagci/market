import type { ColDef } from 'ag-grid-community';
import { formatCurrency, formatQuantity, formatDate, formatDateTime } from '../../lib/utils/formatters';

export const columnTypes: Record<string, ColDef> = {
  currency: {
    type: 'rightAligned',
    filter: 'agNumberColumnFilter',
    valueFormatter: (params) => (params.value != null ? formatCurrency(params.value) : ''),
  },
  quantity: {
    type: 'rightAligned',
    filter: 'agNumberColumnFilter',
    valueFormatter: (params) => (params.value != null ? formatQuantity(params.value) : ''),
  },
  date: {
    filter: 'agDateColumnFilter',
    valueFormatter: (params) => (params.value ? formatDate(params.value) : ''),
  },
  dateTime: {
    filter: 'agDateColumnFilter',
    valueFormatter: (params) => (params.value ? formatDateTime(params.value) : ''),
  },
  status: {
    filter: 'agTextColumnFilter',
    cellRenderer: 'statusBadge',
  },
  actions: {
    sortable: false,
    filter: false,
    resizable: false,
    pinned: 'right',
    suppressHeaderMenuButton: true,
    cellRenderer: 'actionsCellRenderer',
    width: 130,
    minWidth: 130,
  },
};
