import React from 'react';
import { TouchModal } from '../../../components/ui/TouchModal';
import { TouchButton } from '../../../components/ui/TouchButton';
import { usePosStore } from '../../../store/posStore';
import { useAuthStore } from '../../../store/authStore';
import { formatCurrency, formatQuantity, formatDateTime } from '../../../lib/utils/formatters';

interface ReceiptPreviewProps {
  open: boolean;
  onClose: () => void;
  saleNumber?: string;
}

export const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({ open, onClose, saleNumber }) => {
  const items = usePosStore((s) => s.items);
  const payments = usePosStore((s) => s.payments);
  const grandTotal = usePosStore((s) => s.grandTotal());
  const taxTotal = usePosStore((s) => s.taxTotal());
  const discountTotal = usePosStore((s) => s.discountTotal());
  const changeAmount = usePosStore((s) => s.changeAmount());
  const customer = usePosStore((s) => s.customer);
  const store = useAuthStore((s) => s.store);

  const methodLabels: Record<string, string> = {
    Cash: 'NAKİT',
    CreditCard: 'KREDİ KARTI',
    DebitCard: 'BANKA KARTI',
    MealCard: 'MARKET KARTI',
    Points: 'PUAN',
  };

  return (
    <TouchModal open={open} onClose={onClose} title="Fiş Önizleme">
      <div className="bg-white text-black rounded-lg p-6 max-w-sm mx-auto font-mono text-sm">
        <div className="text-center border-b border-dashed border-gray-400 pb-3 mb-3">
          <div className="font-bold text-lg">{store?.name}</div>
          <div className="text-xs text-gray-500">{formatDateTime(new Date())}</div>
          {saleNumber && <div className="text-xs">Fiş No: {saleNumber}</div>}
        </div>

        {customer && (
          <div className="text-xs border-b border-dashed border-gray-400 pb-2 mb-2">
            Müşteri: {customer.fullName}
          </div>
        )}

        <div className="space-y-1 border-b border-dashed border-gray-400 pb-3 mb-3">
          {items.map((item, i) => (
            <div key={i} className="flex justify-between">
              <div className="flex-1">
                <div>{item.productName}</div>
                <div className="text-xs text-gray-500">
                  {formatQuantity(item.quantity)} × {formatCurrency(item.unitPrice)}
                </div>
              </div>
              <div className="text-right font-bold">
                {formatCurrency(item.quantity * item.unitPrice)}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-1">
          {discountTotal > 0 && (
            <div className="flex justify-between">
              <span>İNDİRİM</span>
              <span>-{formatCurrency(discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>KDV</span>
            <span>{formatCurrency(taxTotal)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg border-t border-gray-400 pt-1">
            <span>TOPLAM</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-400 mt-3 pt-3 space-y-1">
          {payments.map((p, i) => (
            <div key={i} className="flex justify-between text-xs">
              <span>{methodLabels[p.method] || p.method}</span>
              <span>{formatCurrency(p.amount)}</span>
            </div>
          ))}
          {changeAmount > 0 && (
            <div className="flex justify-between font-bold">
              <span>PARA ÜSTÜ</span>
              <span>{formatCurrency(changeAmount)}</span>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-gray-500 mt-4">
          Bizi tercih ettiğiniz için teşekkürler
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <TouchButton variant="primary" size="lg" onClick={onClose}>
          KAPAT
        </TouchButton>
      </div>
    </TouchModal>
  );
};
