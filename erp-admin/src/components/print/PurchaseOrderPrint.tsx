import { forwardRef } from 'react';

interface PurchaseOrderPrintProps {
  poNumber: string;
  date: string;
  supplier: { name: string; address: string; taxId?: string; phone?: string };
  deliveryDate: string;
  items: { productCode: string; productName: string; quantity: number; unit: string; unitPrice: number; total: number }[];
  subtotal: number;
  vatTotal: number;
  grandTotal: number;
  notes?: string;
}

const formatNumber = (val: number) =>
  new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);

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

export const PurchaseOrderPrint = forwardRef<HTMLDivElement, PurchaseOrderPrintProps>(
  ({ poNumber, date, supplier, deliveryDate, items, subtotal, vatTotal, grandTotal, notes }, ref) => {
    return (
      <div ref={ref} className="print-content" style={{ padding: '20px', fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
        <style>{printStyles}</style>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{ width: '120px', height: '60px', border: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#999' }}>
            LOGO
          </div>
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 'bold' }}>SATIN ALMA SİPARİŞİ</h1>
          </div>
          <div style={{ textAlign: 'right', fontSize: '12px' }}>
            <div><strong>Sipariş No:</strong> {poNumber}</div>
            <div><strong>Tarih:</strong> {date}</div>
            <div><strong>Teslim Tarihi:</strong> {deliveryDate}</div>
          </div>
        </div>

        {/* Supplier Info */}
        <div style={{ border: '1px solid #333', padding: '10px', marginBottom: '16px' }}>
          <div style={{ fontWeight: 'bold', marginBottom: '6px', borderBottom: '1px solid #333', paddingBottom: '4px' }}>Tedarikçi Bilgileri</div>
          <div><strong>Ad/Ünvan:</strong> {supplier.name}</div>
          <div><strong>Adres:</strong> {supplier.address}</div>
          {supplier.taxId && <div><strong>Vergi No:</strong> {supplier.taxId}</div>}
          {supplier.phone && <div><strong>Telefon:</strong> {supplier.phone}</div>}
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
              <th style={{ ...headerCellStyle, width: '100px' }}>Birim Fiyat</th>
              <th style={{ ...headerCellStyle, width: '100px' }}>Toplam</th>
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
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatCurrency(item.unitPrice)}</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: '12px', width: '260px' }}>
            <tbody>
              <tr>
                <td style={{ ...cellStyle, fontWeight: 'bold' }}>Ara Toplam</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatCurrency(subtotal)}</td>
              </tr>
              <tr>
                <td style={{ ...cellStyle, fontWeight: 'bold' }}>KDV Toplam</td>
                <td style={{ ...cellStyle, textAlign: 'right' }}>{formatCurrency(vatTotal)}</td>
              </tr>
              <tr>
                <td style={{ ...cellStyle, fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>Genel Toplam</td>
                <td style={{ ...cellStyle, textAlign: 'right', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>{formatCurrency(grandTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Notes */}
        {notes && (
          <div style={{ marginTop: '16px', border: '1px solid #333', padding: '10px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Notlar</div>
            <div>{notes}</div>
          </div>
        )}

        {/* Approval Signature */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '60px' }}>
          <div style={{ textAlign: 'center', width: '200px' }}>
            <div style={{ borderTop: '1px solid #333', paddingTop: '8px', fontWeight: 'bold' }}>Onaylayan</div>
            <div style={{ marginTop: '4px', fontSize: '11px' }}>Ad Soyad / İmza</div>
          </div>
        </div>
      </div>
    );
  }
);

PurchaseOrderPrint.displayName = 'PurchaseOrderPrint';
