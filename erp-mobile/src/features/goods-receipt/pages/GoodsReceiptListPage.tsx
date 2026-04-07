import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PackageCheck, Search } from 'lucide-react';
import { TaskCard } from '../../../components/common/TaskCard';
import { PullToRefresh } from '../../../components/feedback/PullToRefresh';
import { goodsReceiptApi } from '../api/goodsReceiptApi';
import type { PurchaseOrderSummary } from '../types/goodsReceipt';
import toast from 'react-hot-toast';

export default function GoodsReceiptListPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<PurchaseOrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    try {
      const data = await goodsReceiptApi.getPendingOrders();
      setOrders(data);
    } catch {
      toast.error('Siparişler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchOrders();
  };

  const filtered = search
    ? orders.filter(
        (o) =>
          o.poNumber.toLowerCase().includes(search.toLowerCase()) ||
          o.supplierName.toLowerCase().includes(search.toLowerCase())
      )
    : orders;

  const statusLabel = (s: string) => {
    if (s === 'partial') return 'Kısmi';
    if (s === 'completed') return 'Tamamlandı';
    return 'Bekliyor';
  };

  const statusColor = (s: string): 'orange' | 'green' | 'blue' => {
    if (s === 'partial') return 'orange';
    if (s === 'completed') return 'green';
    return 'blue';
  };

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <PackageCheck className="h-6 w-6 text-blue-700" />
          <h1 className="text-lg font-bold text-slate-900">Mal Kabul</h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm border border-slate-200">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="PO numarası veya tedarikçi ara..."
            className="flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-700" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <PackageCheck className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">Bekleyen sipariş bulunamadı</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((order) => (
              <TaskCard
                key={order.id}
                title={order.poNumber}
                subtitle={order.supplierName}
                badge={statusLabel(order.status)}
                badgeColor={statusColor(order.status)}
                count={order.totalItems - order.receivedItems}
                onClick={() => navigate(`/goods-receipt/${order.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
