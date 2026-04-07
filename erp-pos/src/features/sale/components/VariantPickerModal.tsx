import React from 'react';
import { TouchModal } from '../../../components/ui/TouchModal';
import type { VariantOption } from '../types/sale';
import { formatCurrency } from '../../../lib/utils/formatters';

interface VariantPickerModalProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  variants: VariantOption[];
  onSelect: (variant: VariantOption) => void;
}

export const VariantPickerModal: React.FC<VariantPickerModalProps> = ({
  open,
  onClose,
  productName,
  variants,
  onSelect,
}) => {
  return (
    <TouchModal open={open} onClose={onClose} title={`${productName} — Varyant Seçin`}>
      <div className="grid grid-cols-3 gap-3">
        {variants.map((variant) => {
          const attrs = Object.values(variant.attributes).join(' / ');
          const inStock = variant.stockQuantity > 0;
          return (
            <button
              key={variant.id}
              className={`min-h-[80px] rounded-lg p-3 flex flex-col items-center justify-center text-center transition-colors ripple-effect ${
                inStock
                  ? 'bg-gray-700 hover:bg-gray-600 active:bg-gray-500'
                  : 'bg-gray-800 opacity-50 cursor-not-allowed'
              }`}
              onClick={() => inStock && onSelect(variant)}
              disabled={!inStock}
            >
              <span className="text-white font-medium text-sm">{attrs || variant.name}</span>
              <span className="text-green-400 text-xs mt-1">
                {formatCurrency(variant.unitPrice)}
              </span>
              <span
                className={`text-xs mt-1 ${inStock ? 'text-gray-400' : 'text-red-400'}`}
              >
                {inStock ? `Stok: ${variant.stockQuantity}` : 'Stokta yok'}
              </span>
            </button>
          );
        })}
      </div>
    </TouchModal>
  );
};
