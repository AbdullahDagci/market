import React from 'react';
import { usePosStore } from '../../../store/posStore';
import { formatCurrency } from '../../../lib/utils/formatters';

export const BasketSummary: React.FC = () => {
  const subtotal = usePosStore((s) => s.subtotal());
  const taxTotal = usePosStore((s) => s.taxTotal());
  const discountTotal = usePosStore((s) => s.discountTotal());
  const grandTotal = usePosStore((s) => s.grandTotal());
  const customer = usePosStore((s) => s.customer);
  const items = usePosStore((s) => s.items);

  return (
    <div className="bg-gray-800 rounded-lg p-3 space-y-2">
      {customer && (
        <div className="flex items-center justify-between text-sm border-b border-gray-700 pb-2">
          <span className="text-blue-400">Müşteri</span>
          <span className="text-white">{customer.fullName}</span>
        </div>
      )}
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">Ara Toplam ({items.length} kalem)</span>
        <span className="text-white">{formatCurrency(subtotal)}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">KDV</span>
        <span className="text-white">{formatCurrency(taxTotal)}</span>
      </div>
      {discountTotal > 0 && (
        <div className="flex justify-between text-sm">
          <span className="text-yellow-400">İndirim</span>
          <span className="text-yellow-400">-{formatCurrency(discountTotal)}</span>
        </div>
      )}
      <div className="flex justify-between text-xl font-bold border-t border-gray-700 pt-2">
        <span className="text-white">TOPLAM</span>
        <span className="text-green-400">{formatCurrency(grandTotal)}</span>
      </div>
    </div>
  );
};
