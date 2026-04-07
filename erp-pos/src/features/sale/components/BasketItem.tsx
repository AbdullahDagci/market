import React from 'react';
import { Minus, Plus, Trash2, Tag } from 'lucide-react';
import type { SaleItem } from '../../../store/posStore';
import { formatCurrency, formatQuantity } from '../../../lib/utils/formatters';
import { cn } from '../../../lib/utils/cn';

interface BasketItemProps {
  item: SaleItem;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onQtyChange: (qty: number) => void;
  onRemove: () => void;
}

export const BasketItem: React.FC<BasketItemProps> = ({
  item,
  index: _index,
  selected,
  onSelect,
  onQtyChange,
  onRemove,
}) => {
  const lineTotal = item.quantity * item.unitPrice;
  const hasDiscount = item.discountType !== null;
  let discountedTotal = lineTotal;
  if (item.discountType === 'percent') {
    discountedTotal = lineTotal * (1 - item.discountValue / 100);
  } else if (item.discountType === 'amount') {
    discountedTotal = lineTotal - item.discountValue;
  }

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors',
        selected ? 'bg-blue-900/50 border border-blue-500' : 'bg-gray-750 hover:bg-gray-700'
      )}
      onClick={onSelect}
    >
      <div className="flex-1 min-w-0">
        <div className="text-white text-sm font-medium truncate">{item.productName}</div>
        <div className="text-gray-400 text-xs">
          {formatQuantity(item.quantity)} {item.unitName} × {formatCurrency(item.unitPrice)}
        </div>
        {hasDiscount && (
          <div className="text-yellow-400 text-xs flex items-center gap-1">
            <Tag size={10} />
            {item.discountType === 'percent'
              ? `%${item.discountValue} indirim`
              : `${formatCurrency(item.discountValue)} indirim`}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1">
        {!item.isWeighted && (
          <>
            <button
              className="min-w-[36px] min-h-[36px] flex items-center justify-center bg-gray-600 hover:bg-gray-500 rounded text-white"
              onClick={(e) => {
                e.stopPropagation();
                onQtyChange(item.quantity - 1);
              }}
            >
              <Minus size={16} />
            </button>
            <span className="min-w-[36px] text-center text-white font-bold">
              {item.quantity}
            </span>
            <button
              className="min-w-[36px] min-h-[36px] flex items-center justify-center bg-gray-600 hover:bg-gray-500 rounded text-white"
              onClick={(e) => {
                e.stopPropagation();
                onQtyChange(item.quantity + 1);
              }}
            >
              <Plus size={16} />
            </button>
          </>
        )}
      </div>

      <div className="text-right min-w-[80px]">
        {hasDiscount && (
          <div className="text-gray-500 text-xs line-through">
            {formatCurrency(lineTotal)}
          </div>
        )}
        <div className="text-white font-bold text-sm">
          {formatCurrency(discountedTotal)}
        </div>
      </div>

      <button
        className="min-w-[36px] min-h-[36px] flex items-center justify-center text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};
