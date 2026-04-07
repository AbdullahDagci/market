import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Check } from 'lucide-react';
import { BarcodeScanner } from '../../../components/scanner/BarcodeScanner';
import { ManualEntry } from '../../../components/scanner/ManualEntry';
import { ProductInfoCard } from '../../../components/common/ProductInfoCard';
import { LocationBadge } from '../../../components/common/LocationBadge';
import { BigNumpad } from '../../../components/form/BigNumpad';
import { SuccessAnimation } from '../../../components/feedback/SuccessAnimation';
import { ErrorAlert } from '../../../components/feedback/ErrorAlert';
import { transferApi } from '../api/transferApi';
import type { PickingLineItem } from '../types/transfer';
import { useVibrate } from '../../../lib/hooks/useVibrate';
import { useBeep } from '../../../lib/hooks/useBeep';
import toast from 'react-hot-toast';

type Step = 'navigate' | 'scan' | 'quantity';

export default function PickingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vibrateSuccess, vibrateError } = useVibrate();
  const { beepSuccess, beepError, beepScan } = useBeep();

  const [lines, setLines] = useState<PickingLineItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [step, setStep] = useState<Step>('navigate');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    transferApi
      .getPickingLines(id)
      .then((data) => {
        const sorted = data.sort((a, b) => a.locationOrder - b.locationOrder);
        setLines(sorted);
      })
      .catch(() => toast.error('Toplama listesi yüklenemedi'))
      .finally(() => setLoading(false));
  }, [id]);

  const remaining = lines.filter((l) => l.pickedQty < l.requestedQty);
  const currentLine = remaining[currentIndex] || null;

  const handleNavigateConfirm = () => {
    setStep('scan');
  };

  const handleScan = useCallback(
    (barcode: string) => {
      if (!currentLine) return;
      if (barcode !== currentLine.barcode) {
        setError('Yanlış ürün! Beklenen: ' + currentLine.productName);
        vibrateError();
        beepError();
        return;
      }
      setError('');
      beepScan();
      vibrateSuccess();
      setStep('quantity');
    },
    [currentLine, vibrateSuccess, vibrateError, beepScan, beepError]
  );

  const handleQuantityConfirm = async (qty: number) => {
    if (!id || !currentLine) return;
    try {
      await transferApi.pickItem(id, { lineId: currentLine.id, quantity: qty });
      setLines((prev) =>
        prev.map((l) =>
          l.id === currentLine.id ? { ...l, pickedQty: l.pickedQty + qty } : l
        )
      );
      vibrateSuccess();
      beepSuccess();
      setShowSuccess(true);
    } catch {
      toast.error('Kayıt başarısız');
    }
  };

  const resetStep = () => {
    setShowSuccess(false);
    setError('');
    setStep('navigate');
    if (currentLine && currentLine.pickedQty + 1 >= currentLine.requestedQty) {
      setCurrentIndex((i) => Math.min(i + 1, remaining.length - 1));
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {showSuccess && <SuccessAnimation message="Toplandı!" onComplete={resetStep} />}

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/picking')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 active:bg-slate-200"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">Toplama</h1>
          <p className="text-xs text-slate-500">{remaining.length} kalem kaldı</p>
        </div>
      </div>

      {error && <ErrorAlert message={error} onClose={() => setError('')} />}

      {!currentLine ? (
        <div className="py-8 text-center">
          <Check className="mx-auto h-12 w-12 text-green-500" />
          <p className="mt-3 font-semibold text-green-700">Tüm kalemler toplandı!</p>
          <button
            onClick={() => navigate('/picking')}
            className="mt-4 rounded-xl bg-purple-700 px-6 py-3 font-semibold text-white active:bg-purple-800"
          >
            Listeye Dön
          </button>
        </div>
      ) : (
        <>
          {step === 'navigate' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-purple-50 border border-purple-200 p-4 text-center">
                <MapPin className="mx-auto h-8 w-8 text-purple-600" />
                <p className="mt-2 text-sm text-purple-700">Şu lokasyona gidin:</p>
                <p className="mt-1 text-2xl font-bold text-purple-900">{currentLine.locationCode}</p>
              </div>
              <ProductInfoCard
                name={currentLine.productName}
                barcode={currentLine.barcode}
                unit={currentLine.unit}
                expectedQty={currentLine.requestedQty}
                receivedQty={currentLine.pickedQty}
              />
              <button
                onClick={handleNavigateConfirm}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 py-4 text-base font-bold text-white active:bg-purple-800"
              >
                Lokasyondayım, Taramaya Başla
              </button>
            </div>
          )}

          {step === 'scan' && (
            <>
              <div className="flex items-center gap-2">
                <LocationBadge location={currentLine.locationCode} active />
                <span className="text-sm text-slate-600">{currentLine.productName}</span>
              </div>
              <BarcodeScanner onScan={handleScan} />
              <ManualEntry onSubmit={handleScan} placeholder="Barkod numarasını girin..." />
            </>
          )}

          {step === 'quantity' && (
            <div className="space-y-4">
              <ProductInfoCard
                name={currentLine.productName}
                barcode={currentLine.barcode}
                unit={currentLine.unit}
                expectedQty={currentLine.requestedQty}
                receivedQty={currentLine.pickedQty}
              />
              <BigNumpad
                onConfirm={handleQuantityConfirm}
                maxValue={currentLine.requestedQty - currentLine.pickedQty}
                unit={currentLine.unit}
                label="Toplanan Miktar"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
