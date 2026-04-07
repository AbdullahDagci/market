import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ColDef, ICellRendererParams } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table/DataTable';
import { supplierPerformanceApi } from '../api/supplierPerformanceApi';
import type { SupplierRankingDto } from '../types/supplierPerformance';

function ScoreBarRenderer(params: ICellRendererParams<SupplierRankingDto>) {
  const value = params.value as number;
  if (value == null) return null;

  let barColor = 'bg-red-500';
  let textColor = 'text-red-700 dark:text-red-400';
  if (value > 80) {
    barColor = 'bg-green-500';
    textColor = 'text-green-700 dark:text-green-400';
  } else if (value >= 40) {
    barColor = 'bg-yellow-500';
    textColor = 'text-yellow-700 dark:text-yellow-400';
  }

  return (
    <div className="flex items-center gap-2 py-1">
      <div className="h-2 w-16 rounded-full bg-muted">
        <div
          className={`h-2 rounded-full ${barColor}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
      <span className={`text-sm font-medium ${textColor}`}>
        {value.toFixed(1)}
      </span>
    </div>
  );
}

const columns: ColDef<SupplierRankingDto>[] = [
  {
    field: 'rank',
    headerName: 'Sıra',
    width: 80,
    sort: 'asc',
  },
  {
    field: 'supplierCode',
    headerName: 'Kod',
    width: 120,
  },
  {
    field: 'supplierName',
    headerName: 'Tedarikçi Adı',
    flex: 1,
    minWidth: 200,
  },
  {
    field: 'overallScore',
    headerName: 'Genel Puan',
    width: 180,
    cellRenderer: ScoreBarRenderer,
    sort: 'desc',
  },
  {
    field: 'deliveryOnTimeRate',
    headerName: 'Teslimat Oranı',
    width: 140,
    valueFormatter: (params) =>
      params.value != null ? `%${params.value.toFixed(1)}` : '-',
  },
  {
    field: 'qualityScore',
    headerName: 'Kalite Puanı',
    width: 130,
    valueFormatter: (params) =>
      params.value != null ? `${params.value.toFixed(1)}/5` : '-',
  },
  {
    field: 'latestPeriod',
    headerName: 'Son Dönem',
    width: 120,
  },
];

export default function SupplierRankingPage() {
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    const data = await supplierPerformanceApi.getRanking();
    return {
      items: data,
      totalCount: data.length,
      pageNumber: 1,
      pageSize: data.length || 20,
      totalPages: 1,
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tedarikçi Performans Sıralaması"
        description="Tedarikçilerin genel performans puanlarına göre sıralaması"
        backTo="/suppliers"
      />

      <DataTable<SupplierRankingDto>
        tableId="supplier-ranking"
        columns={columns}
        fetchData={fetchData}
        onRowClick={(data) => navigate(`/suppliers/${data.supplierId}`)}
        searchPlaceholder="Tedarikçi ara..."
        exportFilename="tedarikci-performans-siralama"
      />
    </div>
  );
}
