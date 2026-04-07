import { useState, useCallback } from 'react';
import { Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarcodeScanner } from '../../../components/scanner/BarcodeScanner';
import { ManualEntry } from '../../../components/scanner/ManualEntry';
import { ScanResult } from '../../../components/scanner/ScanResult';
import { BigNumpad } from '../../../components/form/BigNumpad';
import { MobileSelect } from '../../../components/form/MobileSelect';
import { PhotoCapture } from '../../../components/form/PhotoCapture';
import { SuccessAnimation } from '../../../components/feedback/SuccessAnimation';
import { ErrorAlert } from '../../../components/feedback/ErrorAlert';
import { wasteApi } from '../api/wasteApi';
import { WASTE_REASONS } from '../types/waste';
import { useVibrate } from '../../../lib/hooks/useVibrate';
import { useBeep } from '../../../lib/hooks/useBeep';
import toast from 'react-hot-toast';

type Step = 'scan' | 'reason' | 'quantity' | 'photo';

interface ScannedProduct {
  id: string;
  name: string;
  barcode: string;
  sku: string;
  unit: string;
  stock: number;
}

export default function WasteRecordPage() {
  const navigate = useNavigate();
  const { vibrateSuccess, vibrateError } = useVibrate();
  const { beepSuccess, beepError, beepScan } = useBeep();

  const [product, setProduct] = useState<ScannedProduct | null>(null);
  const [step, setStep] = useState<Step>('scan');
  const [reason, setReason] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleScan = useCallback(
    async (barcode: string) => {
      const result = await wasteApi.lookupProduct(barcode);
      if (!result) {
        setError('Ürün bulunamadı');
        vibrateError();
        beepError();
        return;
      }
      setError('');
      setProduct(result);
      beepScan();
      vibrateSuccess();
      setStep('reason');
    },
    [vibrateSuccess, vibrateError, beepScan, beepError]
  );

  const handleReasonSelect = (value: string) => {
    setReason(value);
    setStep('quantity');
  };

  const handleQuantityConfirm = (qty: number) => {
    setQuantity(qty);
    setStep('photo');
  };

  const handleSave = async () => {
    if (!product) return;
    try {
      await wasteApi.createWasteRecord({
        productId: product.id,
        barcode: product.barcode,
        quantity,
        reason,
        photo: photo || undefined,
      });
      vibrateSuccess();
      beepSuccess();
      setShowSuccess(true);
    } catch {
      toast.error('Kayıt başarısız');
    }
  };

  const resetAll = () => {
    setProduct(null);
    setStep('scan');
    setReason('');
    setQuantity(0);
    setPhoto('');
    setError('');
    setShowSuccess(false);
  };

  return (
    <div className="p-4 space-y-4">
      {showSuccess && <SuccessAnimation message="Fire kaydedildi!" onComplete={resetAll} />}

      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 active:bg-slate-200"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <Trash2 className="h-6 w-6 text-red-600" />
        <h1 className="text-lg font-bold text-slate-900">Fire Kaydı</h1>
      </div>

      {error && <ErrorAlert message={error} onClose={() => setError('')} />}

      {step === 'scan' && (
        <>
          <BarcodeScanner onScan={handleScan} />
          <ManualEntry onSubmit={handleScan} placeholder="Barkod numarasını girin..." />
        </>
      )}

      {step === 'reason' && product && (
        <div className="space-y-4">
          <ScanResult
            productName={product.name}
            barcode={product.barcode}
            sku={product.sku}
            stock={product.stock}
            unit={product.unit}
          />
          <MobileSelect
            label="Fire Sebebi"
            options={WASTE_REASONS}
            value={reason}
            onChange={handleReasonSelect}
            placeholder="Sebep seçiniz..."
            searchable={false}
          />
        </div>
      )}

      {step === 'quantity' && product && (
        <div className="space-y-4">
          <ScanResult
            productName={product.name}
            barcode={product.barcode}
            stock={product.stock}
            unit={product.unit}
          />
          <div className="rounded-lg bg-slate-100 p-2 text-center text-sm text-slate-600">
            Sebep: <strong>{WASTE_REASONS.find((r) => r.value === reason)?.label}</strong>
          </div>
          <BigNumpad
            onConfirm={handleQuantityConfirm}
            maxValue={product.stock}
            unit={product.unit}
            label="Fire Miktarı"
          />
        </div>
      )}

      {step === 'photo' && product && (
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-4 border border-slate-200">
            <h3 className="font-semibold text-slate-900">{product.name}</h3>
            <p className="text-sm text-slate-600 mt-1">
              Sebep: {WASTE_REASONS.find((r) => r.value === reason)?.label}
            </p>
            <p className="text-sm text-slate-600">
              Miktar: <strong>{quantity} {product.unit}</strong>
            </p>
          </div>

          <PhotoCapture label="Fotoğraf Çek (İsteğe Bağlı)" onCapture={setPhoto} />

          <button
            onClick={handleSave}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-4 text-base font-bold text-white active:bg-red-700"
          >
            <Trash2 className="h-5 w-5" />
            Fire Kaydını Kaydet
          </button>

          <button
            onClick={resetAll}
            className="flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white py-3 text-sm font-medium text-slate-700 active:bg-slate-50"
          >
            İptal
          </button>
        </div>
      )}
    </div>
  );
}
