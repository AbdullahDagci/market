import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { usePosStore } from '../../../store/posStore';
import { BasketItem } from './BasketItem';

export const Basket: React.FC = () => {
  const items = usePosStore((s) => s.items);
  const selectedItemIndex = usePosStore((s) => s.selectedItemIndex);
  const setSelectedItem = usePosStore((s) => s.setSelectedItem);
  const updateItemQty = usePosStore((s) => s.updateItemQty);
  const removeItem = usePosStore((s) => s.removeItem);

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
        <ShoppingCart size={48} className="mb-3 opacity-50" />
        <p className="text-lg">Sepet boş</p>
        <p className="text-sm">Barkod okutun veya ürün seçin</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto space-y-1 pr-1">
      {items.map((item, index) => (
        <BasketItem
          key={item.id}
          item={item}
          index={index}
          selected={selectedItemIndex === index}
          onSelect={() => setSelectedItem(index === selectedItemIndex ? null : index)}
          onQtyChange={(qty) => updateItemQty(index, qty)}
          onRemove={() => removeItem(index)}
        />
      ))}
    </div>
  );
};
