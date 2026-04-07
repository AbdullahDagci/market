import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Search } from 'lucide-react';
import { TaskCard } from '../../../components/common/TaskCard';
import { PullToRefresh } from '../../../components/feedback/PullToRefresh';
import { countingApi } from '../api/countingApi';
import type { CountSession } from '../types/counting';
import toast from 'react-hot-toast';

export default function CountListPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<CountSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchSessions = async () => {
    try {
      const data = await countingApi.getActiveSessions();
      setSessions(data);
    } catch {
      toast.error('Sayım listesi yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    await fetchSessions();
  };

  const filtered = search
    ? sessions.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.warehouseName.toLowerCase().includes(search.toLowerCase())
      )
    : sessions;

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-6 w-6 text-amber-700" />
          <h1 className="text-lg font-bold text-slate-900">Sayım</h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-sm border border-slate-200">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Sayım adı veya depo ara..."
            className="flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-200 border-t-amber-700" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <ClipboardList className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">Aktif sayım bulunamadı</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((session) => (
              <TaskCard
                key={session.id}
                title={session.name}
                subtitle={session.warehouseName}
                badge={session.status === 'active' ? 'Aktif' : 'Tamamlandı'}
                badgeColor={session.status === 'active' ? 'orange' : 'green'}
                count={session.totalItems - session.countedItems}
                onClick={() => navigate(`/counting/${session.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
