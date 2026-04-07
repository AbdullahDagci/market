import { useState, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { productApi } from '../api/productApi';
import { productKeys } from '../api/productApi';
import type { BundleItemDto } from '../types/product';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';

interface BundleBuilderProps {
  productId: string;
  bundleItems: BundleItemDto[];
}

interface PendingItem {
  productOption: SelectOption | null;
  quantity: number;
}

export function BundleBuilder({ productId, bundleItems }: BundleBuilderProps) {
  const queryClient = useQueryClient();
  const [items, setItems] = useState<PendingItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadProducts = useCallback(
    async (input: string) => {
      const products = await productApi.search(input);
      return products
        .filter((p) => p.id !== productId)
        .map((p) => ({ value: p.id, label: `${p.sku} — ${p.name}` }));
    },
    [productId]
  );

  const addItem = () => {
    setItems([...items, { productOption: null, quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    const validItems = items.filter((i) => i.productOption && i.quantity > 0);
    if (validItems.length === 0) {
      toast.error('En az bir bileşen ekleyin');
      return;
    }

    setIsSubmitting(true);
    try {
      await productApi.addBundleItems(productId, {
        items: validItems.map((i) => ({
          productId: i.productOption!.value,
          quantity: i.quantity,
        })),
      });
      toast.success('Bileşenler eklendi');
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
      setItems([]);
    } catch {
      toast.error('Bileşenler eklenemedi');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {bundleItems.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-medium">Mevcut Bileşenler</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">SKU</th>
                  <th className="pb-2 font-medium">Ürün Adı</th>
                  <th className="pb-2 font-medium text-right">Miktar</th>
                </tr>
              </thead>
              <tbody>
                {bundleItems.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="py-2 font-mono text-xs">{item.productSku}</td>
                    <td className="py-2">{item.productName}</td>
                    <td className="py-2 text-right">{item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-lg border p-4">
        <h4 className="mb-3 text-sm font-medium">Bileşen Ekle</h4>
        {items.length > 0 && (
          <div className="mb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Ürün</th>
                  <th className="pb-2 font-medium w-32">Miktar</th>
                  <th className="pb-2 w-10" />
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-2">
                      <AsyncSelect
                        loadOptions={loadProducts}
                        value={item.productOption}
                        onChange={(opt) => {
                          const updated = [...items];
                          updated[index] = { ...updated[index], productOption: opt };
                          setItems(updated);
                        }}
                        placeholder="Ürün ara..."
                      />
                    </td>
                    <td className="py-2">
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => {
                          const updated = [...items];
                          updated[index] = { ...updated[index], quantity: Number(e.target.value) };
                          setItems(updated);
                        }}
                        className="h-8"
                      />
                    </td>
                    <td className="py-2">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => removeItem(index)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="mr-2 h-4 w-4" />
            Bileşen Ekle
          </Button>
          {items.length > 0 && (
            <Button type="button" size="sm" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Kaydediliyor...' : 'Bileşenleri Kaydet'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
