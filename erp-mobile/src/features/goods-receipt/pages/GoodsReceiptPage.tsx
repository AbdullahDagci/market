import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { BarcodeScanner } from '../../../components/scanner/BarcodeScanner';
import { ManualEntry } from '../../../components/scanner/ManualEntry';
import { ProductInfoCard } from '../../../components/common/ProductInfoCard';
import { BigNumpad } from '../../../components/form/BigNumpad';
import { DateInput } from '../../../components/form/DateInput';
import { SuccessAnimation } from '../../../components/feedback/SuccessAnimation';
import { ErrorAlert } from '../../../components/feedback/ErrorAlert';
import { goodsReceiptApi } from '../api/goodsReceiptApi';
import type { POLineItem } from '../types/goodsReceipt';
import { useVibrate } from '../../../lib/hooks/useVibrate';
import { useBeep } from '../../../lib/hooks/useBeep';
import toast from 'react-hot-toast';

type Step = 'scan' | 'quantity' | 'lot' | 'expiry' | 'confirm';

export default function GoodsReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vibrateSuccess, vibrateError } = useVibrate();
  const { beepSuccess, beepError, beepScan } = useBeep();

  const [lines, setLines] = useState<POLineItem[]>([]);
  const [currentLine, setCurrentLine] = useState<POLineItem | null>(null);
  const [step, setStep] = useState<Step>('scan');
  const [quantity, setQuantity] = useState(0);
  const [lotNumber, setLotNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    goodsReceiptApi
      .getOrderLines(id)
      .then(setLines)
      .catch(() => toast.error('Kalemler yüklenemedi'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleScan = useCallback(
    (barcode: string) => {
      const line = lines.find((l) => l.barcode === barcode);
      if (!line) {
        setError('Bu barkod siparişte bulunamadı');
        vibrateError();
        beepError();
        return;
      }
      if (line.receivedQty >= line.orderedQty) {
        setError('Bu kalem zaten tamamlandı');
        vibrateError();
        beepError();
        return;
      }
      setError('');
      setCurrentLine(line);
      beepScan();
      vibrateSuccess();
      setStep('quantity');
    },
    [lines, vibrateSuccess, vibrateError, beepScan, beepError]
  );

  const handleQuantityConfirm = (qty: number) => {
    setQuantity(qty);
    if (currentLine?.requiresLot) {
      setStep('lot');
    } else if (currentLine?.requiresExpiry) {
      setStep('expiry');
    } else {
      handleSave(qty, '', '');
    }
  };

  const handleLotConfirm = () => {
    if (!lotNumber.trim()) {
      toast.error('Lot numarası gereklidir');
      return;
    }
    if (currentLine?.requiresExpiry) {
      setStep('expiry');
    } else {
      handleSave(quantity, lotNumber, '');
    }
  };

  const handleExpiryConfirm = () => {
    if (!expiryDate) {
      toast.error('Son kullanma tarihi gereklidir');
      return;
    }
    handleSave(quantity, lotNumber, expiryDate);
  };

  const handleSave = async (qty: number, lot: string, expiry: string) => {
    if (!id || !currentLine) return;
    try {
      await goodsReceiptApi.receiveItem(id, {
        poLineId: currentLine.id,
        quantity: qty,
        lotNumber: lot || undefined,
        expiryDate: expiry || undefined,
      });

      setLines((prev) =>
        prev.map((l) =>
          l.id === currentLine.id ? { ...l, receivedQty: l.receivedQty + qty } : l
        )
      );

      vibrateSuccess();
      beepSuccess();
      setShowSuccess(true);
    } catch {
      toast.error('Kayıt başarısız. Çevrimdışı kuyruğa eklendi.');
    }
  };

  const resetScan = () => {
    setCurrentLine(null);
    setStep('scan');
    setQuantity(0);
    setLotNumber('');
    setExpiryDate('');
    setError('');
    setShowSuccess(false);
  };

  const remaining = lines.filter((l) => l.receivedQty < l.orderedQty);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-700" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {showSuccess && (
        <SuccessAnimation message="Kaydedildi!" onComplete={resetScan} />
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/goods-receipt')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 active:bg-slate-200"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">Mal Kabul</h1>
          <p className="text-xs text-slate-500">
            {remaining.length} kalem kaldı
          </p>
        </div>
      </div>

      {error && <ErrorAlert message={error} onClose={() => setError('')} />}

      {step === 'scan' && (
        <>
          <BarcodeScanner onScan={handleScan} />
          <ManualEntry onSubmit={handleScan} placeholder="Barkod numarasını girin..." />

          {remaining.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-500">Bekleyen Kalemler</h3>
              {remaining.map((line) => (
                <ProductInfoCard
                  key={line.id}
                  name={line.productName}
                  barcode={line.barcode}
                  sku={line.sku}
                  unit={line.unit}
                  expectedQty={line.orderedQty}
                  receivedQty={line.receivedQty}
                />
              ))}
            </div>
          )}
        </>
      )}

      {step === 'quantity' && currentLine && (
        <div className="space-y-4">
          <ProductInfoCard
            name={currentLine.productName}
            barcode={currentLine.barcode}
            unit={currentLine.unit}
            expectedQty={currentLine.orderedQty}
            receivedQty={currentLine.receivedQty}
          />
          <BigNumpad
            onConfirm={handleQuantityConfirm}
            maxValue={currentLine.orderedQty - currentLine.receivedQty}
            unit={currentLine.unit}
            label="Teslim Alınan Miktar"
          />
        </div>
      )}

      {step === 'lot' && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Lot Numarası</label>
            <input
              type="text"
              value={lotNumber}
              onChange={(e) => setLotNumber(e.target.value)}
              placeholder="Lot numarasını girin..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base"
              autoFocus
            />
          </div>
          <button
            onClick={handleLotConfirm}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-4 text-base font-bold text-white active:bg-blue-800"
          >
            <Check className="h-5 w-5" />
            Devam Et
          </button>
        </div>
      )}

      {step === 'expiry' && (
        <div className="space-y-4">
          <DateInput
            label="Son Kullanma Tarihi (SKT)"
            value={expiryDate}
            onChange={setExpiryDate}
            min={new Date().toISOString().split('T')[0]}
          />
          <button
            onClick={handleExpiryConfirm}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-4 text-base font-bold text-white active:bg-green-700"
          >
            <Check className="h-5 w-5" />
            Kaydet
          </button>
        </div>
      )}

      {remaining.length === 0 && step === 'scan' && (
        <div className="py-8 text-center">
          <Check className="mx-auto h-12 w-12 text-green-500" />
          <p className="mt-3 font-semibold text-green-700">Tüm kalemler teslim alındı!</p>
          <button
            onClick={() => navigate('/goods-receipt')}
            className="mt-4 rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white active:bg-blue-800"
          >
            Listeye Dön
          </button>
        </div>
      )}
    </div>
  );
}
