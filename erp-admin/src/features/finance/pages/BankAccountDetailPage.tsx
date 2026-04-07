import { useState } from 'react';
import { useParams } from 'react-router-dom';
import type { ColDef } from 'ag-grid-community';
import { PageHeader } from '../../../components/common/PageHeader';
import { DataTable } from '../../../components/data-table';
import { Badge } from '../../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { DateRangePicker } from '../../../components/form';
import { useBankAccount } from '../hooks/useFinance';
import { bankAccountApi } from '../api/financeApi';
import { BankTransactionType, type BankStatementDto, type BankStatementFilter } from '../types/finance';
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';

const bankTxTypeLabels: Record<BankTransactionType, string> = {
  [BankTransactionType.Deposit]: 'Yatırma',
  [BankTransactionType.Withdrawal]: 'Çekme',
  [BankTransactionType.Transfer]: 'Havale',
  [BankTransactionType.Fee]: 'Masraf',
  [BankTransactionType.Interest]: 'Faiz',
};

const bankTxTypeBadgeVariant: Record<BankTransactionType, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  [BankTransactionType.Deposit]: 'default',
  [BankTransactionType.Withdrawal]: 'destructive',
  [BankTransactionType.Transfer]: 'secondary',
  [BankTransactionType.Fee]: 'outline',
  [BankTransactionType.Interest]: 'secondary',
};

const statementColumns: ColDef<BankStatementDto>[] = [
  {
    field: 'date',
    headerName: 'Tarih',
    flex: 1,
    minWidth: 120,
    valueFormatter: (params) => formatDate(params.value),
  },
  {
    field: 'transactionType',
    headerName: 'Tür',
    flex: 1,
    minWidth: 120,
    cellRenderer: (params: { value: BankTransactionType }) => (
      <Badge variant={bankTxTypeBadgeVariant[params.value] ?? 'default'}>
        {bankTxTypeLabels[params.value] ?? params.value}
      </Badge>
    ),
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
    field: 'description',
    headerName: 'Açıklama',
    flex: 2,
    minWidth: 200,
  },
  {
    field: 'documentReference',
    headerName: 'Belge Ref',
    flex: 1,
    minWidth: 140,
  },
  {
    field: 'runningBalance',
    headerName: 'Bakiye',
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

export default function BankAccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: account, isLoading } = useBankAccount(id!);
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

  const fetchStatements = (params: BankStatementFilter) =>
    bankAccountApi.getStatements(id!, {
      ...params,
      startDate: dateRange.from?.toISOString(),
      endDate: dateRange.to?.toISOString(),
    });

  if (isLoading) return null;

  const balanceColor = (account?.balance ?? 0) > 0 ? 'text-green-600' : (account?.balance ?? 0) < 0 ? 'text-red-600' : '';

  return (
    <div className="space-y-6">
      <PageHeader
        title={account?.name ?? 'Banka Hesabı Detayı'}
        backTo="/finance/bank-accounts"
      />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hesap Adı</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{account?.name}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Banka</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{account?.bankName}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hesap No</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{account?.accountNo}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">IBAN</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-semibold break-all">{account?.iban}</p>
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

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Hesap Ekstresi</h3>
          <DateRangePicker
            from={dateRange.from}
            to={dateRange.to}
            onChange={setDateRange}
            placeholder="Tarih aralığı seçin"
          />
        </div>

        <DataTable<BankStatementDto>
          tableId={`bank-statements-${id}`}
          columns={statementColumns}
          fetchData={fetchStatements}
          searchPlaceholder="Ekstre ara..."
          exportFilename={`banka-ekstre-${account?.name}`}
        />
      </div>
    </div>
  );
}
