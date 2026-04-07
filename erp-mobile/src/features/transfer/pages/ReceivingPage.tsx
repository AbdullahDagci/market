import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, AlertTriangle } from 'lucide-react';
import { BarcodeScanner } from '../../../components/scanner/BarcodeScanner';
import { ManualEntry } from '../../../components/scanner/ManualEntry';
import { ProductInfoCard } from '../../../components/common/ProductInfoCard';
import { BigNumpad } from '../../../components/form/BigNumpad';
import { PhotoCapture } from '../../../components/form/PhotoCapture';
import { SuccessAnimation } from '../../../components/feedback/SuccessAnimation';
import { ErrorAlert } from '../../../components/feedback/ErrorAlert';
import { transferApi } from '../api/transferApi';
import type { ReceivingLineItem } from '../types/transfer';
import { useVibrate } from '../../../lib/hooks/useVibrate';
import { useBeep } from '../../../lib/hooks/useBeep';
import toast from 'react-hot-toast';

type Step = 'scan' | 'quantity' | 'damage';

export default function ReceivingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { vibrateSuccess, vibrateError } = useVibrate();
  const { beepSuccess, beepError, beepScan } = useBeep();

  const [lines, setLines] = useState<ReceivingLineItem[]>([]);
  const [currentLine, setCurrentLine] = useState<ReceivingLineItem | null>(null);
  const [step, setStep] = useState<Step>('scan');
  const [quantity, setQuantity] = useState(0);
  const [hasDamage, setHasDamage] = useState(false);
  const [damagePhoto, setDamagePhoto] = useState('');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    transferApi
      .getReceivingLines(id)
      .then(setLines)
      .catch(() => toast.error('Kalemler yüklenemedi'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleScan = useCallback(
    (barcode: string) => {
      const line = lines.find((l) => l.barcode === barcode);
      if (!line) {
        setError('Bu barkod transferde bulunamadı');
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
    if (currentLine && qty < currentLine.sentQty) {
      setStep('damage');
    } else {
      handleSave(qty, false, '');
    }
  };

  const handleDamageConfirm = () => {
    handleSave(quantity, hasDamage, damagePhoto);
  };

  const handleSave = async (qty: number, damage: boolean, photo: string) => {
    if (!id || !currentLine) return;
    try {
      await transferApi.receiveTransferItem(id, {
        lineId: currentLine.id,
        quantity: qty,
        hasDamage: damage,
        damagePhoto: photo || undefined,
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
      toast.error('Kayıt başarısız');
    }
  };

  const resetScan = () => {
    setCurrentLine(null);
    setStep('scan');
    setQuantity(0);
    setHasDamage(false);
    setDamagePhoto('');
    setError('');
    setShowSuccess(false);
  };

  const remaining = lines.filter((l) => l.receivedQty < l.sentQty);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {showSuccess && <SuccessAnimation message="Teslim alındı!" onComplete={resetScan} />}

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/receiving')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 active:bg-slate-200"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">Teslim Alma</h1>
          <p className="text-xs text-slate-500">{remaining.length} kalem kaldı</p>
        </div>
      </div>

      {error && <ErrorAlert message={error} onClose={() => setError('')} />}

      {step === 'scan' && (
        <>
          <BarcodeScanner onScan={handleScan} />
          <ManualEntry onSubmit={handleScan} />

          {remaining.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-500">Bekleyen Kalemler</h3>
              {remaining.map((line) => (
                <ProductInfoCard
                  key={line.id}
                  name={line.productName}
                  barcode={line.barcode}
                  unit={line.unit}
                  expectedQty={line.sentQty}
                  receivedQty={line.receivedQty}
                />
              ))}
            </div>
          )}

          {remaining.length === 0 && (
            <div className="py-8 text-center">
              <Check className="mx-auto h-12 w-12 text-green-500" />
              <p className="mt-3 font-semibold text-green-700">Tüm kalemler teslim alındı!</p>
              <button
                onClick={() => navigate('/receiving')}
                className="mt-4 rounded-xl bg-purple-700 px-6 py-3 font-semibold text-white active:bg-purple-800"
              >
                Listeye Dön
              </button>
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
            expectedQty={currentLine.sentQty}
            receivedQty={currentLine.receivedQty}
          />
          <BigNumpad
            onConfirm={handleQuantityConfirm}
            maxValue={currentLine.sentQty - currentLine.receivedQty}
            unit={currentLine.unit}
            label="Teslim Alınan Miktar"
          />
        </div>
      )}

      {step === 'damage' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <p className="font-medium text-orange-800">Miktar farkı tespit edildi</p>
            </div>
            <p className="mt-1 text-sm text-orange-700">
              Gönderilen: {currentLine?.sentQty} — Teslim alınan: {quantity}
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 rounded-xl bg-white p-4 border border-slate-200">
              <input
                type="checkbox"
                checked={hasDamage}
                onChange={(e) => setHasDamage(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-red-600"
              />
              <span className="font-medium text-slate-700">Hasarlı ürün var</span>
            </label>

            {hasDamage && (
              <PhotoCapture
                label="Hasar Fotoğrafı"
                onCapture={setDamagePhoto}
              />
            )}
          </div>

          <button
            onClick={handleDamageConfirm}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-4 text-base font-bold text-white active:bg-green-700"
          >
            <Check className="h-5 w-5" />
            Teslim Al
          </button>
        </div>
      )}
    </div>
  );
}
