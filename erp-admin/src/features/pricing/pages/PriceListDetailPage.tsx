import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { FormField } from '../../../components/form/FormField';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { DatePicker } from '../../../components/form/DatePicker';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { formatCurrency, formatDate } from '../../../lib/utils/formatters';
import {
  usePriceList,
  useUpdatePriceList,
  useAddPriceListItem,
  useUpdatePriceListItem,
  useDeletePriceListItem,
} from '../hooks/usePricing';
import type { PriceListItemDto, UpdatePriceListItemRequest } from '../types/pricing';
import { productApi } from '../../catalog/api/productApi';

const itemSchema = z.object({
  productId: z.string().min(1, 'Ürün seçiniz'),
  unitPrice: z.number().min(0, 'Geçerli fiyat giriniz'),
  minPrice: z.number().optional(),
  validFrom: z.date().optional(),
  validTo: z.date().optional(),
});

type ItemFormData = z.infer<typeof itemSchema>;

export default function PriceListDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: priceList, isLoading } = usePriceList(id!);
  const updateMutation = useUpdatePriceList(id!);
  const addItemMutation = useAddPriceListItem(id!);
  const updateItemMutation = useUpdatePriceListItem(id!);
  const deleteItemMutation = useDeletePriceListItem(id!);

  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PriceListItemDto | null>(null);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<{ value: string; label: string } | null>(null);

  const form = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: { productId: '', unitPrice: 0 },
  });

  if (isLoading) return <PageSkeleton />;

  if (!priceList) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Fiyat listesi bulunamadı.</p>
      </div>
    );
  }

  const openAddDialog = () => {
    setEditingItem(null);
    setSelectedProduct(null);
    form.reset({ productId: '', unitPrice: 0, minPrice: undefined, validFrom: undefined, validTo: undefined });
    setIsItemDialogOpen(true);
  };

  const openEditDialog = (item: PriceListItemDto) => {
    setEditingItem(item);
    setSelectedProduct({ value: item.productId, label: `${item.productCode} — ${item.productName}` });
    form.reset({
      productId: item.productId,
      unitPrice: item.unitPrice,
      minPrice: item.minPrice ?? undefined,
      validFrom: item.effectiveFrom ? new Date(item.effectiveFrom) : undefined,
      validTo: item.effectiveTo ? new Date(item.effectiveTo) : undefined,
    });
    setIsItemDialogOpen(true);
  };

  const handleItemSubmit = form.handleSubmit((data) => {
    if (editingItem) {
      const updateData: UpdatePriceListItemRequest = {
        unitPrice: data.unitPrice,
        minPrice: data.minPrice,
        effectiveFrom: data.validFrom?.toISOString(),
        effectiveTo: data.validTo?.toISOString(),
      };
      updateItemMutation.mutate(
        { itemId: editingItem.id, data: updateData },
        { onSuccess: () => setIsItemDialogOpen(false) }
      );
    } else {
      addItemMutation.mutate(
        {
          productId: data.productId,
          unitPrice: data.unitPrice,
          minPrice: data.minPrice,
          effectiveFrom: data.validFrom?.toISOString(),
          effectiveTo: data.validTo?.toISOString(),
        },
        { onSuccess: () => setIsItemDialogOpen(false) }
      );
    }
  });

  const handleToggleActive = () => {
    updateMutation.mutate({
      name: priceList.name,
      description: priceList.description ?? undefined,
      isDefault: priceList.isDefault,
      isActive: !priceList.isActive,
    });
  };

  const loadProductOptions = async (input: string) => {
    const products = await productApi.search(input);
    return products.map((p) => ({ value: p.id, label: `${p.code} — ${p.name}` }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={priceList.name}
        description={priceList.description ?? 'Fiyat listesi detayı'}
        backTo="/sales/price-lists"
        actions={
          <div className="flex items-center gap-2">
            {priceList.isDefault && <Badge>Varsayılan</Badge>}
            <Badge variant={priceList.isActive ? 'default' : 'secondary'}>
              {priceList.isActive ? 'Aktif' : 'Pasif'}
            </Badge>
            <Button variant="outline" size="sm" onClick={handleToggleActive} disabled={updateMutation.isPending}>
              {priceList.isActive ? 'Pasife Al' : 'Aktife Al'}
            </Button>
          </div>
        }
      />

      {/* Items */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Fiyat Kalemleri ({priceList.items.length})</CardTitle>
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Kalem Ekle
          </Button>
        </CardHeader>
        <CardContent>
          {priceList.items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz kalem eklenmemiş.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Ürün Kodu</th>
                    <th className="pb-2 font-medium">Ürün Adı</th>
                    <th className="pb-2 font-medium text-right">Birim Fiyat</th>
                    <th className="pb-2 font-medium text-right">Min Fiyat</th>
                    <th className="pb-2 font-medium">Geçerlilik</th>
                    <th className="pb-2 font-medium text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {priceList.items.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-2 font-mono text-xs">{item.productCode}</td>
                      <td className="py-2">{item.productName}</td>
                      <td className="py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-2 text-right">
                        {item.minPrice != null ? formatCurrency(item.minPrice) : '-'}
                      </td>
                      <td className="py-2 text-xs text-muted-foreground">
                        {item.effectiveFrom ? formatDate(item.effectiveFrom) : '∞'}
                        {' → '}
                        {item.effectiveTo ? formatDate(item.effectiveTo) : '∞'}
                      </td>
                      <td className="py-2 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(item)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteItemId(item.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Item Add/Edit Dialog */}
      <Dialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Kalemi Düzenle' : 'Yeni Kalem Ekle'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleItemSubmit} className="space-y-4">
            {!editingItem && (
              <FormField label="Ürün" required error={form.formState.errors.productId?.message}>
                <AsyncSelect
                  loadOptions={loadProductOptions}
                  value={selectedProduct}
                  onChange={(option) => {
                    setSelectedProduct(option);
                    form.setValue('productId', option?.value ?? '', { shouldValidate: true });
                  }}
                  placeholder="Ürün ara..."
                />
              </FormField>
            )}
            <FormField label="Birim Fiyat" required error={form.formState.errors.unitPrice?.message}>
              <CurrencyInput
                value={form.watch('unitPrice')}
                onChange={(val) => form.setValue('unitPrice', val ?? 0, { shouldValidate: true })}
              />
            </FormField>
            <FormField label="Min Fiyat" error={form.formState.errors.minPrice?.message}>
              <CurrencyInput
                value={form.watch('minPrice')}
                onChange={(val) => form.setValue('minPrice', val)}
              />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Geçerlilik Başlangıç">
                <DatePicker
                  value={form.watch('validFrom')}
                  onChange={(date) => form.setValue('validFrom', date)}
                />
              </FormField>
              <FormField label="Geçerlilik Bitiş">
                <DatePicker
                  value={form.watch('validTo')}
                  onChange={(date) => form.setValue('validTo', date)}
                />
              </FormField>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsItemDialogOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={addItemMutation.isPending || updateItemMutation.isPending}>
                {editingItem ? 'Güncelle' : 'Ekle'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteItemId}
        onOpenChange={() => setDeleteItemId(null)}
        title="Kalemi Sil"
        description="Bu fiyat kalemini silmek istediğinize emin misiniz?"
        variant="destructive"
        confirmLabel="Sil"
        onConfirm={() => {
          if (deleteItemId) {
            deleteItemMutation.mutate(deleteItemId, {
              onSuccess: () => setDeleteItemId(null),
            });
          }
        }}
        isLoading={deleteItemMutation.isPending}
      />
    </div>
  );
}
