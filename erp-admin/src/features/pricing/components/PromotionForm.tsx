import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { FormField } from '../../../components/form/FormField';
import { FormActions } from '../../../components/form/FormActions';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { DatePicker } from '../../../components/form/DatePicker';
import { CurrencyInput } from '../../../components/form/CurrencyInput';
import { PromotionType, TargetType } from '../types/pricing';
import type { CreatePromotionRequest } from '../types/pricing';
import { productApi } from '../../catalog/api/productApi';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';

const ruleSchema = z.object({
  targetType: z.nativeEnum(TargetType),
  targetId: z.string().min(1, 'Hedef seçiniz'),
  targetName: z.string(),
  discountPercent: z.number().optional(),
  discountAmount: z.number().optional(),
  buyQuantity: z.number().optional(),
  getQuantity: z.number().optional(),
  bundlePrice: z.number().optional(),
});

const promotionSchema = z.object({
  code: z.string().min(1, 'Kod giriniz'),
  name: z.string().min(1, 'İsim giriniz'),
  description: z.string().optional(),
  type: z.nativeEnum(PromotionType, { error: 'Tip seçiniz' }),
  startDate: z.date({ error: 'Başlangıç tarihi seçiniz' }),
  endDate: z.date({ error: 'Bitiş tarihi seçiniz' }),
  storeIds: z.array(z.string()),
  rules: z.array(ruleSchema).min(1, 'En az bir kural ekleyiniz'),
});

type FormData = z.infer<typeof promotionSchema>;

const PROMOTION_TYPE_OPTIONS = [
  { value: String(PromotionType.PercentageDiscount), label: 'Yüzde İndirim' },
  { value: String(PromotionType.AmountDiscount), label: 'Tutar İndirim' },
  { value: String(PromotionType.BuyXGetYFree), label: 'X Al Y Bedava' },
  { value: String(PromotionType.BundlePrice), label: 'Paket Fiyat' },
  { value: String(PromotionType.SecondItemDiscount), label: '2. Ürün İndirim' },
];

const TARGET_TYPE_OPTIONS = [
  { value: String(TargetType.Product), label: 'Ürün' },
  { value: String(TargetType.Category), label: 'Kategori' },
];

interface PromotionFormProps {
  defaultValues?: Partial<FormData>;
  onSubmit: (data: CreatePromotionRequest) => void;
  onCancel: () => void;
  isLoading: boolean;
}

export function PromotionForm({ defaultValues, onSubmit, onCancel, isLoading }: PromotionFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      code: '',
      name: '',
      description: '',
      storeIds: [],
      rules: [],
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'rules' });
  const watchType = form.watch('type');

  const [selectedStores, setSelectedStores] = useState<{ value: string; label: string }[]>(() => {
    return (defaultValues as any)?.storeOptions ?? [];
  });

  const handleFormSubmit = form.handleSubmit((data) => {
    onSubmit({
      code: data.code,
      name: data.name,
      description: data.description,
      type: data.type,
      startDate: data.startDate.toISOString(),
      endDate: data.endDate.toISOString(),
      storeIds: data.storeIds,
      rules: data.rules.map((r) => ({
        targetType: r.targetType,
        targetId: r.targetId,
        discountPercent: r.discountPercent,
        discountAmount: r.discountAmount,
        buyQuantity: r.buyQuantity,
        getQuantity: r.getQuantity,
        bundlePrice: r.bundlePrice,
      })),
    });
  });

  const loadStoreOptions = async (input: string) => {
    const res = await apiClient.get('/stores', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const loadProductOptions = async (input: string) => {
    const products = await productApi.search(input);
    return products.map((p) => ({ value: p.id, label: `${p.code} — ${p.name}` }));
  };

  const loadCategoryOptions = async (input: string) => {
    const res = await apiClient.get('/categories', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', 'name');
  };

  const addRule = () => {
    append({
      targetType: TargetType.Product,
      targetId: '',
      targetName: '',
      discountPercent: undefined,
      discountAmount: undefined,
      buyQuantity: undefined,
      getQuantity: undefined,
      bundlePrice: undefined,
    });
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Temel Bilgiler</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Kod" required error={form.formState.errors.code?.message}>
              <input
                {...form.register('code')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="PROMO001"
              />
            </FormField>
            <FormField label="İsim" required error={form.formState.errors.name?.message}>
              <input
                {...form.register('name')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Promosyon adı"
              />
            </FormField>
          </div>
          <FormField label="Açıklama">
            <textarea
              {...form.register('description')}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Promosyon açıklaması"
            />
          </FormField>
          <FormField label="Tip" required error={form.formState.errors.type?.message}>
            <SearchableSelect
              options={PROMOTION_TYPE_OPTIONS}
              value={PROMOTION_TYPE_OPTIONS.find((o) => o.value === String(watchType)) ?? null}
              onChange={(option) => form.setValue('type', Number(option?.value) as PromotionType, { shouldValidate: true })}
              placeholder="Promosyon tipi seçiniz..."
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Başlangıç Tarihi" required error={form.formState.errors.startDate?.message}>
              <DatePicker
                value={form.watch('startDate')}
                onChange={(date) => form.setValue('startDate', date!, { shouldValidate: true })}
              />
            </FormField>
            <FormField label="Bitiş Tarihi" required error={form.formState.errors.endDate?.message}>
              <DatePicker
                value={form.watch('endDate')}
                onChange={(date) => form.setValue('endDate', date!, { shouldValidate: true })}
              />
            </FormField>
          </div>
        </CardContent>
      </Card>

      {/* Store Scope */}
      <Card>
        <CardHeader>
          <CardTitle>Mağaza Kapsamı</CardTitle>
        </CardHeader>
        <CardContent>
          <FormField label="Mağazalar" description="Boş bırakılırsa tüm mağazalarda geçerli olur">
            <AsyncSelect
              loadOptions={loadStoreOptions}
              value={selectedStores.length > 0 ? selectedStores[selectedStores.length - 1] : null}
              onChange={(option) => {
                if (option && !selectedStores.find((s) => s.value === option.value)) {
                  const updated = [...selectedStores, option];
                  setSelectedStores(updated);
                  form.setValue('storeIds', updated.map((s) => s.value));
                }
              }}
              placeholder="Mağaza ara ve ekle..."
            />
          </FormField>
          {selectedStores.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedStores.map((store) => (
                <span
                  key={store.value}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                >
                  {store.label}
                  <button
                    type="button"
                    className="ml-1 text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      const updated = selectedStores.filter((s) => s.value !== store.value);
                      setSelectedStores(updated);
                      form.setValue('storeIds', updated.map((s) => s.value));
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rules */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Kurallar</CardTitle>
          <Button type="button" size="sm" onClick={addRule}>
            <Plus className="mr-2 h-4 w-4" />
            Kural Ekle
          </Button>
        </CardHeader>
        <CardContent>
          {form.formState.errors.rules?.message && (
            <p className="mb-4 text-sm text-destructive">{form.formState.errors.rules.message}</p>
          )}
          {fields.length === 0 ? (
            <p className="text-sm text-muted-foreground">Henüz kural eklenmemiş.</p>
          ) : (
            <div className="space-y-4">
              {fields.map((field, index) => (
                <RuleRow
                  key={field.id}
                  index={index}
                  form={form}
                  promotionType={watchType}
                  loadProductOptions={loadProductOptions}
                  loadCategoryOptions={loadCategoryOptions}
                  onRemove={() => remove(index)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <FormActions
        onSave={handleFormSubmit}
        onCancel={onCancel}
        isLoading={isLoading}
        isDirty={form.formState.isDirty}
      />
    </form>
  );
}

interface RuleRowProps {
  index: number;
  form: ReturnType<typeof useForm<FormData>>;
  promotionType: PromotionType;
  loadProductOptions: (input: string) => Promise<{ value: string; label: string }[]>;
  loadCategoryOptions: (input: string) => Promise<{ value: string; label: string }[]>;
  onRemove: () => void;
}

function RuleRow({ index, form, promotionType, loadProductOptions, loadCategoryOptions, onRemove }: RuleRowProps) {
  const targetType = form.watch(`rules.${index}.targetType`);
  const [selectedTarget, setSelectedTarget] = useState<{ value: string; label: string } | null>(() => {
    const id = form.getValues(`rules.${index}.targetId`);
    const name = form.getValues(`rules.${index}.targetName`);
    return id && name ? { value: id, label: name } : null;
  });

  return (
    <div className="rounded-lg border p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-medium">Kural {index + 1}</span>
        <Button type="button" variant="ghost" size="icon" onClick={onRemove}>
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <FormField label="Hedef Tipi" required>
          <SearchableSelect
            options={TARGET_TYPE_OPTIONS}
            value={TARGET_TYPE_OPTIONS.find((o) => o.value === String(targetType)) ?? null}
            onChange={(option) => {
              form.setValue(`rules.${index}.targetType`, Number(option?.value) ?? TargetType.Product);
              form.setValue(`rules.${index}.targetId`, '');
              form.setValue(`rules.${index}.targetName`, '');
              setSelectedTarget(null);
            }}
            placeholder="Tip seçiniz..."
          />
        </FormField>
        <FormField
          label={targetType === TargetType.Product ? 'Ürün' : 'Kategori'}
          required
          error={form.formState.errors.rules?.[index]?.targetId?.message}
        >
          <AsyncSelect
            loadOptions={targetType === TargetType.Product ? loadProductOptions : loadCategoryOptions}
            value={selectedTarget}
            onChange={(option) => {
              setSelectedTarget(option);
              form.setValue(`rules.${index}.targetId`, option?.value ?? '', { shouldValidate: true });
              form.setValue(`rules.${index}.targetName`, option?.label ?? '');
            }}
            placeholder={targetType === TargetType.Product ? 'Ürün ara...' : 'Kategori ara...'}
          />
        </FormField>
        {/* Dynamic fields based on promotion type */}
        {(promotionType === PromotionType.PercentageDiscount ||
          promotionType === PromotionType.SecondItemDiscount) && (
          <FormField label="İndirim %">
            <input
              type="number"
              step="0.01"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.watch(`rules.${index}.discountPercent`) ?? ''}
              onChange={(e) => form.setValue(`rules.${index}.discountPercent`, e.target.value ? Number(e.target.value) : undefined)}
              placeholder="10"
            />
          </FormField>
        )}
        {promotionType === PromotionType.AmountDiscount && (
          <FormField label="İndirim Tutarı">
            <CurrencyInput
              value={form.watch(`rules.${index}.discountAmount`)}
              onChange={(val) => form.setValue(`rules.${index}.discountAmount`, val)}
            />
          </FormField>
        )}
        {promotionType === PromotionType.BuyXGetYFree && (
          <>
            <FormField label="Al (X)">
              <input
                type="number"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.watch(`rules.${index}.buyQuantity`) ?? ''}
                onChange={(e) => form.setValue(`rules.${index}.buyQuantity`, e.target.value ? Number(e.target.value) : undefined)}
                placeholder="3"
              />
            </FormField>
            <FormField label="Bedava (Y)">
              <input
                type="number"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.watch(`rules.${index}.getQuantity`) ?? ''}
                onChange={(e) => form.setValue(`rules.${index}.getQuantity`, e.target.value ? Number(e.target.value) : undefined)}
                placeholder="1"
              />
            </FormField>
          </>
        )}
        {promotionType === PromotionType.BundlePrice && (
          <FormField label="Paket Fiyat">
            <CurrencyInput
              value={form.watch(`rules.${index}.bundlePrice`)}
              onChange={(val) => form.setValue(`rules.${index}.bundlePrice`, val)}
            />
          </FormField>
        )}
      </div>
    </div>
  );
}
