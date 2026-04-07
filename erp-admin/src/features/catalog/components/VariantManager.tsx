import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { FormField } from '../../../components/form/FormField';
import { Badge } from '../../../components/ui/badge';
import { productApi } from '../api/productApi';
import type { ProductVariantDto } from '../types/product';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { productKeys } from '../api/productApi';

interface VariantManagerProps {
  productId: string;
  variants: ProductVariantDto[];
}

interface VariantOption {
  name: string;
  sku: string;
  barcode: string;
  priceAdjustment: number;
}

export function VariantManager({ productId, variants }: VariantManagerProps) {
  const queryClient = useQueryClient();
  const [groupName, setGroupName] = useState('');
  const [options, setOptions] = useState<VariantOption[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addOption = () => {
    setOptions([...options, { name: '', sku: '', barcode: '', priceAdjustment: 0 }]);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, field: keyof VariantOption, value: string | number) => {
    const updated = [...options];
    updated[index] = { ...updated[index], [field]: value };
    setOptions(updated);
  };

  const handleSubmit = async () => {
    if (!groupName.trim()) {
      toast.error('Varyant grubu adı zorunludur');
      return;
    }
    if (options.length === 0) {
      toast.error('En az bir varyant seçeneği ekleyin');
      return;
    }

    setIsSubmitting(true);
    try {
      await productApi.addVariant(productId, {
        variantGroup: groupName,
        options: options.map((o) => ({
          name: o.name,
          sku: o.sku,
          barcode: o.barcode,
          priceAdjustment: o.priceAdjustment,
        })),
      });
      toast.success('Varyantlar eklendi');
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) });
      setGroupName('');
      setOptions([]);
    } catch {
      toast.error('Varyantlar eklenemedi');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {variants.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-medium">Mevcut Varyantlar</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Ad</th>
                  <th className="pb-2 font-medium">SKU</th>
                  <th className="pb-2 font-medium">Barkod</th>
                  <th className="pb-2 font-medium text-right">Fiyat Farkı</th>
                  <th className="pb-2 font-medium">Durum</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => (
                  <tr key={v.id} className="border-b">
                    <td className="py-2">{v.name}</td>
                    <td className="py-2 font-mono text-xs">{v.sku}</td>
                    <td className="py-2 font-mono text-xs">{v.barcode}</td>
                    <td className="py-2 text-right">
                      {v.priceAdjustment >= 0 ? '+' : ''}₺{v.priceAdjustment.toFixed(2)}
                    </td>
                    <td className="py-2">
                      <Badge variant={v.isActive ? 'default' : 'secondary'}>
                        {v.isActive ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-lg border p-4">
        <h4 className="mb-3 text-sm font-medium">Yeni Varyant Grubu Ekle</h4>
        <FormField label="Grup Adı (Örn: Renk, Beden, Gramaj)" required>
          <Input
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Varyant grubu adı"
            className="max-w-xs"
          />
        </FormField>

        {options.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Seçenek Adı</th>
                  <th className="pb-2 font-medium">SKU</th>
                  <th className="pb-2 font-medium">Barkod</th>
                  <th className="pb-2 font-medium">Fiyat Farkı (₺)</th>
                  <th className="pb-2 w-10" />
                </tr>
              </thead>
              <tbody>
                {options.map((opt, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-2">
                      <Input
                        value={opt.name}
                        onChange={(e) => updateOption(index, 'name', e.target.value)}
                        className="h-8"
                        placeholder="Örn: Kırmızı"
                      />
                    </td>
                    <td className="py-2">
                      <Input value={opt.sku} onChange={(e) => updateOption(index, 'sku', e.target.value)} className="h-8" />
                    </td>
                    <td className="py-2">
                      <Input value={opt.barcode} onChange={(e) => updateOption(index, 'barcode', e.target.value)} className="h-8" />
                    </td>
                    <td className="py-2">
                      <Input
                        value={opt.priceAdjustment}
                        onChange={(e) => updateOption(index, 'priceAdjustment', Number(e.target.value))}
                        type="number"
                        step="0.01"
                        className="h-8"
                      />
                    </td>
                    <td className="py-2">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => removeOption(index)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={addOption}>
            <Plus className="mr-2 h-4 w-4" />
            Seçenek Ekle
          </Button>
          {options.length > 0 && (
            <Button type="button" size="sm" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Kaydediliyor...' : 'Varyantları Oluştur'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
