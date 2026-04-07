import { forwardRef } from 'react';

interface WasteRecordPrintProps {
  recordNumber: string;
  date: string;
  location: string;
  reason: string;
  items: { productCode: string; productName: string; quantity: number; unit: string; unitCost: number; totalCost: number }[];
  totalCost: number;
}

const formatNumber = (val: number) =>
  new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(val);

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
  fontSize: '12px',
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

export const WasteRecordPrint = forwardRef<HTMLDivElement, WasteRecordPrintProps>(
  ({ recordNumber, date, location, reason, items, totalCost }, ref) => {
    return (
      <div ref={ref} className="print-content" style={{ padding: '20px', fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
        <style>{printStyles}</style>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{ width: '120px', height: '60px', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#999' }}>
            LOGO
          </div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 'bold' }}>FİRE TUTANAĞI</h1>
          </div>
          <div style={{ textAlign: 'right', fontSize: '12px' }}>
            <div><strong>Tutanak No:</strong> {recordNumber}</div>
            <div><strong>Tarih:</strong> {date}</div>
          </div>
        </div>

        {/* Info */}
        <div style={{ border: '1px solid #333', padding: '10px', marginBottom: '16px' }}>
          <div style={{ marginBottom: '4px' }}><strong>Lokasyon:</strong> {location}</div>
          <div><strong>Fire Nedeni:</strong> {reason}</div>
        </div>

        {/* Items Table */}
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...headerCellStyle, width: '40px' }}>Sıra</th>
              <th style={{ ...headerCellStyle, width: '100px' }}>Ürün Kodu</th>
              <th style={headerCellStyle}>Ürün Adı</th>
              <th style={{ ...headerCellStyle, width: '70px' }}>Miktar</th>
              <th style={{ ...headerCellStyle, width: '60px' }}>Birim</th>
              <th style={{ ...headerCellStyle, width: '100px' }}>Birim Maliyet</th>
              <th style={{ ...headerCellStyle, width: '100px' }}>Toplam Maliyet</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index}>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{index + 1}</td>
                <td style={cellStyle}>{item.productCode}</td>
                <td style={cellStyle}>{item.productName}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatNumber(item.quantity)}</td>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{item.unit}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatCurrency(item.unitCost)}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatCurrency(item.totalCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Total */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: '12px', width: '260px' }}>
            <tbody>
              <tr>
                <td style={{ ...cellStyle, fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>Toplam Maliyet</td>
                <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>{formatCurrency(totalCost)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Approval Signatures */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '60px' }}>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #333', paddingTop: '8px', fontWeight: 'bold' }}>Hazırlayan</div>
            <div style={{ marginTop: '4px', fontSize: '11px' }}>Ad Soyad / İmza</div>
          </div>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #333', paddingTop: '8px', fontWeight: 'bold' }}>Onaylayan</div>
            <div style={{ marginTop: '4px', fontSize: '11px' }}>Ad Soyad / İmza</div>
          </div>
        </div>
      </div>
    );
  }
);

WasteRecordPrint.displayName = 'WasteRecordPrint';
