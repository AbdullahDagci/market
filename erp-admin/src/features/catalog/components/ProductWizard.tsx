import { useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { MultiStepForm } from '../../../components/form/MultiStepForm';
import { FormField } from '../../../components/form/FormField';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Card, CardContent } from '../../../components/ui/card';
import { ProductType, CostingMethod, ExpiryAction, BarcodeType } from '../types/product';
import type { CreateProductRequest } from '../types/product';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { categoryApi } from '../api/categoryApi';
import { brandApi } from '../api/brandApi';
import { unitApi } from '../api/unitApi';
import { taxProfileApi } from '../api/taxProfileApi';
import { productApi } from '../api/productApi';
import apiClient from '../../../lib/api/client';
import { toSelectOptions } from '../../../lib/api/helpers';

const productSchema = z.object({
  // Step 1 - Temel Bilgiler
  name: z.string().min(1, 'Ürün adı zorunludur'),
  sku: z.string().min(1, 'Ürün kodu zorunludur'),
  description: z.string().optional().or(z.literal('')),
  type: z.string().min(1, 'Ürün tipi zorunludur'),
  categoryId: z.string().optional().or(z.literal('')),
  brandId: z.string().optional().or(z.literal('')),
  unitId: z.string().min(1, 'Birim zorunludur'),
  taxProfileId: z.string().optional().or(z.literal('')),
  // Step 2 - Stok Politikası
  minStock: z.coerce.number().min(0).optional(),
  maxStock: z.coerce.number().min(0).optional(),
  reorderPoint: z.coerce.number().min(0).optional(),
  costingMethod: z.string().optional().or(z.literal('')),
  trackLot: z.boolean().optional(),
  trackExpiry: z.boolean().optional(),
  shelfLifeDays: z.coerce.number().min(0).optional(),
  expiryAction: z.string().optional().or(z.literal('')),
  // Step 3 - Barkodlar
  barcodes: z.array(z.object({
    barcode: z.string().min(1),
    type: z.string().min(1),
    isDefault: z.boolean(),
    unitId: z.string().optional().or(z.literal('')),
    quantity: z.coerce.number().min(1).default(1),
  })).optional(),
  // Step 4 - Birim Dönüşümleri
  unitConversions: z.array(z.object({
    fromUnit: z.string(),
    toUnit: z.string(),
    multiplier: z.coerce.number().min(0),
  })).optional(),
  // Step 5 - Tedarikçiler
  supplierIds: z.array(z.object({
    supplierId: z.string(),
    price: z.coerce.number().min(0),
    leadTimeDays: z.coerce.number().min(0),
  })).optional(),
  // Step 7 - Etiketler
  tags: z.array(z.string()).optional(),
  // Fiyatlar
  purchasePrice: z.coerce.number().min(0).optional(),
  salePrice: z.coerce.number().min(0).optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductWizardProps {
  mode?: 'create' | 'edit';
  initialData?: any;
  onSubmit: (data: CreateProductRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const productTypeOptions: SelectOption[] = [
  { value: ProductType.Standard, label: 'Standart' },
  { value: ProductType.Variant, label: 'Varyantlı' },
  { value: ProductType.Bundle, label: 'Paket' },
];

const costingMethodOptions: SelectOption[] = [
  { value: CostingMethod.FIFO, label: 'FIFO (İlk Giren İlk Çıkar)' },
  { value: CostingMethod.WeightedAverage, label: 'Ağırlıklı Ortalama' },
];

const expiryActionOptions: SelectOption[] = [
  { value: ExpiryAction.Warn, label: 'Uyar' },
  { value: ExpiryAction.Block, label: 'Engelle' },
  { value: ExpiryAction.Discount, label: 'İndirim Uygula' },
];

const barcodeTypeOptions: SelectOption[] = [
  { value: BarcodeType.EAN13, label: 'EAN-13' },
  { value: BarcodeType.EAN8, label: 'EAN-8' },
  { value: BarcodeType.Code128, label: 'Code 128' },
  { value: BarcodeType.UPC, label: 'UPC' },
  { value: BarcodeType.Internal, label: 'Dahili' },
];

export function ProductWizard({ mode = 'create', initialData, onSubmit, onCancel, isLoading }: ProductWizardProps) {
  const isEdit = mode === 'edit';
  const [categoryOption, setCategoryOption] = useState<SelectOption | null>(
    initialData?.categoryId ? { value: initialData.categoryId, label: initialData.categoryName || '' } : null
  );
  const [brandOption, setBrandOption] = useState<SelectOption | null>(
    initialData?.brandId ? { value: initialData.brandId, label: initialData.brandName || '' } : null
  );
  const [tagInput, setTagInput] = useState('');

  const form = useForm<ProductFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(productSchema) as any,
    defaultValues: initialData ? {
      name: initialData.name || '',
      sku: initialData.code || '',
      description: initialData.description || '',
      type: initialData.productType?.toLowerCase() || ProductType.Standard,
      categoryId: initialData.categoryId || '',
      brandId: initialData.brandId || '',
      unitId: initialData.primaryUnitId || '',
      taxProfileId: initialData.taxProfileId || '',
      costingMethod: initialData.stockPolicy?.costingMethod || CostingMethod.WeightedAverage,
      trackLot: initialData.stockPolicy?.lotTrackingRequired || false,
      trackExpiry: initialData.stockPolicy?.expiryTrackingRequired || false,
      expiryAction: initialData.stockPolicy?.expiryAction || '',
      shelfLifeDays: initialData.stockPolicy?.shelfLifeDays || 0,
      minStock: initialData.stockPolicy?.minStockLevel || 0,
      maxStock: initialData.stockPolicy?.maxStockLevel || 0,
      reorderPoint: initialData.stockPolicy?.reorderPoint || 0,
      barcodes: (initialData.barcodes || []).map((b: any) => ({
        barcode: b.barcode || '',
        type: b.barcodeType || b.type || BarcodeType.EAN13,
        isDefault: b.isDefault || false,
        unitId: b.unitId || '',
        quantity: b.quantity || 1,
      })),
      tags: initialData.tags?.map((t: any) => t.name || t) || [],
    } : {
      name: '',
      sku: '',
      description: '',
      type: ProductType.Standard,
      categoryId: '',
      brandId: '',
      unitId: '',
      taxProfileId: '',
      minStock: 0,
      maxStock: 0,
      reorderPoint: 0,
      costingMethod: CostingMethod.FIFO,
      trackLot: false,
      trackExpiry: false,
      shelfLifeDays: 0,
      expiryAction: ExpiryAction.Warn,
      barcodes: [],
      unitConversions: [],
      supplierIds: [],
      tags: [],
      purchasePrice: 0,
      salePrice: 0,
    },
  });

  const { register, control, handleSubmit, trigger, watch, setValue, formState: { errors } } = form;

  const { fields: barcodeFields, append: appendBarcode, remove: removeBarcode } = useFieldArray({ control, name: 'barcodes' });
  const { fields: conversionFields, append: appendConversion, remove: removeConversion } = useFieldArray({ control, name: 'unitConversions' });
  const { fields: supplierFields, append: appendSupplier, remove: removeSupplier } = useFieldArray({ control, name: 'supplierIds' });

  const tags = watch('tags') ?? [];
  const trackExpiry = watch('trackExpiry');

  // Birim ve KDV listeleri — az veri, statik yükleme
  const [unitOptions, setUnitOptions] = useState<SelectOption[]>([]);
  const [taxOptions, setTaxOptions] = useState<SelectOption[]>([]);

  useEffect(() => {
    unitApi.getAll({ pageNumber: 1, pageSize: 100 }).then((res) => {
      setUnitOptions(res.items.map((u: any) => ({ value: u.id, label: `${u.name} (${u.symbol})` })));
    }).catch(() => {});
    taxProfileApi.getAll({ pageNumber: 1, pageSize: 100 }).then((res) => {
      setTaxOptions(res.items.map((t: any) => ({ value: t.id, label: t.name })));
    }).catch(() => {});
  }, []);

  // Kategori ve Marka — async arama
  const loadCategories = useCallback(
    async (input: string) => {
      try {
        const cats = await categoryApi.getTree();
        const arr = Array.isArray(cats) ? cats : [];
        return arr
          .filter((c: any) => c.name.toLowerCase().includes(input.toLowerCase()))
          .map((c: any) => ({ value: c.id, label: c.name }));
      } catch { return []; }
    },
    []
  );

  const loadBrands = useCallback(
    async (input: string) => {
      try {
        const res = await brandApi.getAll({ pageNumber: 1, pageSize: 50, search: input });
        return res.items.map((b: any) => ({ value: b.id, label: b.name }));
      } catch { return []; }
    },
    []
  );

  const loadSuppliers = useCallback(
    async (input: string) => {
      try {
        const res = await apiClient.get('/suppliers', { params: { search: input, pageSize: 20 } });
        return toSelectOptions(res, 'id', 'name');
      } catch { return []; }
    },
    []
  );

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setValue('tags', [...tags, tag]);
    }
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    setValue('tags', tags.filter((t) => t !== tag));
  };

  const handleFormSubmit = (values: ProductFormValues) => {
    // Backend Guid bekliyor — boş string/null gönderme, sadece dolu alanları ekle
    // Fallback: form value boşsa initialData'dan al
    const catId = values.categoryId || initialData?.categoryId;
    const unitIdVal = values.unitId || initialData?.primaryUnitId;
    const taxId = values.taxProfileId || initialData?.taxProfileId;
    const brandIdVal = values.brandId || initialData?.brandId;
    const typeVal = values.type || initialData?.productType || 'Standard';

    const body: Record<string, unknown> = {
      name: values.name,
      productType: typeVal.charAt(0).toUpperCase() + typeVal.slice(1), // PascalCase
      isActive: true,
    };
    if (values.description) body.description = values.description;
    if (catId) body.categoryId = catId;
    if (brandIdVal) body.brandId = brandIdVal;
    if (unitIdVal) body.primaryUnitId = unitIdVal;
    if (taxId) body.taxProfileId = taxId;
    console.log('Ürün kaydet body:', JSON.stringify(body, null, 2));
    onSubmit(body as any);
  };

  const steps = [
    {
      title: 'Temel Bilgiler',
      content: (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Ürün Adı" required error={errors.name?.message}>
            <Input {...register('name')} placeholder="Ürün adı" />
          </FormField>
          <FormField label="Ürün Kodu (SKU)" required error={errors.sku?.message}>
            <Input {...register('sku')} placeholder="Ürün kodu" />
          </FormField>
          <FormField label="Ürün Tipi" required error={errors.type?.message}>
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={productTypeOptions}
                  value={productTypeOptions.find((o) => o.value === field.value) ?? null}
                  onChange={(opt) => field.onChange(opt?.value ?? ProductType.Standard)}
                  placeholder="Tip seçiniz"
                  isClearable={false}
                />
              )}
            />
          </FormField>
          <FormField label="Kategori" error={errors.categoryId?.message}>
            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => (
                <AsyncSelect
                  loadOptions={loadCategories}
                  value={categoryOption}
                  onChange={(opt) => {
                    setCategoryOption(opt);
                    field.onChange(opt?.value ?? '');
                  }}
                  placeholder="Kategori ara..."
                />
              )}
            />
          </FormField>
          <FormField label="Marka" error={errors.brandId?.message}>
            <Controller
              name="brandId"
              control={control}
              render={({ field }) => (
                <AsyncSelect
                  loadOptions={loadBrands}
                  value={brandOption}
                  onChange={(opt) => {
                    setBrandOption(opt);
                    field.onChange(opt?.value ?? '');
                  }}
                  placeholder="Marka ara..."
                />
              )}
            />
          </FormField>
          <FormField label="Birim" required error={errors.unitId?.message}>
            <Controller
              name="unitId"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={unitOptions}
                  value={unitOptions.find((o) => o.value === field.value) ?? null}
                  onChange={(opt) => field.onChange(opt?.value ?? '')}
                  placeholder="Birim seçiniz"
                />
              )}
            />
          </FormField>
          <FormField label="Vergi Profili" required error={errors.taxProfileId?.message}>
            <Controller
              name="taxProfileId"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={taxOptions}
                  value={taxOptions.find((o) => o.value === field.value) ?? null}
                  onChange={(opt) => field.onChange(opt?.value ?? '')}
                  placeholder="Vergi profili seçiniz"
                />
              )}
            />
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Açıklama" error={errors.description?.message}>
              <textarea
                {...register('description')}
                placeholder="Ürün açıklaması..."
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </FormField>
          </div>
        </div>
      ),
      validate: () => trigger(['name', 'sku', 'type', 'unitId']),
    },
    {
      title: 'Stok Politikası',
      content: (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Minimum Stok">
            <Input {...register('minStock')} type="number" />
          </FormField>
          <FormField label="Maksimum Stok">
            <Input {...register('maxStock')} type="number" />
          </FormField>
          <FormField label="Yeniden Sipariş Noktası">
            <Input {...register('reorderPoint')} type="number" />
          </FormField>
          <FormField label="Maliyet Metodu">
            <Controller
              name="costingMethod"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={costingMethodOptions}
                  value={costingMethodOptions.find((o) => o.value === field.value) ?? null}
                  onChange={(opt) => field.onChange(opt?.value)}
                  isClearable={false}
                />
              )}
            />
          </FormField>
          <div className="flex flex-col gap-3 md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('trackLot')} className="rounded border-input" />
              Lot takibi yapılsın
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('trackExpiry')} className="rounded border-input" />
              Son kullanma tarihi (SKT) takibi yapılsın
            </label>
          </div>
          {trackExpiry && (
            <>
              <FormField label="Raf Ömrü (Gün)">
                <Input {...register('shelfLifeDays')} type="number" />
              </FormField>
              <FormField label="SKT Aksiyonu">
                <Controller
                  name="expiryAction"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      options={expiryActionOptions}
                      value={expiryActionOptions.find((o) => o.value === field.value) ?? null}
                      onChange={(opt) => field.onChange(opt?.value)}
                      isClearable={false}
                    />
                  )}
                />
              </FormField>
            </>
          )}
          <FormField label="Alış Fiyatı (₺)">
            <Input {...register('purchasePrice')} type="number" step="0.01" />
          </FormField>
          <FormField label="Satış Fiyatı (₺)">
            <Input {...register('salePrice')} type="number" step="0.01" />
          </FormField>
        </div>
      ),
    },
    {
      title: 'Barkodlar',
      content: (
        <div className="space-y-4">
          {barcodeFields.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Barkod</th>
                    <th className="pb-2 font-medium">Tip</th>
                    <th className="pb-2 font-medium">Birim</th>
                    <th className="pb-2 font-medium w-24">Miktar</th>
                    <th className="pb-2 font-medium">Varsayılan</th>
                    <th className="pb-2 w-10" />
                  </tr>
                </thead>
                <tbody>
                  {barcodeFields.map((field, index) => (
                    <tr key={field.id} className="border-b">
                      <td className="py-2 pr-2">
                        <Input {...register(`barcodes.${index}.barcode`)} className="h-8" placeholder="Barkod numarası" />
                      </td>
                      <td className="py-2 pr-2">
                        <Controller
                          name={`barcodes.${index}.type`}
                          control={control}
                          render={({ field: f }) => (
                            <SearchableSelect
                              options={barcodeTypeOptions}
                              value={barcodeTypeOptions.find((o) => o.value === f.value) ?? null}
                              onChange={(opt) => f.onChange(opt?.value)}
                              isClearable={false}
                            />
                          )}
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <Controller
                          name={`barcodes.${index}.unitId`}
                          control={control}
                          render={({ field: f }) => (
                            <SearchableSelect
                              options={unitOptions}
                              value={unitOptions.find((o) => o.value === f.value) ?? null}
                              onChange={(opt) => f.onChange(opt?.value ?? '')}
                              placeholder="Birim"
                            />
                          )}
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <Input
                          type="number"
                          min={1}
                          step={1}
                          {...register(`barcodes.${index}.quantity`, { valueAsNumber: true })}
                          className="h-8 w-24"
                          placeholder="1"
                        />
                      </td>
                      <td className="py-2 pr-2 text-center">
                        <input type="checkbox" {...register(`barcodes.${index}.isDefault`)} className="rounded border-input" />
                      </td>
                      <td className="py-2">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => removeBarcode(index)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-xs text-muted-foreground">Farklı birimlere farklı barkodlar atayabilirsiniz. Örn: Adet barkodu (miktar: 1), Koli barkodu (miktar: 10)</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendBarcode({ barcode: '', type: BarcodeType.EAN13, isDefault: barcodeFields.length === 0, unitId: '', quantity: 1 })}
          >
            <Plus className="mr-2 h-4 w-4" />
            Barkod Ekle
          </Button>
        </div>
      ),
    },
    {
      title: 'Birim Dönüşümleri',
      content: (
        <div className="space-y-4">
          {conversionFields.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Kaynak Birim</th>
                    <th className="pb-2 font-medium">Hedef Birim</th>
                    <th className="pb-2 font-medium">Çarpan</th>
                    <th className="pb-2 w-10" />
                  </tr>
                </thead>
                <tbody>
                  {conversionFields.map((field, index) => (
                    <tr key={field.id} className="border-b">
                      <td className="py-2 pr-2">
                        <Controller
                          name={`unitConversions.${index}.fromUnit`}
                          control={control}
                          render={({ field: f }) => (
                            <SearchableSelect
                              options={unitOptions}
                              value={unitOptions.find((o) => o.value === f.value) ?? null}
                              onChange={(opt) => f.onChange(opt?.value ?? '')}
                              placeholder="Kaynak birim"
                            />
                          )}
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <Controller
                          name={`unitConversions.${index}.toUnit`}
                          control={control}
                          render={({ field: f }) => (
                            <SearchableSelect
                              options={unitOptions}
                              value={unitOptions.find((o) => o.value === f.value) ?? null}
                              onChange={(opt) => f.onChange(opt?.value ?? '')}
                              placeholder="Hedef birim"
                            />
                          )}
                        />
                      </td>
                      <td className="py-2 pr-2"><Input {...register(`unitConversions.${index}.multiplier`)} type="number" step="0.001" className="h-8" placeholder="Çarpan" /></td>
                      <td className="py-2">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => removeConversion(index)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendConversion({ fromUnit: '', toUnit: '', multiplier: 1 })}
          >
            <Plus className="mr-2 h-4 w-4" />
            Dönüşüm Ekle
          </Button>
        </div>
      ),
    },
    {
      title: 'Tedarikçiler',
      content: (
        <div className="space-y-4">
          {supplierFields.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Tedarikçi</th>
                    <th className="pb-2 font-medium">Fiyat (₺)</th>
                    <th className="pb-2 font-medium">Teslim Süresi (Gün)</th>
                    <th className="pb-2 w-10" />
                  </tr>
                </thead>
                <tbody>
                  {supplierFields.map((field, index) => (
                    <tr key={field.id} className="border-b">
                      <td className="py-2">
                        <Controller
                          name={`supplierIds.${index}.supplierId`}
                          control={control}
                          render={({ field: f }) => (
                            <AsyncSelect
                              loadOptions={loadSuppliers}
                              value={f.value ? { value: f.value, label: f.value } : null}
                              onChange={(opt) => f.onChange(opt?.value ?? '')}
                              placeholder="Tedarikçi ara..."
                            />
                          )}
                        />
                      </td>
                      <td className="py-2"><Input {...register(`supplierIds.${index}.price`)} type="number" step="0.01" className="h-8" /></td>
                      <td className="py-2"><Input {...register(`supplierIds.${index}.leadTimeDays`)} type="number" className="h-8" /></td>
                      <td className="py-2">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => removeSupplier(index)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendSupplier({ supplierId: '', price: 0, leadTimeDays: 1 })}
          >
            <Plus className="mr-2 h-4 w-4" />
            Tedarikçi Ekle
          </Button>
        </div>
      ),
    },
    {
      title: 'Depolama Kuralları',
      content: (
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-muted-foreground">Depolama kuralları ileride eklenecektir.</p>
        </div>
      ),
    },
    {
      title: 'Etiketler',
      content: (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="Etiket yazıp Enter'a basın"
              className="max-w-xs"
            />
            <Button type="button" variant="outline" size="sm" onClick={addTag}>
              Ekle
            </Button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="ml-1 text-xs hover:text-destructive">
                    &times;
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Özet',
      content: (
        <SummaryStep watch={watch} categoryOption={categoryOption} brandOption={brandOption} unitOptions={unitOptions} taxOptions={taxOptions} />
      ),
    },
  ];

  return (
    <MultiStepForm
      steps={steps}
      onComplete={handleSubmit(handleFormSubmit, (validationErrors) => {
        console.error('Ürün form validation hataları:', validationErrors);
        const firstKey = Object.keys(validationErrors)[0];
        const firstError = validationErrors[firstKey as keyof typeof validationErrors] as any;
        const msg = firstError?.message || firstError?.root?.message || 'Form doğrulama hatası';
        toast.error(String(msg));
      })}
      onCancel={onCancel}
      completeButtonLabel={isLoading ? 'Kaydediliyor...' : 'Kaydet'}
    />
  );
}

function SummaryStep({
  watch,
  categoryOption,
  brandOption,
  unitOptions,
  taxOptions,
}: {
  watch: ReturnType<typeof useForm<ProductFormValues>>['watch'];
  categoryOption: SelectOption | null;
  brandOption: SelectOption | null;
  unitOptions: SelectOption[];
  taxOptions: SelectOption[];
}) {
  const values = watch();

  const PRODUCT_TYPE_LABELS: Record<string, string> = {
    [ProductType.Standard]: 'Standart',
    [ProductType.Variant]: 'Varyantlı',
    [ProductType.Bundle]: 'Paket',
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card>
        <CardContent className="pt-4">
          <h4 className="mb-3 font-medium">Temel Bilgiler</h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Ad:</dt><dd>{values.name || '-'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Kod:</dt><dd>{values.sku || '-'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Tip:</dt><dd>{PRODUCT_TYPE_LABELS[values.type] ?? '-'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Kategori:</dt><dd>{categoryOption?.label || '-'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Marka:</dt><dd>{brandOption?.label || '-'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Birim:</dt><dd>{unitOptions.find(o => o.value === values.unitId)?.label || '-'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Vergi Profili:</dt><dd>{taxOptions.find(o => o.value === values.taxProfileId)?.label || '-'}</dd></div>
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-4">
          <h4 className="mb-3 font-medium">Stok & Fiyat</h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Min Stok:</dt><dd>{values.minStock}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Max Stok:</dt><dd>{values.maxStock}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Yeniden Sipariş:</dt><dd>{values.reorderPoint}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Lot Takibi:</dt><dd>{values.trackLot ? 'Evet' : 'Hayır'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">SKT Takibi:</dt><dd>{values.trackExpiry ? 'Evet' : 'Hayır'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Alış Fiyatı:</dt><dd>₺{values.purchasePrice}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Satış Fiyatı:</dt><dd>₺{values.salePrice}</dd></div>
          </dl>
        </CardContent>
      </Card>
      {(values.barcodes?.length ?? 0) > 0 && (
        <Card className="md:col-span-2">
          <CardContent className="pt-4">
            <h4 className="mb-3 font-medium">Barkodlar ({values.barcodes?.length})</h4>
            <div className="flex flex-wrap gap-2">
              {values.barcodes?.map((b, i) => (
                <Badge key={i} variant={b.isDefault ? 'default' : 'secondary'}>
                  {b.barcode} ({b.type})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      {(values.tags?.length ?? 0) > 0 && (
        <Card className="md:col-span-2">
          <CardContent className="pt-4">
            <h4 className="mb-3 font-medium">Etiketler</h4>
            <div className="flex flex-wrap gap-2">
              {values.tags?.map((tag) => (
                <Badge key={tag} variant="secondary">{tag}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
