import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { BarcodeScanner } from '../../../components/scanner/BarcodeScanner';
import { ManualEntry } from '../../../components/scanner/ManualEntry';
import { BigNumpad } from '../../../components/form/BigNumpad';
import { SuccessAnimation } from '../../../components/feedback/SuccessAnimation';
import { ErrorAlert } from '../../../components/feedback/ErrorAlert';
import { countingApi } from '../api/countingApi';
import type { CountItem } from '../types/counting';
import { useVibrate } from '../../../lib/hooks/useVibrate';
import { useBeep } from '../../../lib/hooks/useBeep';
import { cn } from '../../../lib/utils/cn';
import toast from 'react-hot-toast';

type Step = 'scan' | 'count';

export default function CountPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vibrateSuccess, vibrateError } = useVibrate();
  const { beepSuccess, beepError, beepScan } = useBeep();

  const [items, setItems] = useState<CountItem[]>([]);
  const [currentItem, setCurrentItem] = useState<CountItem | null>(null);
  const [step, setStep] = useState<Step>('scan');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    countingApi
      .getSessionItems(id)
      .then(setItems)
      .catch(() => toast.error('Sayım kalemleri yüklenemedi'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleScan = useCallback(
    (barcode: string) => {
      const item = items.find((i) => i.barcode === barcode);
      if (!item) {
        setError('Bu barkod sayım listesinde bulunamadı');
        vibrateError();
        beepError();
        return;
      }
      setError('');
      setCurrentItem(item);
      beepScan();
      vibrateSuccess();
      setStep('count');
    },
    [items, vibrateSuccess, vibrateError, beepScan, beepError]
  );

  const handleCountConfirm = async (qty: number) => {
    if (!id || !currentItem) return;
    try {
      await countingApi.countItem(id, {
        productId: currentItem.productId,
        barcode: currentItem.barcode,
        countedQty: qty,
      });
      const diff = qty - currentItem.systemQty;
      setItems((prev) =>
        prev.map((i) =>
          i.id === currentItem.id ? { ...i, countedQty: qty, difference: diff } : i
        )
      );
      vibrateSuccess();
      beepSuccess();
      setShowSuccess(true);
    } catch {
      toast.error('Kayıt başarısız');
    }
  };

  const resetScan = () => {
    setCurrentItem(null);
    setStep('scan');
    setError('');
    setShowSuccess(false);
  };

  const counted = items.filter((i) => i.countedQty !== null).length;
  const total = items.length;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-200 border-t-amber-700" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {showSuccess && <SuccessAnimation message="Sayıldı!" onComplete={resetScan} />}

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/counting')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 active:bg-slate-200"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">Sayım</h1>
          <p className="text-xs text-slate-500">
            {counted}/{total} kalem sayıldı
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-amber-500 transition-all"
          style={{ width: `${total > 0 ? (counted / total) * 100 : 0}%` }}
        />
      </div>

      {error && <ErrorAlert message={error} onClose={() => setError('')} />}

      {step === 'scan' && (
        <>
          <BarcodeScanner onScan={handleScan} />
          <ManualEntry onSubmit={handleScan} placeholder="Barkod numarasını girin..." />

          {/* Recently counted items */}
          {items.filter((i) => i.countedQty !== null).length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-500">Son Sayılanlar</h3>
              {items
                .filter((i) => i.countedQty !== null)
                .slice(-5)
                .reverse()
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-white p-3 border border-slate-200"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900 truncate">{item.productName}</p>
                      <p className="text-xs text-slate-500">{item.barcode}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm text-slate-500">
                        Sistem: {item.systemQty}
                      </span>
                      <span className="text-sm font-bold">
                        Sayılan: {item.countedQty}
                      </span>
                      {item.difference !== null && item.difference !== 0 && (
                        <span
                          className={cn(
                            'flex items-center gap-0.5 text-xs font-bold',
                            item.difference > 0 ? 'text-green-600' : 'text-red-600'
                          )}
                        >
                          {item.difference > 0 ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {item.difference > 0 ? '+' : ''}{item.difference}
                        </span>
                      )}
                      {item.difference === 0 && (
                        <Minus className="h-3 w-3 text-slate-400" />
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </>
      )}

      {step === 'count' && currentItem && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-4 border border-slate-200">
            <h3 className="font-semibold text-slate-900">{currentItem.productName}</h3>
            <p className="text-xs text-slate-500 mt-1">Barkod: {currentItem.barcode}</p>
            {currentItem.locationCode && (
              <p className="text-xs text-slate-500">Lokasyon: {currentItem.locationCode}</p>
            )}
            <div className="mt-3 rounded-lg bg-slate-50 p-3">
              <p className="text-sm text-slate-600">
                Sistem stoku: <strong className="text-lg text-slate-900">{currentItem.systemQty} {currentItem.unit}</strong>
              </p>
            </div>
          </div>
          <BigNumpad
            onConfirm={handleCountConfirm}
            unit={currentItem.unit}
            label="Sayılan Miktar"
          />
        </div>
      )}
    </div>
  );
}
