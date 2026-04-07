// @ts-nocheck
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus, Trash2, Hash, Box, Barcode, Truck, Save, ArrowLeft, Package,
  Settings2, CheckCircle2, XCircle, AlertTriangle, BarChart3,
} from 'lucide-react';
import ProductAnalyticsTab from '../components/ProductAnalyticsTab';
import toast from 'react-hot-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { FormField } from '../../../components/form/FormField';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { AsyncSelect } from '../../../components/form/AsyncSelect';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import type { SelectOption } from '../../../components/form/SearchableSelect';
import { useProduct, useUpdateProduct } from '../hooks/useProducts';
import { categoryApi } from '../api/categoryApi';
import { brandApi } from '../api/brandApi';
import { unitApi } from '../api/unitApi';
import { taxProfileApi } from '../api/taxProfileApi';
import { toSelectOptions } from '../../../lib/api/helpers';
import apiClient from '../../../lib/api/client';


// ─── Schemas ───
const infoSchema = z.object({
  name: z.string().min(1, 'Zorunlu'),
  description: z.string().optional().or(z.literal('')),
  categoryId: z.string().optional().or(z.literal('')),
  brandId: z.string().optional().or(z.literal('')),
  primaryUnitId: z.string().optional().or(z.literal('')),
  taxProfileId: z.string().optional().or(z.literal('')),
});

const stockSchema = z.object({
  costingMethod: z.string().optional(),
  lotTrackingRequired: z.boolean().optional(),
  expiryTrackingRequired: z.boolean().optional(),
  negativeStockAllowed: z.boolean().optional(),
  minStockLevel: z.coerce.number().min(0).optional(),
  maxStockLevel: z.coerce.number().min(0).optional(),
  reorderPoint: z.coerce.number().min(0).optional(),
  reorderQuantity: z.coerce.number().min(0).optional(),
  shelfLifeDays: z.coerce.number().min(0).optional(),
  shelfLifeWarningDays: z.coerce.number().min(0).optional(),
  expiryAction: z.string().optional(),
  leadTimeDays: z.coerce.number().min(0).optional(),
});

const costingOptions: SelectOption[] = [
  { value: 'WeightedAverage', label: 'Agirlikli Ortalama' },
  { value: 'FIFO', label: 'FIFO (Ilk Giren Ilk Cikar)' },
  { value: 'LastCost', label: 'Son Maliyet' },
];

const expiryActionOptions: SelectOption[] = [
  { value: 'None', label: 'Islem Yapma' },
  { value: 'Block', label: 'Satisi Engelle' },
  { value: 'Warn', label: 'Uyari Ver' },
  { value: 'AutoDiscount', label: 'Otomatik Indirim' },
  { value: 'AutoWaste', label: 'Otomatik Fire' },
];

const barcodeTypeOptions: SelectOption[] = [
  { value: '0', label: 'EAN-13' },
  { value: '1', label: 'EAN-8' },
  { value: '2', label: 'UPC' },
  { value: '3', label: 'Code 128' },
  { value: '4', label: 'Dahili' },
];

const costingMethodMap: Record<string, number> = { WeightedAverage: 0, FIFO: 1, LastCost: 2 };
const expiryActionMap: Record<string, number> = { None: 0, Warn: 1, Block: 2, AutoDiscount: 3, AutoWaste: 4 };

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, refetch } = useProduct(id!);
  const updateMutation = useUpdateProduct(id!);

  const [unitOptions, setUnitOptions] = useState<SelectOption[]>([]);
  const [taxOptions, setTaxOptions] = useState<SelectOption[]>([]);
  const [categoryOption, setCategoryOption] = useState<SelectOption | null>(null);
  const [brandOption, setBrandOption] = useState<SelectOption | null>(null);
  const [deleteBarcode, setDeleteBarcode] = useState<string | null>(null);
  const [deleteSupplier, setDeleteSupplier] = useState<string | null>(null);

  const infoForm = useForm({ resolver: zodResolver(infoSchema) });
  const stockForm = useForm({ resolver: zodResolver(stockSchema) });

  const [newBarcode, setNewBarcode] = useState('');
  const [newBarcodeType, setNewBarcodeType] = useState<SelectOption | null>({ value: '0', label: 'EAN-13' });
  const [newBarcodeUnit, setNewBarcodeUnit] = useState<SelectOption | null>(null);
  const [newBarcodeQty, setNewBarcodeQty] = useState(1);

  const [newSupplierOpt, setNewSupplierOpt] = useState<SelectOption | null>(null);
  const [newSupplierMinOrder, setNewSupplierMinOrder] = useState(0);
  const [newSupplierLead, setNewSupplierLead] = useState(7);

  useEffect(() => {
    unitApi.getAll({ pageNumber: 1, pageSize: 100 }).then((res) => {
      setUnitOptions(res.items.map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})` })));
    }).catch(() => {});
    taxProfileApi.getAll({ pageNumber: 1, pageSize: 100 }).then((res) => {
      setTaxOptions(res.items.map((t) => ({ value: t.id, label: t.name })));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!product) return;
    infoForm.reset({
      name: product.name ?? '', description: product.description ?? '',
      categoryId: product.categoryId ?? '', brandId: product.brandId ?? '',
      primaryUnitId: product.primaryUnitId ?? '', taxProfileId: product.taxProfileId ?? '',
    });
    if (product.categoryId) setCategoryOption({ value: product.categoryId, label: product.categoryName ?? '' });
    if (product.brandId) setBrandOption({ value: product.brandId, label: product.brandName ?? '' });
    const sp = product.stockPolicy;
    stockForm.reset({
      costingMethod: sp?.costingMethod ?? 'WeightedAverage',
      lotTrackingRequired: sp?.lotTrackingRequired ?? false,
      expiryTrackingRequired: sp?.expiryTrackingRequired ?? false,
      negativeStockAllowed: sp?.negativeStockAllowed ?? false,
      minStockLevel: sp?.minStockLevel ?? 0, maxStockLevel: sp?.maxStockLevel ?? 0,
      reorderPoint: sp?.reorderPoint ?? 0, reorderQuantity: sp?.reorderQuantity ?? 0,
      shelfLifeDays: sp?.shelfLifeDays ?? 0, shelfLifeWarningDays: sp?.shelfLifeWarningDays ?? 0,
      expiryAction: sp?.expiryAction ?? 'None', leadTimeDays: sp?.leadTimeDays ?? 0,
    });
  }, [product]);

  const loadCategories = useCallback(async (input: string) => {
    try {
      const cats = await categoryApi.getTree();
      return (Array.isArray(cats) ? cats : []).filter((c) => c.name.toLowerCase().includes(input.toLowerCase())).map((c) => ({ value: c.id, label: c.name }));
    } catch { return []; }
  }, []);

  const loadBrands = useCallback(async (input: string) => {
    try {
      const res = await brandApi.getAll({ pageNumber: 1, pageSize: 50, search: input });
      return res.items.map((b) => ({ value: b.id, label: b.name }));
    } catch { return []; }
  }, []);

  const loadSuppliers = useCallback(async (input: string) => {
    const res = await apiClient.get('/suppliers', { params: { search: input, pageSize: 20 } });
    return toSelectOptions(res, 'id', (s) => `${s.code} - ${s.name}`);
  }, []);

  // ─── Actions ───
  const saveInfo = (values: any) => {
    const body: any = { name: values.name, productType: product?.productType ?? 'Standard', isActive: true };
    if (values.description) body.description = values.description;
    body.categoryId = values.categoryId || product?.categoryId;
    if (values.brandId) body.brandId = values.brandId;
    body.primaryUnitId = values.primaryUnitId || product?.primaryUnitId;
    if (values.taxProfileId) body.taxProfileId = values.taxProfileId;
    updateMutation.mutate(body, { onSuccess: () => { toast.success('Kaydedildi'); refetch(); } });
  };

  const saveStockPolicy = async (values: any) => {
    try {
      await apiClient.put(`/products/${id}/stock-policy`, {
        ...values,
        costingMethod: costingMethodMap[values.costingMethod] ?? 0,
        expiryAction: expiryActionMap[values.expiryAction] ?? 0,
        leadTimeDays: values.leadTimeDays ?? 0,
      });
      toast.success('Stok politikasi kaydedildi');
      refetch();
    } catch { toast.error('Stok politikasi kaydedilemedi'); }
  };

  const addBarcode = async () => {
    if (!newBarcode.trim()) { toast.error('Barkod numarasi giriniz'); return; }
    try {
      await apiClient.post(`/products/${id}/barcodes`, {
        barcode: newBarcode.trim(), barcodeType: Number(newBarcodeType?.value ?? 0),
        isDefault: (product?.barcodes?.length ?? 0) === 0,
        unitId: newBarcodeUnit?.value || null, quantity: newBarcodeQty,
      });
      toast.success('Barkod eklendi');
      setNewBarcode('');
      refetch();
    } catch { toast.error('Barkod eklenemedi'); }
  };

  const removeBarcode = async () => {
    if (!deleteBarcode) return;
    try { await apiClient.delete(`/products/${id}/barcodes/${deleteBarcode}`); toast.success('Silindi'); setDeleteBarcode(null); refetch(); }
    catch { toast.error('Silinemedi'); }
  };

  const addSupplier = async () => {
    if (!newSupplierOpt) { toast.error('Tedarikci seciniz'); return; }
    try {
      await apiClient.post(`/products/${id}/suppliers`, {
        supplierId: newSupplierOpt.value, minOrderQuantity: newSupplierMinOrder,
        leadTimeDays: newSupplierLead, isPreferred: (product?.suppliers?.length ?? 0) === 0,
      });
      toast.success('Tedarikci eklendi');
      setNewSupplierOpt(null); setNewSupplierMinOrder(0);
      refetch();
    } catch { toast.error('Tedarikci eklenemedi'); }
  };

  const removeSupplier = async () => {
    if (!deleteSupplier) return;
    try { await apiClient.delete(`/products/${id}/suppliers/${deleteSupplier}`); toast.success('Kaldirildi'); setDeleteSupplier(null); refetch(); }
    catch { toast.error('Kaldirilamadi'); }
  };

  if (isLoading) return <div className="animate-pulse space-y-4"><div className="h-8 w-48 rounded bg-muted" /><div className="h-[600px] rounded-lg bg-muted" /></div>;
  if (!product) return <div className="py-20 text-center text-muted-foreground">Urun bulunamadi</div>;

  const productTypeBadge = {
    Standard: { label: 'Standart', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' },
    Weighted: { label: 'Tartili', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' },
    Variant: { label: 'Varyantli', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' },
    Bundle: { label: 'Paket', color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300' },
  }[product.productType] ?? { label: product.productType, color: 'bg-gray-100 text-gray-800' };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/catalog/products/${id}`)} className="h-9 w-9 rounded-full">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{product.name}</h1>
              <span className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium ${productTypeBadge.color}`}>
                {productTypeBadge.label}
              </span>
              <Badge variant={product.isActive ? 'default' : 'destructive'} className="text-xs">
                {product.isActive ? 'Aktif' : 'Pasif'}
              </Badge>
            </div>
            <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
              <span className="font-mono font-medium">{product.code}</span>
              {product.categoryName && <><span className="text-muted-foreground/40">|</span><span>{product.categoryName}</span></>}
              {product.brandName && <><span className="text-muted-foreground/40">|</span><span>{product.brandName}</span></>}
              {product.unitName && <><span className="text-muted-foreground/40">|</span><span>{product.unitName} ({product.unitSymbol})</span></>}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="info" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="info" className="gap-2">
            <Hash className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Temel Bilgiler</span>
            <span className="sm:hidden">Bilgi</span>
          </TabsTrigger>
          <TabsTrigger value="stock" className="gap-2">
            <Settings2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Stok Politikasi</span>
            <span className="sm:hidden">Stok</span>
          </TabsTrigger>
          <TabsTrigger value="barcodes" className="gap-2">
            <Barcode className="h-3.5 w-3.5" />
            Barkodlar
            {(product.barcodes?.length ?? 0) > 0 && (
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
                {product.barcodes.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="suppliers" className="gap-2">
            <Truck className="h-3.5 w-3.5" />
            Tedarikciler
            {(product.suppliers?.length ?? 0) > 0 && (
              <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-teal-100 text-[10px] font-bold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                {product.suppliers.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="h-3.5 w-3.5" />
            Analiz
          </TabsTrigger>
        </TabsList>

        {/* ── Tab 1: Temel Bilgiler ── */}
        <TabsContent value="info">
          <Card>
            <CardHeader className="border-b bg-muted/30 px-6 py-4">
              <CardTitle className="text-base font-semibold">Temel Bilgiler</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={infoForm.handleSubmit(saveInfo)} className="space-y-6">
                <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
                  <FormField label="Urun Adi" required error={infoForm.formState.errors.name?.message}>
                    <Input {...infoForm.register('name')} className="h-10" />
                  </FormField>
                  <FormField label="Kategori">
                    <Controller name="categoryId" control={infoForm.control} render={({ field }) => (
                      <AsyncSelect loadOptions={loadCategories} value={categoryOption} onChange={(opt) => { setCategoryOption(opt); field.onChange(opt?.value ?? ''); }} placeholder="Kategori ara..." />
                    )} />
                  </FormField>
                  <FormField label="Marka">
                    <Controller name="brandId" control={infoForm.control} render={({ field }) => (
                      <AsyncSelect loadOptions={loadBrands} value={brandOption} onChange={(opt) => { setBrandOption(opt); field.onChange(opt?.value ?? ''); }} placeholder="Marka ara..." />
                    )} />
                  </FormField>
                  <FormField label="Birim">
                    <Controller name="primaryUnitId" control={infoForm.control} render={({ field }) => (
                      <SearchableSelect options={unitOptions} value={unitOptions.find((o) => o.value === field.value) ?? null} onChange={(opt) => field.onChange(opt?.value ?? '')} placeholder="Birim seciniz" />
                    )} />
                  </FormField>
                  <FormField label="Vergi Profili">
                    <Controller name="taxProfileId" control={infoForm.control} render={({ field }) => (
                      <SearchableSelect options={taxOptions} value={taxOptions.find((o) => o.value === field.value) ?? null} onChange={(opt) => field.onChange(opt?.value ?? '')} placeholder="Vergi profili seciniz" />
                    )} />
                  </FormField>
                </div>
                <FormField label="Aciklama">
                  <textarea {...infoForm.register('description')} rows={3} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </FormField>
                <div className="flex justify-end gap-3 border-t pt-4">
                  <Button type="button" variant="outline" onClick={() => navigate(`/catalog/products/${id}`)}>Iptal</Button>
                  <Button type="submit" disabled={updateMutation.isPending || !infoForm.formState.isDirty} className="gap-2">
                    <Save className="h-4 w-4" />{updateMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Tab 2: Stok Politikasi ── */}
        <TabsContent value="stock">
          <Card>
            <CardHeader className="border-b bg-muted/30 px-6 py-4">
              <CardTitle className="text-base font-semibold">Stok Politikasi</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={stockForm.handleSubmit(saveStockPolicy)} className="space-y-6">
                {/* Maliyet & Takip */}
                <div>
                  <h3 className="mb-3 text-sm font-medium text-muted-foreground uppercase tracking-wider">Maliyet & Takip</h3>
                  <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-3">
                    <FormField label="Maliyet Yontemi">
                      <Controller name="costingMethod" control={stockForm.control} render={({ field }) => (
                        <SearchableSelect options={costingOptions} value={costingOptions.find((o) => o.value === field.value) ?? null} onChange={(opt) => field.onChange(opt?.value ?? '')} isClearable={false} />
                      )} />
                    </FormField>
                    <FormField label="SKT Aksiyonu">
                      <Controller name="expiryAction" control={stockForm.control} render={({ field }) => (
                        <SearchableSelect options={expiryActionOptions} value={expiryActionOptions.find((o) => o.value === field.value) ?? null} onChange={(opt) => field.onChange(opt?.value ?? '')} />
                      )} />
                    </FormField>
                    <FormField label="Temin Suresi (Gun)">
                      <Input type="number" {...stockForm.register('leadTimeDays')} className="h-10" />
                    </FormField>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {[
                      { name: 'lotTrackingRequired', label: 'Lot Takibi', icon: Package, color: 'emerald' },
                      { name: 'expiryTrackingRequired', label: 'SKT Takibi', icon: AlertTriangle, color: 'amber' },
                      { name: 'negativeStockAllowed', label: 'Negatif Stok Izni', icon: XCircle, color: 'red' },
                    ].map(({ name, label, icon: Icon, color }) => (
                      <label key={name} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-${color}-50 dark:hover:bg-${color}-950/20 has-[:checked]:border-${color}-300 has-[:checked]:bg-${color}-50 dark:has-[:checked]:border-${color}-700 dark:has-[:checked]:bg-${color}-950/30`}>
                        <input type="checkbox" {...stockForm.register(name)} className="rounded border-gray-300" />
                        <Icon className="h-4 w-4" />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Stok Seviyeleri */}
                <div>
                  <h3 className="mb-3 text-sm font-medium text-muted-foreground uppercase tracking-wider">Stok Seviyeleri</h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-4">
                    <FormField label="Minimum Stok"><Input type="number" {...stockForm.register('minStockLevel')} className="h-10" /></FormField>
                    <FormField label="Maksimum Stok"><Input type="number" {...stockForm.register('maxStockLevel')} className="h-10" /></FormField>
                    <FormField label="Yenileme Noktasi"><Input type="number" {...stockForm.register('reorderPoint')} className="h-10" /></FormField>
                    <FormField label="Yenileme Miktari"><Input type="number" {...stockForm.register('reorderQuantity')} className="h-10" /></FormField>
                  </div>
                </div>

                {/* Raf Omru */}
                <div>
                  <h3 className="mb-3 text-sm font-medium text-muted-foreground uppercase tracking-wider">Raf Omru</h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-2">
                    <FormField label="Raf Omru (Gun)"><Input type="number" {...stockForm.register('shelfLifeDays')} className="h-10" /></FormField>
                    <FormField label="SKT Uyari (Gun Oncesinden)"><Input type="number" {...stockForm.register('shelfLifeWarningDays')} className="h-10" /></FormField>
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t pt-4">
                  <Button type="button" variant="outline" onClick={() => stockForm.reset()}>Sifirla</Button>
                  <Button type="submit" disabled={!stockForm.formState.isDirty} className="gap-2">
                    <Save className="h-4 w-4" />Kaydet
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Tab 3: Barkodlar ── */}
        <TabsContent value="barcodes">
          <Card>
            <CardHeader className="border-b bg-muted/30 px-6 py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Barkodlar</CardTitle>
                <Badge variant="secondary">{product.barcodes?.length ?? 0} kayit</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* Mevcut Barkodlar */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/20 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      <th className="px-6 py-3">Barkod Numarasi</th>
                      <th className="px-6 py-3">Tip</th>
                      <th className="px-6 py-3">Birim</th>
                      <th className="px-6 py-3 text-center">Miktar</th>
                      <th className="px-6 py-3 text-center">Varsayilan</th>
                      <th className="px-6 py-3 w-16" />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {product.barcodes?.length === 0 && (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-sm text-muted-foreground">Henuz barkod eklenmemis</td></tr>
                    )}
                    {product.barcodes?.map((b) => (
                      <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-3 font-mono text-sm font-medium">{b.barcode}</td>
                        <td className="px-6 py-3">
                          <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">{b.barcodeType}</span>
                        </td>
                        <td className="px-6 py-3 text-sm">{b.unitName ?? '-'}</td>
                        <td className="px-6 py-3 text-center text-sm">{b.quantity ?? 1}</td>
                        <td className="px-6 py-3 text-center">
                          {b.isDefault ? <CheckCircle2 className="mx-auto h-4 w-4 text-green-600" /> : <span className="text-muted-foreground">-</span>}
                        </td>
                        <td className="px-6 py-3">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => setDeleteBarcode(b.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Yeni Barkod Ekle */}
              <div className="border-t bg-muted/10 p-6">
                <h4 className="mb-3 text-sm font-medium">Yeni Barkod Ekle</h4>
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[200px] flex-1">
                    <FormField label="Barkod No"><Input value={newBarcode} onChange={(e) => setNewBarcode(e.target.value)} placeholder="8690000000001" className="h-10 font-mono" /></FormField>
                  </div>
                  <div className="w-36">
                    <FormField label="Tip"><SearchableSelect options={barcodeTypeOptions} value={newBarcodeType} onChange={setNewBarcodeType} isClearable={false} /></FormField>
                  </div>
                  <div className="w-40">
                    <FormField label="Birim"><SearchableSelect options={unitOptions} value={newBarcodeUnit} onChange={setNewBarcodeUnit} placeholder="Birim" /></FormField>
                  </div>
                  <div className="w-24">
                    <FormField label="Miktar"><Input type="number" min={1} value={newBarcodeQty} onChange={(e) => setNewBarcodeQty(Number(e.target.value))} className="h-10" /></FormField>
                  </div>
                  <Button type="button" onClick={addBarcode} className="h-10 gap-2">
                    <Plus className="h-4 w-4" />Ekle
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Tab 4: Tedarikciler ── */}
        <TabsContent value="suppliers">
          <Card>
            <CardHeader className="border-b bg-muted/30 px-6 py-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Tedarikciler</CardTitle>
                <Badge variant="secondary">{product.suppliers?.length ?? 0} kayit</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/20 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      <th className="px-6 py-3">Tedarikci</th>
                      <th className="px-6 py-3 text-center">Min. Siparis</th>
                      <th className="px-6 py-3 text-center">Teslim Suresi</th>
                      <th className="px-6 py-3 text-center">Tercihli</th>
                      <th className="px-6 py-3 w-16" />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {product.suppliers?.length === 0 && (
                      <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-muted-foreground">Henuz tedarikci eklenmemis</td></tr>
                    )}
                    {product.suppliers?.map((s) => (
                      <tr key={s.id ?? s.supplierId} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-3">
                          <div className="font-medium text-sm">{s.supplierName || 'Bilinmiyor'}</div>
                          {s.supplierProductCode && <div className="text-xs text-muted-foreground mt-0.5">Kod: {s.supplierProductCode}</div>}
                        </td>
                        <td className="px-6 py-3 text-center text-sm">{s.minOrderQuantity > 0 ? s.minOrderQuantity : '-'}</td>
                        <td className="px-6 py-3 text-center text-sm">{s.leadTimeDays} gun</td>
                        <td className="px-6 py-3 text-center">
                          {s.isPreferred ? <CheckCircle2 className="mx-auto h-4 w-4 text-green-600" /> : <span className="text-muted-foreground">-</span>}
                        </td>
                        <td className="px-6 py-3">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => setDeleteSupplier(s.id ?? s.supplierId)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Yeni Tedarikci Ekle */}
              <div className="border-t bg-muted/10 p-6">
                <h4 className="mb-3 text-sm font-medium">Yeni Tedarikci Ekle</h4>
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[250px] flex-1">
                    <FormField label="Tedarikci"><AsyncSelect loadOptions={loadSuppliers} value={newSupplierOpt} onChange={setNewSupplierOpt} placeholder="Tedarikci ara..." /></FormField>
                  </div>
                  <div className="w-36">
                    <FormField label="Min. Siparis"><Input type="number" value={newSupplierMinOrder} onChange={(e) => setNewSupplierMinOrder(Number(e.target.value))} className="h-10" /></FormField>
                  </div>
                  <div className="w-32">
                    <FormField label="Teslim (gun)"><Input type="number" value={newSupplierLead} onChange={(e) => setNewSupplierLead(Number(e.target.value))} className="h-10" /></FormField>
                  </div>
                  <Button type="button" onClick={addSupplier} className="h-10 gap-2">
                    <Plus className="h-4 w-4" />Ekle
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Tab 5: Analiz ── */}
        <TabsContent value="analytics">
          <ProductAnalyticsTab productId={id!} productName={product.name} />
        </TabsContent>
      </Tabs>

      <ConfirmDialog open={!!deleteBarcode} onOpenChange={(o) => !o && setDeleteBarcode(null)} title="Barkodu Sil" description="Bu barkodu silmek istediginize emin misiniz?" onConfirm={removeBarcode} variant="destructive" />
      <ConfirmDialog open={!!deleteSupplier} onOpenChange={(o) => !o && setDeleteSupplier(null)} title="Tedarikciyi Kaldir" description="Bu tedarikciyi urunden kaldirmak istediginize emin misiniz?" onConfirm={removeSupplier} variant="destructive" />
    </div>
  );
}
