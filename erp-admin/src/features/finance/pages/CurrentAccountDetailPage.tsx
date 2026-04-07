import { useState } from 'react';
import { useParams } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { Plus } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { DateRangePicker } from '../../../components/form';
import { useCurrentAccount } from '../hooks/useFinance';
import { currentAccountApi } from '../api/financeApi';
import { CurrentAccountType, TransactionType, type CurrentAccountStatementDto, type StatementFilter } from '../types/finance';
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';
import ManualTransactionForm from './ManualTransactionForm';

const statementColumns: ColDef<CurrentAccountStatementDto>[] = [
  {
    field: 'transactionDate',
    headerName: 'Tarih',
    flex: 1,
    minWidth: 120,
    valueFormatter: (params) => formatDate(params.value),
  },
  {
    field: 'transactionType',
    headerName: 'İşlem Türü',
    flex: 1,
    minWidth: 120,
    cellRenderer: (params: { value: TransactionType }) => {
      const isDebit = params.value === TransactionType.Debit;
      return (
        <Badge variant={isDebit ? 'destructive' : 'default'}>
          {isDebit ? 'Borç' : 'Alacak'}
        </Badge>
      );
    },
  },
  {
    field: 'amount',
    headerName: 'Tutar',
    flex: 1,
    minWidth: 130,
    type: 'rightAligned',
    valueFormatter: (params) => formatCurrency(params.value),
  },
  {
    field: 'documentType',
    headerName: 'Belge Tipi',
    flex: 1,
    minWidth: 120,
  },
  {
    field: 'description',
    headerName: 'Açıklama',
    flex: 2,
    minWidth: 200,
  },
  {
    field: 'runningBalance',
    headerName: 'Çalışan Bakiye',
    flex: 1,
    minWidth: 150,
    type: 'rightAligned',
    cellRenderer: (params: { value: number }) => {
      const value = params.value ?? 0;
      const color = value > 0 ? 'text-green-600' : value < 0 ? 'text-red-600' : '';
      return <span className={color}>{formatCurrency(value)}</span>;
    },
  },
];

export default function CurrentAccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: account, isLoading } = useCurrentAccount(id!);
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [showManualForm, setShowManualForm] = useState(false);

  const fetchStatements = (params: StatementFilter) =>
    currentAccountApi.getStatements(id!, {
      ...params,
      startDate: dateRange.from?.toISOString(),
      endDate: dateRange.to?.toISOString(),
    });

  if (isLoading) return null;

  const isSupplier = account?.accountType === CurrentAccountType.Supplier;
  const balanceColor = (account?.balance ?? 0) > 0 ? 'text-green-600' : (account?.balance ?? 0) < 0 ? 'text-red-600' : '';

  return (
    <div className="space-y-6">
      <PageHeader
        title={account?.name ?? 'Cari Hesap Detayı'}
        backTo="/finance/accounts"
        actions={
          <Badge variant={isSupplier ? 'secondary' : 'default'}>
            {isSupplier ? 'Tedarikçi' : 'Müşteri'}
          </Badge>
        }
      />

      {/* Info Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Kod</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{account?.code}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">İsim</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{account?.name}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tip</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={isSupplier ? 'secondary' : 'default'}>
              {isSupplier ? 'Tedarikçi' : 'Müşteri'}
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bakiye</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-lg font-semibold ${balanceColor}`}>
              {formatCurrency(account?.balance ?? 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Statement Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Hesap Ekstresi</h3>
          <div className="flex items-center gap-3">
            <DateRangePicker
              from={dateRange.from}
              to={dateRange.to}
              onChange={setDateRange}
              placeholder="Tarih aralığı seçin"
            />
            <Button onClick={() => setShowManualForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Manuel İşlem Ekle
            </Button>
          </div>
        </div>

        <DataTable<CurrentAccountStatementDto>
          tableId={`current-account-statements-${id}`}
          columns={statementColumns}
          fetchData={fetchStatements}
          searchPlaceholder="Ekstre ara..."
          exportFilename={`cari-ekstre-${account?.code}`}
        />
      </div>

      <ManualTransactionForm
        open={showManualForm}
        onClose={() => setShowManualForm(false)}
        currentAccountId={id!}
      />
    </div>
  );
}
