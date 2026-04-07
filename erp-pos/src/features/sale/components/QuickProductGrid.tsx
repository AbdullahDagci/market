import React from 'react';
import { useQuickProducts } from '../hooks/useSale';
import { formatCurrency } from '../../../lib/utils/formatters';
import type { QuickProduct } from '../types/sale';

interface QuickProductGridProps {
  categoryId?: string;
  onSelect: (product: QuickProduct) => void;
}

export const QuickProductGrid: React.FC<QuickProductGridProps> = ({
  categoryId,
  onSelect,
}) => {
  const { data: products = [], isLoading } = useQuickProducts(categoryId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 16 }).map((_, i) => (
          <div
            key={i}
            className="min-h-[80px] bg-gray-700 rounded-lg animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        Bu kategoride hızlı ürün bulunamadı
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2">
      {products.slice(0, 16).map((product) => (
        <button
          key={product.id}
          className="min-h-[80px] bg-gray-700 hover:bg-gray-600 active:bg-gray-500 rounded-lg p-2 flex flex-col items-center justify-center text-center transition-colors ripple-effect"
          onClick={() => onSelect(product)}
        >
          <span className="text-white text-sm font-medium line-clamp-2 leading-tight">
            {product.name}
          </span>
          <span className="text-green-400 text-xs font-bold mt-1">
            {formatCurrency(product.unitPrice)}
          </span>
        </button>
      ))}
    </div>
  );
};
