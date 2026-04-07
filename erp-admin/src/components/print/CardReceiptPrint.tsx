import { forwardRef } from 'react';

interface CardReceiptPrintProps {
  cardNumber: string;
  customerName: string;
  transactionType: 'load' | 'usage';
  amount: number;
  newBalance: number;
  date: string;
}

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(val);

const printStyles = `
  @media print {
    .no-print { display: none !important; }
    body { margin: 0; padding: 0; }
    @page { size: 80mm auto; margin: 4mm; }
  }
`;

export const CardReceiptPrint = forwardRef<HTMLDivElement, CardReceiptPrintProps>(
  ({ cardNumber, customerName, transactionType, amount, newBalance, date }, ref) => {
    const transactionLabel = transactionType === 'load' ? 'Yükleme' : 'Kullanım';

    return (
      <div
        ref={ref}
        className="print-content"
        style={{
          maxWidth: '80mm',
          margin: '0 auto',
          padding: '8px',
          fontFamily: 'monospace, Courier, sans-serif',
          fontSize: '12px',
          textAlign: 'center',
        }}
      >
        <style>{printStyles}</style>

        {/* Logo */}
        <div style={{ width: '60px', height: '30px', border: '1px solid #ccc', margin: '0 auto 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#999' }}>
          LOGO
        </div>

        {/* Separator */}
        <div style={{ borderBottom: '1px dashed #333', marginBottom: '8px' }} />

        {/* Transaction Type */}
        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>
          {transactionLabel}
        </div>

        {/* Separator */}
        <div style={{ borderBottom: '1px dashed #333', marginBottom: '8px' }} />

        {/* Details */}
        <div style={{ textAlign: 'left', marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Tarih:</span>
            <span>{date}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Kart No:</span>
            <span>{cardNumber}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Müşteri:</span>
            <span>{customerName}</span>
          </div>
        </div>

        {/* Separator */}
        <div style={{ borderBottom: '1px dashed #333', marginBottom: '8px' }} />

        {/* Amount */}
        <div style={{ textAlign: 'left', marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>İşlem Tutarı:</span>
            <span style={{ fontWeight: 'bold' }}>{formatCurrency(amount)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Yeni Bakiye:</span>
            <span style={{ fontWeight: 'bold' }}>{formatCurrency(newBalance)}</span>
          </div>
        </div>

        {/* Separator */}
        <div style={{ borderBottom: '1px dashed #333', marginBottom: '8px' }} />

        {/* Footer */}
        <div style={{ fontSize: '10px', color: '#666', marginTop: '8px' }}>
          Teşekkür ederiz
        </div>
      </div>
    );
  }
);

CardReceiptPrint.displayName = 'CardReceiptPrint';
