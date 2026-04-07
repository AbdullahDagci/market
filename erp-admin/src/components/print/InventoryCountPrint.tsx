import { forwardRef } from 'react';

interface InventoryCountPrintProps {
  location: string;
  date: string;
  items: { productCode: string; productName: string; systemQuantity: number; unit: string }[];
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

export const InventoryCountPrint = forwardRef<HTMLDivElement, InventoryCountPrintProps>(
  ({ location, date, items }, ref) => {
    return (
      <div ref={ref} className="print-content" style={{ padding: '20px', fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
        <style>{printStyles}</style>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{ width: '120px', height: '60px', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#999' }}>
            LOGO
          </div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 'bold' }}>SAYIM LİSTESİ</h1>
          </div>
          <div style={{ textAlign: 'right', fontSize: '12px' }}>
            <div><strong>Tarih:</strong> {date}</div>
          </div>
        </div>

        {/* Location Info */}
        <div style={{ border: '1px solid #333', padding: '10px', marginBottom: '16px' }}>
          <div><strong>Lokasyon:</strong> {location}</div>
        </div>

        {/* Items Table */}
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={{ ...headerCellStyle, width: '40px' }}>Sıra</th>
              <th style={{ ...headerCellStyle, width: '100px' }}>Ürün Kodu</th>
              <th style={headerCellStyle}>Ürün Adı</th>
              <th style={{ ...headerCellStyle, width: '90px' }}>Sistem Miktar</th>
              <th style={{ ...headerCellStyle, width: '60px' }}>Birim</th>
              <th style={{ ...headerCellStyle, width: '110px' }}>Sayılan Miktar</th>
              <th style={{ ...headerCellStyle, width: '90px' }}>Fark</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index}>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{index + 1}</td>
                <td style={cellStyle}>{item.productCode}</td>
                <td style={cellStyle}>{item.productName}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatNumber(item.systemQuantity)}</td>
                <td style={{ ...cellStyle, textAlign: 'center' }}>{item.unit}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{/* Boş - elle doldurulacak */}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{/* Boş - elle doldurulacak */}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Signature */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '60px' }}>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #333', paddingTop: '8px', fontWeight: 'bold' }}>Sayımı Yapan</div>
            <div style={{ marginTop: '4px', fontSize: '11px' }}>Ad Soyad / İmza</div>
          </div>
        </div>
      </div>
    );
  }
);

InventoryCountPrint.displayName = 'InventoryCountPrint';
