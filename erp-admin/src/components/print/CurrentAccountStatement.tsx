import { forwardRef } from 'react';

interface CurrentAccountStatementProps {
  account: { name: string; code: string; taxId?: string };
  period: { start: string; end: string };
  openingBalance: number;
  movements: { date: string; description: string; debit: number; credit: number; balance: number }[];
  closingBalance: number;
}

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(val);

const printStyles = `
  @media print {
    .no-print { display: none !important; }
    body { margin: 0; padding: 0; }
  }
`;

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '11px',
};

const cellStyle: React.CSSProperties = {
  border: '1px solid #333',
  padding: '4px 8px',
};

const headerCellStyle: React.CSSProperties = {
  ...cellStyle,
  backgroundColor: '#f0f0f0',
  fontWeight: 'bold',
  textAlign: 'center',
};

export const CurrentAccountStatement = forwardRef<HTMLDivElement, CurrentAccountStatementProps>(
  ({ account, period, openingBalance, movements, closingBalance }, ref) => {
    return (
      <div ref={ref} className="print-content" style={{ padding: '20px', fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
        <style>{printStyles}</style>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{ width: '120px', height: '60px', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#999' }}>
            LOGO
          </div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 'bold' }}>CARİ HESAP EKSTRESİ</h1>
          </div>
          <div style={{ textAlign: 'right', fontSize: '12px' }}>
            <div><strong>Dönem:</strong> {period.start} - {period.end}</div>
          </div>
        </div>

        {/* Account Info */}
        <div style={{ border: '1px solid #333', padding: '10px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            <div><strong>Hesap Adı:</strong> {account.name}</div>
            <div><strong>Hesap Kodu:</strong> {account.code}</div>
            {account.taxId && <div><strong>Vergi No:</strong> {account.taxId}</div>}
          </div>
        </div>

        {/* Opening Balance */}
        <div style={{ marginBottom: '8px', fontWeight: 'bold', fontSize: '12px' }}>
          Açılış Bakiyesi: {formatCurrency(openingBalance)}
        </div>

        {/* Movements Table */}
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...headerCellStyle, width: '80px' }}>Tarih</th>
              <th style={headerCellStyle}>Açıklama</th>
              <th style={{ ...headerCellStyle, width: '110px' }}>Borç</th>
              <th style={{ ...headerCellStyle, width: '110px' }}>Alacak</th>
              <th style={{ ...headerCellStyle, width: '110px' }}>Bakiye</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((mov, index) => (
              <tr key={index}>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{mov.date}</td>
                <td style={cellStyle}>{mov.description}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{mov.debit > 0 ? formatCurrency(mov.debit) : '-'}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{mov.credit > 0 ? formatCurrency(mov.credit) : '-'}</td>
                <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold' }}>{formatCurrency(mov.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Closing Balance */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: '12px', width: '260px' }}>
            <tbody>
              <tr>
                <td style={{ ...cellStyle, fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>Kapanış Bakiyesi</td>
                <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>{formatCurrency(closingBalance)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }
);

CurrentAccountStatement.displayName = 'CurrentAccountStatement';
