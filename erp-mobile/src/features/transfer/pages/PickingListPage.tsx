import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Search } from 'lucide-react';
import { TaskCard } from '../../../components/common/TaskCard';
import { PullToRefresh } from '../../../components/feedback/PullToRefresh';
import { transferApi } from '../api/transferApi';
import type { TransferOrderSummary } from '../types/transfer';
import toast from 'react-hot-toast';

export default function PickingListPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<TransferOrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchOrders = async () => {
    try {
      const data = await transferApi.getPickingList();
      setOrders(data);
    } catch {
      toast.error('Transfer listesi yüklenemedi');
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
          o.toNumber.toLowerCase().includes(search.toLowerCase()) ||
          o.toWarehouse.toLowerCase().includes(search.toLowerCase())
      )
    : orders;

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ArrowLeftRight className="h-6 w-6 text-purple-700" />
            <h1 className="text-lg font-bold text-slate-900">Transfer Toplama</h1>
          </div>
          <button
            onClick={() => navigate('/receiving')}
            className="rounded-lg bg-purple-100 px-3 py-1.5 text-xs font-semibold text-purple-700 active:bg-purple-200"
          >
            Teslim Al
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm border border-slate-200">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Transfer numarası veya depo ara..."
            className="flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <ArrowLeftRight className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">Bekleyen transfer bulunamadı</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((order) => (
              <TaskCard
                key={order.id}
                title={order.toNumber}
                subtitle={`${order.fromWarehouse} → ${order.toWarehouse}`}
                badge={order.status === 'picking' ? 'Toplama' : 'Bekliyor'}
                badgeColor={order.status === 'picking' ? 'orange' : 'blue'}
                count={order.totalItems - order.pickedItems}
                onClick={() => navigate(`/picking/${order.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
