import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { DataTable } from '../../../components/data-table/DataTable';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { productApi } from '../api/productApi';
import type { ProductDto } from '../types/product';

const TYPE_MAP: Record<string, { label: string; variant: string }> = {
  Standard: { label: 'Standart', variant: 'bg-blue-100 text-blue-700' },
  Weighted: { label: 'Tartılı', variant: 'bg-teal-100 text-teal-700' },
  Variant: { label: 'Varyantlı', variant: 'bg-purple-100 text-purple-700' },
  Bundle: { label: 'Paket', variant: 'bg-orange-100 text-orange-700' },
};

function TypeBadge(props: ICellRendererParams) {
  const info = TYPE_MAP[props.value] ?? { label: props.value, variant: 'bg-gray-100 text-gray-700' };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${info.variant}`}>{info.label}</span>;
}

function StatusBadge(props: ICellRendererParams) {
  const isActive = props.value;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
      {isActive ? 'Aktif' : 'Pasif'}
    </span>
  );
}

const columns: ColDef<ProductDto>[] = [
  { field: 'primaryBarcode', headerName: 'Barkod', width: 150, valueFormatter: (p) => p.value ?? '-' },
  { field: 'code', headerName: 'Kod', width: 120 },
  { field: 'name', headerName: 'Ürün Adı', flex: 1, minWidth: 220 },
  { field: 'categoryName', headerName: 'Kategori', width: 160, valueFormatter: (p) => p.value ?? '-' },
  { field: 'brandName', headerName: 'Marka', width: 140, valueFormatter: (p) => p.value ?? '-' },
  { field: 'productType', headerName: 'Tip', width: 120, cellRenderer: TypeBadge },
  { field: 'unitSymbol', headerName: 'Birim', width: 90 },
  { field: 'isActive', headerName: 'Durum', width: 100, cellRenderer: StatusBadge },
];

export default function ProductListPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(
    (params: { pageNumber: number; pageSize: number; sortField?: string; sortDirection?: string; search?: string }) =>
      productApi.getAll({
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
        title="Ürünler"
        description="Ürün listesi ve yönetimi"
        actions={
          <Button onClick={() => navigate('/catalog/products/new')}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Ürün
          </Button>
        }
      />
      <DataTable<ProductDto>
        tableId="products"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(row) => navigate(`/catalog/products/${row.id}`)}
        searchPlaceholder="Ürün ara (ad, kod, barkod)..."
        exportFilename="urunler"
      />
    </div>
  );
}
