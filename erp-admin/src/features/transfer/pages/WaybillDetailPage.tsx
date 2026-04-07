import { useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { formatDateTime, formatQuantity } from '../../../lib/utils/formatters';
import { useWaybill } from '../hooks/useTransfer';

export default function WaybillDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: waybill, isLoading } = useWaybill(id!);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-96 rounded-lg bg-muted" />
      </div>
    );
  }

  if (!waybill) {
    return <div className="text-center text-muted-foreground">İrsaliye bulunamadı</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`İrsaliye — ${waybill.number}`}
        description={`Transfer: ${waybill.transferOrderNumber}`}
        backTo="/transfer/waybills"
        actions={
          <Button onClick={() => handlePrint()}>
            <Printer className="mr-2 h-4 w-4" />
            Yazdır
          </Button>
        }
      />

      {/* Yazdırılabilir Alan */}
      <div ref={printRef} className="space-y-6 print:p-8">
        {/* Başlık (yazdırma için) */}
        <div className="hidden print:block print:text-center print:mb-6">
          <h1 className="text-2xl font-bold">İRSALİYE</h1>
          <p className="text-lg">{waybill.number}</p>
        </div>

        {/* Bilgi Kartı */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              İrsaliye Bilgileri
              <Badge className={waybill.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                {waybill.status === 'active' ? 'Aktif' : 'İptal'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Gönderen */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-muted-foreground uppercase">Gönderen</h4>
                <div className="text-sm">
                  <p className="font-medium">{waybill.sender.name}</p>
                  <p className="text-muted-foreground">{waybill.sender.address}</p>
                  {waybill.sender.taxNumber && (
                    <p className="text-muted-foreground">VKN: {waybill.sender.taxNumber}</p>
                  )}
                </div>
              </div>
              {/* Alıcı */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-muted-foreground uppercase">Alıcı</h4>
                <div className="text-sm">
                  <p className="font-medium">{waybill.receiver.name}</p>
                  <p className="text-muted-foreground">{waybill.receiver.address}</p>
                  {waybill.receiver.taxNumber && (
                    <p className="text-muted-foreground">VKN: {waybill.receiver.taxNumber}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 border-t pt-4 text-sm md:grid-cols-3">
              <div>
                <span className="font-medium text-muted-foreground">Araç Plakası:</span>{' '}
                {waybill.vehiclePlate}
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Şoför:</span>{' '}
                {waybill.driverName}
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Düzenleme Tarihi:</span>{' '}
                {formatDateTime(waybill.issueDate)}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Kalemler */}
        <Card>
          <CardHeader>
            <CardTitle>Kalemler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium">#</th>
                    <th className="px-4 py-3 text-left font-medium">Ürün</th>
                    <th className="px-4 py-3 text-left font-medium">SKU</th>
                    <th className="px-4 py-3 text-left font-medium">Birim</th>
                    <th className="px-4 py-3 text-right font-medium">Miktar</th>
                  </tr>
                </thead>
                <tbody>
                  {waybill.items.map((item, index) => (
                    <tr key={item.id} className="border-b last:border-b-0">
                      <td className="px-4 py-3 text-muted-foreground">{index + 1}</td>
                      <td className="px-4 py-3 font-medium">{item.productName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.sku}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                      <td className="px-4 py-3 text-right">{formatQuantity(item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* İmza Alanları (yazdırma için) */}
        <div className="hidden print:block print:mt-16">
          <div className="grid grid-cols-2 gap-8">
            <div className="text-center">
              <div className="border-t border-black pt-2">Teslim Eden</div>
            </div>
            <div className="text-center">
              <div className="border-t border-black pt-2">Teslim Alan</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
