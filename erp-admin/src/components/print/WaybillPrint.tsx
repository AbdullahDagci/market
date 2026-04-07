import { forwardRef } from 'react';

interface WaybillPrintProps {
  waybillNumber: string;
  date: string;
  sender: { name: string; address: string; taxId?: string };
  receiver: { name: string; address: string; taxId?: string };
  vehicle?: { plate: string; driver: string };
  items: { rowNum: number; productCode: string; productName: string; quantity: number; unit: string }[];
}

const formatNumber = (val: number) =>
  new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(val);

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

export const WaybillPrint = forwardRef<HTMLDivElement, WaybillPrintProps>(
  ({ waybillNumber, date, sender, receiver, vehicle, items }, ref) => {
    return (
      <div ref={ref} className="print-content" style={{ padding: '20px', fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
        <style>{printStyles}</style>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{ width: '120px', height: '60px', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#999' }}>
            LOGO
          </div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 'bold' }}>İRSALİYE</h1>
          </div>
          <div style={{ textAlign: 'right', fontSize: '12px' }}>
            <div><strong>İrsaliye No:</strong> {waybillNumber}</div>
            <div><strong>Tarih:</strong> {date}</div>
          </div>
        </div>

        {/* Sender / Receiver */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '16px' }}>
          <div style={{ flex: 1, border: '1px solid #333', padding: '10px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '6px', borderBottom: '1px solid #333', paddingBottom: '4px' }}>Gönderen</div>
            <div><strong>Ad/Ünvan:</strong> {sender.name}</div>
            <div><strong>Adres:</strong> {sender.address}</div>
            {sender.taxId && <div><strong>Vergi No:</strong> {sender.taxId}</div>}
          </div>
          <div style={{ flex: 1, border: '1px solid #333', padding: '10px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '6px', borderBottom: '1px solid #333', paddingBottom: '4px' }}>Alıcı</div>
            <div><strong>Ad/Ünvan:</strong> {receiver.name}</div>
            <div><strong>Adres:</strong> {receiver.address}</div>
            {receiver.taxId && <div><strong>Vergi No:</strong> {receiver.taxId}</div>}
          </div>
        </div>

        {/* Vehicle Info */}
        {vehicle && (
          <div style={{ marginBottom: '16px', border: '1px solid #333', padding: '8px', display: 'flex', gap: '40px' }}>
            <div><strong>Araç Plakası:</strong> {vehicle.plate}</div>
            <div><strong>Şoför:</strong> {vehicle.driver}</div>
          </div>
        )}

        {/* Items Table */}
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...headerCellStyle, width: '40px' }}>Sıra</th>
              <th style={{ ...headerCellStyle, width: '100px' }}>Ürün Kodu</th>
              <th style={headerCellStyle}>Ürün Adı</th>
              <th style={{ ...headerCellStyle, width: '80px' }}>Miktar</th>
              <th style={{ ...headerCellStyle, width: '60px' }}>Birim</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.rowNum}>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{item.rowNum}</td>
                <td style={cellStyle}>{item.productCode}</td>
                <td style={cellStyle}>{item.productName}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatNumber(item.quantity)}</td>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{item.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer - Signatures */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '60px' }}>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #333', paddingTop: '8px', fontWeight: 'bold' }}>Teslim Eden</div>
            <div style={{ marginTop: '4px', fontSize: '11px' }}>Ad Soyad / İmza</div>
          </div>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #333', paddingTop: '8px', fontWeight: 'bold' }}>Teslim Alan</div>
            <div style={{ marginTop: '4px', fontSize: '11px' }}>Ad Soyad / İmza</div>
          </div>
        </div>
      </div>
    );
  }
);

WaybillPrint.displayName = 'WaybillPrint';
