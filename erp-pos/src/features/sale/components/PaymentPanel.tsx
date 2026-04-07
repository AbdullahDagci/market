import React, { useState } from 'react';
import {
  Banknote,
  CreditCard,
  Wallet,
  Gift,
  CheckCircle,
} from 'lucide-react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { Numpad } from '../../../components/pos/Numpad';
import { BarcodeListener } from '../../../components/pos/BarcodeListener';
import { usePosStore, type PaymentMethod } from '../../../store/posStore';
import { formatCurrency } from '../../../lib/utils/formatters';
import { saleApi } from '../api/saleApi';
import toast from 'react-hot-toast';

interface PaymentPanelProps {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}

type PaymentStep = 'select' | 'amount' | 'card-scan';

const PAYMENT_METHODS: { method: PaymentMethod; label: string; icon: React.ReactNode; color: string }[] = [
  { method: 'Cash', label: 'NAKİT', icon: <Banknote size={32} />, color: 'bg-green-600 hover:bg-green-700' },
  { method: 'CreditCard', label: 'KREDİ KARTI', icon: <CreditCard size={32} />, color: 'bg-blue-600 hover:bg-blue-700' },
  { method: 'DebitCard', label: 'BANKA KARTI', icon: <CreditCard size={32} />, color: 'bg-purple-600 hover:bg-purple-700' },
  { method: 'MealCard', label: 'MARKET KARTI', icon: <Wallet size={32} />, color: 'bg-orange-600 hover:bg-orange-700' },
  { method: 'Points', label: 'PUAN', icon: <Gift size={32} />, color: 'bg-pink-600 hover:bg-pink-700' },
];

export const PaymentPanel: React.FC<PaymentPanelProps> = ({ open, onClose, onComplete }) => {
  const [step, setStep] = useState<PaymentStep>('select');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('Cash');
  const [amount, setAmount] = useState('');

  const payments = usePosStore((s) => s.payments);
  const addPayment = usePosStore((s) => s.addPayment);
  const removePayment = usePosStore((s) => s.removePayment);
  const grandTotal = usePosStore((s) => s.grandTotal());
  const paymentTotal = usePosStore((s) => s.paymentTotal());
  const remainingAmount = usePosStore((s) => s.remainingAmount());
  const changeAmount = usePosStore((s) => s.changeAmount());
  const customer = usePosStore((s) => s.customer);

  const handleMethodSelect = (method: PaymentMethod) => {
    setSelectedMethod(method);
    setAmount(remainingAmount.toFixed(2));

    if (method === 'MealCard') {
      setStep('card-scan');
    } else {
      setStep('amount');
    }
  };

  const handleAddPayment = () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      toast.error('Geçerli bir tutar girin');
      return;
    }
    addPayment(selectedMethod, val);
    setAmount('');
    setStep('select');
  };

  const handleCardScan = async (barcode: string) => {
    try {
      const card = await saleApi.getCardByBarcode(barcode);
      if (card.status !== 'Active') {
        toast.error('Kart aktif değil');
        return;
      }
      if (card.balance <= 0) {
        toast.error('Kart bakiyesi yetersiz');
        return;
      }
      const payAmount = Math.min(card.balance, remainingAmount);
      addPayment('MealCard', payAmount, card.cardNumber);
      toast.success(`Kart bakiyesi: ${formatCurrency(card.balance)}, Kullanılan: ${formatCurrency(payAmount)}`);
      setStep('select');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kart okunamadı');
    }
  };

  const handleQuickCash = (val: number) => {
    addPayment('Cash', val);
    setStep('select');
  };

  const isPaid = paymentTotal >= grandTotal;

  return (
    <TouchModal open={open} onClose={onClose} title="Ödeme" fullScreen>
      <div className="flex h-full gap-6">
        {/* Sol - Ödeme Yöntemleri */}
        <div className="flex-1 flex flex-col">
          {step === 'select' && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {PAYMENT_METHODS.map(({ method, label, icon, color }) => (
                  <button
                    key={method}
                    className={`${color} min-h-[100px] rounded-xl flex flex-col items-center justify-center gap-2 text-white font-bold text-lg transition-colors ripple-effect disabled:opacity-30`}
                    onClick={() => handleMethodSelect(method)}
                    disabled={isPaid}
                  >
                    {icon}
                    {label}
                  </button>
                ))}
              </div>

              {/* Hızlı nakit butonları */}
              {!isPaid && (
                <div className="mb-4">
                  <p className="text-gray-400 text-sm mb-2">Hızlı Nakit</p>
                  <div className="grid grid-cols-4 gap-2">
                    {[10, 20, 50, 100, 200, 500].map((val) => (
                      <TouchButton
                        key={val}
                        variant="ghost"
                        size="md"
                        onClick={() => handleQuickCash(val)}
                      >
                        {formatCurrency(val)}
                      </TouchButton>
                    ))}
                    <TouchButton
                      variant="success"
                      size="md"
                      className="col-span-2"
                      onClick={() => handleQuickCash(remainingAmount)}
                    >
                      TAM TUTAR
                    </TouchButton>
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'amount' && (
            <div className="max-w-sm mx-auto w-full">
              <h3 className="text-lg font-bold text-white mb-2 text-center">
                {PAYMENT_METHODS.find((m) => m.method === selectedMethod)?.label}
              </h3>
              <p className="text-gray-400 text-center mb-4">
                Kalan: {formatCurrency(remainingAmount)}
              </p>
              <Numpad
                value={amount}
                onChange={setAmount}
                onEnter={handleAddPayment}
                allowDecimal
              />
              <div className="flex gap-4 mt-4">
                <TouchButton variant="outline" size="md" fullWidth onClick={() => setStep('select')}>
                  GERİ
                </TouchButton>
                <TouchButton variant="success" size="md" fullWidth onClick={handleAddPayment}>
                  EKLE
                </TouchButton>
              </div>
            </div>
          )}

          {step === 'card-scan' && (
            <div className="flex flex-col items-center justify-center py-12">
              <Wallet size={64} className="text-orange-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Market Kartı Okutun</h3>
              <p className="text-gray-400 mb-4">Kartın barkodunu okutun</p>
              <BarcodeListener onScan={handleCardScan} />
              <TouchButton variant="outline" size="md" onClick={() => setStep('select')} className="mt-6">
                GERİ
              </TouchButton>
            </div>
          )}
        </div>

        {/* Sağ - Ödeme Özeti */}
        <div className="w-80 bg-gray-800 rounded-xl p-4 flex flex-col">
          <h3 className="text-lg font-bold text-white mb-4">Ödeme Özeti</h3>

          {customer && (
            <div className="text-sm text-blue-400 mb-3">
              Müşteri: {customer.fullName}
              {customer.pointBalance !== undefined && customer.pointBalance > 0 && (
                <span className="block text-xs text-gray-400">
                  Puan: {customer.pointBalance}
                </span>
              )}
            </div>
          )}

          <div className="space-y-2 mb-4">
            {payments.map((p, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-gray-700 rounded-lg px-3 py-2"
              >
                <span className="text-gray-300 text-sm">
                  {PAYMENT_METHODS.find((m) => m.method === p.method)?.label}
                  {p.reference && <span className="text-xs text-gray-500 ml-1">({p.reference})</span>}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-white font-bold">{formatCurrency(p.amount)}</span>
                  <button
                    className="text-red-400 hover:text-red-300 text-xs"
                    onClick={() => removePayment(i)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto space-y-2 border-t border-gray-700 pt-4">
            <div className="flex justify-between text-lg">
              <span className="text-gray-400">Toplam</span>
              <span className="text-white font-bold">{formatCurrency(grandTotal)}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="text-gray-400">Ödenen</span>
              <span className="text-green-400 font-bold">{formatCurrency(paymentTotal)}</span>
            </div>
            {!isPaid && (
              <div className="flex justify-between text-xl">
                <span className="text-yellow-400 font-bold">KALAN</span>
                <span className="text-yellow-400 font-bold">
                  {formatCurrency(remainingAmount)}
                </span>
              </div>
            )}
            {isPaid && changeAmount > 0 && (
              <div className="flex justify-between text-xl bg-green-900/30 rounded-lg p-2">
                <span className="text-green-400 font-bold">PARA ÜSTÜ</span>
                <span className="text-green-400 font-bold">
                  {formatCurrency(changeAmount)}
                </span>
              </div>
            )}
          </div>

          {isPaid && (
            <TouchButton
              variant="success"
              size="xl"
              fullWidth
              onClick={onComplete}
              className="mt-4"
              icon={<CheckCircle size={24} />}
            >
              TAMAMLA
            </TouchButton>
          )}
        </div>
      </div>
    </TouchModal>
  );
};
