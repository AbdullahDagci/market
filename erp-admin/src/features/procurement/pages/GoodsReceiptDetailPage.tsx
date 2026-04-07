import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '../../../components/ui/badge';
import { Card, CardContent } from '../../../components/ui/card';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { useGoodsReceipt } from '../hooks/useProcurement';

export default function GoodsReceiptDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: receipt, isLoading } = useGoodsReceipt(id!);

  if (isLoading) return <PageSkeleton />;

  if (!receipt) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Mal kabul kaydı bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Mal Kabul ${receipt.number}`}
        description={`PO: ${receipt.purchaseOrderNumber}`}
        backTo="/purchasing/receiving"
        actions={
          <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
            {receipt.status === 'completed' ? 'Tamamlandı' : 'Kısmi'}
          </Badge>
        }
      />

      {/* Bilgi */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">GR No</p>
              <p className="font-medium">{receipt.number}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">PO No</p>
              <p
                className="font-medium cursor-pointer text-blue-600 hover:underline"
                onClick={() => navigate(`/purchasing/orders/${receipt.purchaseOrderId}`)}
              >
                {receipt.purchaseOrderNumber}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tarih</p>
              <p className="font-medium">{new Date(receipt.createdAt).toLocaleDateString('tr-TR')}</p>
            </div>
            {receipt.receivedBy && (
              <div>
                <p className="text-sm text-muted-foreground">Teslim Alan</p>
                <p className="font-medium">{receipt.receivedBy.fullName}</p>
              </div>
            )}
            {receipt.notes && (
              <div className="md:col-span-3">
                <p className="text-sm text-muted-foreground">Notlar</p>
                <p className="font-medium">{receipt.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Kalemler */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="mb-4 text-sm font-medium">Kalemler ({receipt.lines.length})</h3>
          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Ürün</th>
                  <th className="px-3 py-2 text-right font-medium">Teslim Alınan</th>
                  <th className="px-3 py-2 text-left font-medium">Lot No</th>
                  <th className="px-3 py-2 text-left font-medium">Son Kullanma Tarihi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {receipt.lines.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-medium">{item.productName ?? item.purchaseOrderLineId}</td>
                    <td className="px-3 py-2 text-right">{item.receivedQuantity}</td>
                    <td className="px-3 py-2">{item.lotNumber || '—'}</td>
                    <td className="px-3 py-2">
                      {item.expiryDate
                        ? new Date(item.expiryDate).toLocaleDateString('tr-TR')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
