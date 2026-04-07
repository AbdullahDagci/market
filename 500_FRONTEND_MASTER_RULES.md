# 500_FRONTEND_MASTER_RULES — Frontend Gelistirme Kural Dosyasi

> Bu dosya, 3 frontend uygulamasinin (Admin Panel, POS, Mobil Depo) gelistirme surecinde uyulmasi gereken tum kurallari, standartlari ve mimari kararlari icerir.
> Tum frontend agent'lari bu dosyayi referans alarak kod uretmelidir.

---

## 0. ONAYLANMIS BILESEN KARARLARI

> Asagidaki kararlar kesinlesmistir. Alternatif kullanilmaz.

| Karar | Secim | Paket | Versiyon | Gerekce |
|-------|-------|-------|----------|---------|
| **Data Grid** | AG Grid Community | `ag-grid-community` + `ag-grid-react` | 32.x | Server-side row model, built-in filtre/sort/export, column state persistence. ERP'de 50K+ satir icin vazgecilmez. |
| **Select / Dropdown** | react-select | `react-select` | 5.x | AsyncSelect (debounce + cache), multi-select, creatable, grouped options. 10K+ urun/tedarikci aramasi icin. |
| **UI Kit** | shadcn/ui | `shadcn/ui` (copy-paste) | latest | Tailwind native, tam kontrol, tree-shakeable. Button, Dialog, Input, Badge, Card, Tabs, Sheet, Popover, Command, DropdownMenu. |
| **Grafik** | Recharts | `recharts` | 2.x | React-native, declarative API, SVG (responsive). Dashboard: line, bar, pie, area. |
| **Tarih Secici** | shadcn date-picker | `react-day-picker` + Radix Popover | 8.x | Tailwind uyumlu, range destegi (raporlar icin). Native HTML date input kullanilmaz (Safari sorunu). |
| **Ikon** | Lucide React | `lucide-react` | latest | 1000+ ikon, tree-shakeable, shadcn/ui resmi ikon seti. |
| **Form** | React Hook Form + Zod | `react-hook-form` + `zod` + `@hookform/resolvers` | RHF 7.x, Zod 3.x | Uncontrolled (performansli), TypeScript-first schema validation. |
| **State (Client)** | Zustand | `zustand` | 4.x | 2KB, persist middleware, TypeScript. Auth, tema, POS sepet, sidebar, offline kuyruk icin. |
| **State (Server)** | TanStack Query | `@tanstack/react-query` | 5.x | Cache, invalidation, optimistic update, retry. Tum API verileri icin. |
| **HTTP Client** | Axios | `axios` | 1.x | Interceptor (JWT, refresh, envelope unwrap). fetch wrapper yetersiz. |
| **Router** | React Router | `react-router-dom` | 6.x | Nested routes, lazy loading, loader/action. |
| **Tablo Export** | AG Grid CSV + xlsx | `ag-grid-community` (CSV built-in) + `xlsx` (SheetJS) | xlsx 0.18.x | CSV hizli export, Excel resmi rapor (formatted). |
| **Yazdirma** | react-to-print | `react-to-print` | 2.x | Component bazli print, CSS isolation. window.print() yerine. |
| **Termal Yazici** | Backend API | — | — | Frontend → Backend API → TCP/IP → yazici. WebUSB kullanilmaz (guvenlik, uyumluluk). |
| **Barkod Tarama (Mobil)** | html5-qrcode | `html5-qrcode` | 2.x | QR + barkod (EAN-13, Code128), kamera izin yonetimi, React wrapper. |
| **Offline Storage** | idb-keyval | `idb-keyval` | 6.x | IndexedDB wrapper, hafif, Promise-based. Sadece erp-mobile. |
| **Service Worker** | Workbox | `workbox-webpack-plugin` veya Vite PWA | latest | Cache stratejileri (cache-first, network-first, stale-while-revalidate). Sadece erp-mobile. |
| **Bildirim** | react-hot-toast | `react-hot-toast` | 2.x | Hafif, Tailwind uyumlu, promise toast destegi. |
| **Tarih Islemleri** | date-fns | `date-fns` | 3.x | Tree-shakeable, Turkce locale, format/parse/compare. Moment.js kullanilmaz. |
| **CSS** | Tailwind CSS | `tailwindcss` + `@tailwindcss/forms` + `tailwind-merge` + `clsx` | 3.x | Utility-first, dark mode, responsive. class-variance-authority (cva) ile bilesen varyantlari. |

### Kullanilmayacak Teknolojiler (Kara Liste)
| Teknoloji | Neden |
|-----------|-------|
| MUI / Material UI | Tailwind ile cakisir, buyuk bundle |
| Ant Design | Tailwind ile cakisir |
| Moment.js | Buyuk bundle, deprecated, date-fns kullan |
| Redux / Redux Toolkit | Overkill, Zustand yeterli |
| Formik + Yup | Controlled forms yavas, RHF + Zod kullan |
| jQuery / jQuery plugins | React ekosistemiyle uyumsuz |
| Bootstrap / CSS frameworks | Tailwind kullaniyoruz |
| Chart.js | Canvas-based, Recharts SVG daha iyi |
| TanStack Table | Headless, AG Grid daha uygun ERP icin |
| Native HTML date input | Tarayicilar arasi tutarsiz |
| QuaggaJS | Archived/bakimsiz, html5-qrcode kullan |

---

## 1. GENEL MIMARI KURALLAR

### 1.1 Uc Ayri Uygulama
| Uygulama | Dizin | Port | Hedef Cihaz |
|----------|-------|------|-------------|
| Admin Panel | `erp-admin/` | 5173 | Masaustu tarayici |
| POS | `erp-pos/` | 5174 | Dokunmatik kasa terminali |
| Mobil Depo | `erp-mobile/` | 5175 | Mobil telefon/tablet (PWA) |

Her uygulama bagimsiz Vite projesi, ayri build, ayri deploy.

### 1.2 Ortak Teknoloji Yigini (Tum Uygulamalar)
```
React 18 + TypeScript 5 (strict mode)
Vite 5 (build tool)
Axios 1.x (HTTP client — interceptor'lar icin)
@tanstack/react-query 5.x (server state — cache, invalidation)
Zustand 4.x (client state — auth, tema, sepet)
react-router-dom 6.x (routing — lazy loading, nested)
react-hook-form 7.x + zod 3.x + @hookform/resolvers (form validation)
date-fns 3.x (tarih islemleri — tree-shakeable, TR locale)
Tailwind CSS 3.x + tailwind-merge + clsx (styling)
lucide-react (ikonlar — tree-shakeable, 1000+)
react-hot-toast 2.x (bildirimler)
```

### 1.3 Admin Panel Ek Bagimliliklar
```
ag-grid-community 32.x + ag-grid-react (data grid — server-side row model)
react-select 5.x (dropdown — async, multi, creatable)
shadcn/ui (UI kit — Tailwind native, Radix primitives)
recharts 2.x (grafik — SVG, line/bar/pie/area)
react-day-picker 8.x (tarih secici — shadcn date-picker icinde)
react-to-print 2.x (yazdirma — component bazli)
xlsx 0.18.x (Excel export — formatted)
@radix-ui/* (shadcn/ui altyapisi — dialog, popover, tabs, vb.)
class-variance-authority (bilesen varyantlari)
```

### 1.4 POS Ek Bagimliliklar
```
Ozel dokunmatik UI bilesenler (TouchButton, TouchModal, Numpad — kendimiz yazacagiz)
Barkod dinleyici (USB HID — gizli input hook)
Tailwind CSS (shadcn/ui KULLANILMAZ — POS icin ozel buyuk dokunmatik bilesenler)
```

### 1.5 Mobil Depo Ek Bagimliliklar
```
html5-qrcode 2.x (kamera barkod tarama — QR + EAN-13 + Code128)
idb-keyval 6.x (IndexedDB — offline veri saklama)
workbox (Vite PWA plugin uzerinden — service worker, cache stratejileri)
Tailwind CSS (shadcn/ui KULLANILMAZ — mobil icin ozel bilesenler)
```

---

## 2. KLASOR YAPISI STANDARDI

### 2.1 Her Uygulama Icin Ortak Yapi
```
src/
  app/
    App.tsx              — Root component
    router.tsx           — Route tanimlari (lazy loading)
    providers.tsx        — QueryClient, ThemeProvider, Toaster, ErrorBoundary
  components/
    ui/                  — Temel UI bilesenler (button, input, badge, dialog)
    layout/              — Sayfa iskelet (sidebar, topbar, shell)
    data-table/          — AG Grid wrapper ve yardimci bilesenler (sadece admin)
    form/                — Form bilesenler (select, datepicker, currency input)
    feedback/            — Yuklenme, hata, bos durum bilesenler
    print/               — Yazdirma sablonlari (sadece admin)
    common/              — Paylasilan bilesenler
  features/
    {modul-adi}/
      pages/             — Sayfa bilesenleri (route'a bagli)
      components/        — Module ozel bilesenler
      hooks/             — Module ozel React hook'lar
      api/               — API cagirilari (Axios + TanStack Query)
      types/             — TypeScript tipler
      store/             — Zustand store (gerekiyorsa)
  lib/
    api/
      client.ts          — Axios instance (baseURL, interceptors, token)
      types.ts           — ApiResponse<T>, PagedResult<T>, PagedRequest
    hooks/               — Paylasilan hook'lar
    utils/               — Yardimci fonksiyonlar (formatters, parsers)
    constants/           — Sabit degerler
  styles/
    globals.css          — Tailwind base + ortak stiller
```

### 2.2 Feature Klasoru Detayi (Ornek: Catalog)
```
features/catalog/
  pages/
    ProductListPage.tsx
    ProductCreatePage.tsx
    ProductDetailPage.tsx
    CategoryListPage.tsx
    BrandListPage.tsx
  components/
    ProductForm.tsx
    ProductWizard.tsx
    CategoryTree.tsx
    VariantMatrix.tsx
    BundleBuilder.tsx
  hooks/
    useProducts.ts       — TanStack Query hook'lari
    useCategories.ts
  api/
    productApi.ts        — Axios CRUD fonksiyonlari
    categoryApi.ts
  types/
    product.ts           — ProductDto, CreateProductRequest, vb.
    category.ts
```

---

## 3. API ENTEGRASYONU KURALLARI

### 3.1 Axios Instance
```typescript
// lib/api/client.ts
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: JWT token ekle
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: 401 → refresh token, envelope unwrap
apiClient.interceptors.response.use(
  (response) => response.data, // ApiResponse envelope'u ac
  async (error) => {
    if (error.response?.status === 401) {
      // Refresh token dene, basarisizsa logout
    }
    return Promise.reject(error);
  }
);
```

### 3.2 API Response Tipi
```typescript
// Backend'den gelen response formati
interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  errors: string[] | null;
  meta: {
    totalCount?: number;
    pageNumber?: number;
    pageSize?: number;
    totalPages?: number;
  } | null;
}

interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}
```

### 3.3 TanStack Query Kullanimi
```typescript
// Her moduldeki api/ dosyasinda
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductFilter) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
};

// Hook
export function useProducts(params: ProductFilter) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productApi.getAll(params),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: productApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      toast.success('Urun olusturuldu');
    },
    onError: (error) => toast.error(error.message),
  });
}
```

### 3.4 Stale Time ve Cache
```
defaultOptions: {
  queries: {
    staleTime: 30 * 1000,      // 30 saniye
    gcTime: 5 * 60 * 1000,     // 5 dakika
    retry: 1,
    refetchOnWindowFocus: false,
  }
}
```

---

## 4. STATE YONETIMI KURALLARI

### 4.1 Server State → TanStack Query
- API'den gelen tum veriler TanStack Query ile yonetilir
- `useQuery` ile okuma, `useMutation` ile yazma
- Cache invalidation: mutation sonrasi ilgili query'leri invalidate et
- Optimistic updates: kritik olmayan UI guncellemeleri icin

### 4.2 Client State → Zustand
Sadece su durumlar icin Zustand kullan:
- **Auth store**: accessToken, refreshToken, user, permissions, logout()
- **Theme store**: darkMode, toggleTheme()
- **POS sepet store** (sadece erp-pos): items, addItem, removeItem, clear
- **Sidebar store** (sadece erp-admin): collapsed, toggle()
- **Offline queue** (sadece erp-mobile): pendingActions, addAction, sync()

### 4.3 Zustand Store Ornegi
```typescript
interface AuthState {
  accessToken: string | null;
  user: UserDto | null;
  permissions: string[];
  setAuth: (token: string, user: UserDto) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      user: null,
      permissions: [],
      setAuth: (token, user) => set({ accessToken: token, user, permissions: user.permissions }),
      logout: () => set({ accessToken: null, user: null, permissions: [] }),
      hasPermission: (p) => get().permissions.includes(p),
    }),
    { name: 'auth-storage' }
  )
);
```

---

## 5. UI/UX STANDARTLARI

### 5.1 Renk Kodlamasi (Tum Uygulamalar)
| Anlam | Renk | Tailwind | Kullanim |
|-------|------|----------|----------|
| Basarili/Aktif/Onay | Yesil | `text-green-600 bg-green-50` | Aktif badge, onay butonu |
| Hata/Iptal/Tehlike | Kirmizi | `text-red-600 bg-red-50` | Hata mesaji, sil butonu |
| Beklemede/Uyari | Sari | `text-yellow-600 bg-yellow-50` | Pending badge, uyari |
| Bilgi/Varsayilan | Mavi | `text-blue-600 bg-blue-50` | Info badge, link |
| Devre disi/Taslak | Gri | `text-gray-500 bg-gray-50` | Draft badge, disabled |

### 5.2 Durum Badge Mapping
```typescript
const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Draft: { bg: 'bg-gray-100', text: 'text-gray-700' },
  Submitted: { bg: 'bg-blue-100', text: 'text-blue-700' },
  Approved: { bg: 'bg-green-100', text: 'text-green-700' },
  Active: { bg: 'bg-green-100', text: 'text-green-700' },
  Completed: { bg: 'bg-green-100', text: 'text-green-700' },
  Rejected: { bg: 'bg-red-100', text: 'text-red-700' },
  Cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
  Expired: { bg: 'bg-orange-100', text: 'text-orange-700' },
  PartiallyReceived: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  InProgress: { bg: 'bg-blue-100', text: 'text-blue-700' },
  Pending: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
};
```

### 5.3 Yuklenme Durumlari
- Sayfa yukleme: **skeleton loader** (spinner DEGIL)
- Tablo yukleme: AG Grid loading overlay
- Buton yukleme: buton icinde spinner + disabled
- Form gonderme: submit butonunda "Kaydediliyor..." + disabled
- Tam sayfa yukleme: merkezi spinner (sadece ilk sayfa yuklemesinde)

### 5.4 Bos Durum
- Tablo bossa: "Kayit bulunamadi" + "Yeni ekle" butonu
- Liste bossa: illustrasyon + aciklayici metin + aksiyon butonu
- Arama sonucu bossa: "Aramanizla eslesen sonuc bulunamadi"

### 5.5 Hata Yonetimi
- API hatasi: toast.error(message) — sag ust, 5sn
- Form validasyon: alan altinda kirmizi metin, ilk hatali alana scroll
- Ag hatasi: NetworkStatus banner — "Baglanti kesildi, yeniden denenecek"
- 401: otomatik logout + login sayfasina yonlendir
- 403: "Bu isleme yetkiniz yok" toast
- 404: "Kayit bulunamadi" sayfasi
- 500: "Beklenmeyen hata olustu" + yeniden dene butonu

### 5.6 Bildirimler (Toast)
```
Basarili: toast.success('Urun kaydedildi')     — yesil, 3sn
Hata:     toast.error('Kayit silinirken hata')  — kirmizi, 5sn
Uyari:    toast.warning('Stok kritik seviyede') — sari, 5sn
Bilgi:    toast.info('Yeni bildirim')           — mavi, 3sn
```
Konum: sag ust. Maksimum 3 toast ayni anda.

---

## 6. ADMIN PANEL OZEL KURALLARI

### 6.1 Sayfa Layout
```
+--------------------------------------------------+
| Topbar: Breadcrumb | Global Arama | Bildirim | Profil |
+--------+-----------------------------------------+
| Sidebar| Content Area                            |
| (katlnb)|                                        |
| Modul  |  PageHeader: Baslik + Aksiyonlar        |
| Gruplri|  +---------------------------------+    |
|        |  | Filtreler / Arama              |    |
|        |  +---------------------------------+    |
|        |  | AG Grid Tablo                   |    |
|        |  |                                 |    |
|        |  +---------------------------------+    |
|        |  | Sayfalama                       |    |
+--------+-----------------------------------------+
```

### 6.2 AG Grid Standartlari

**DataTable.tsx wrapper kurallari:**
- Server-side row model (infinite scroll veya pagination)
- API datasource: `getRows(params)` → backend'e `pageNumber`, `pageSize`, `sortField`, `sortDirection`, `filters` gonder
- Turkce lokalizasyon (`AG_GRID_LOCALE_TR` objesi)
- Sutun durumu localStorage'da sakla (genislik, siralama, gorunurluk)
- Varsayilan sutun ozellikleri: resizable, sortable, filterable
- Sabitlenen sutunlar: sol=secim checkbox + ID/isim, sag=aksiyonlar
- Status sutunlari: StatusBadge cell renderer
- Actions sutunu: ActionsCellRenderer (goruntle, duzenle, sil — yetki kontrolu)
- Floating filter aktif (hizli filtreleme)
- Export: CSV butonu tablo ust cubugunda
- Toplu secim: checkbox + BulkActionBar (secili satirlar icin toplu islem)
- Bos tablo: overlayNoRowsTemplate = "Kayit bulunamadi"

**AG Grid kolon tipi ornekleri:**
```typescript
const columnTypes = {
  currency: { valueFormatter: (p) => formatCurrency(p.value), filter: 'agNumberColumnFilter', cellClass: 'text-right' },
  quantity: { valueFormatter: (p) => formatQuantity(p.value), filter: 'agNumberColumnFilter', cellClass: 'text-right' },
  date: { valueFormatter: (p) => formatDate(p.value), filter: 'agDateColumnFilter' },
  status: { cellRenderer: StatusBadge, filter: 'agSetColumnFilter' },
  actions: { cellRenderer: ActionsCellRenderer, pinned: 'right', sortable: false, filter: false, width: 120 },
};
```

### 6.3 react-select (Select2) Standartlari
- **SearchableSelect**: her zaman aranabilir, temizlenebilir
- **AsyncSelect**: buyuk veri setleri icin (urun, tedarikci, musteri) — debounce 300ms, minInputLength: 2
- **Bagimli dropdown**: ust secim alt listeyi filtreler (depo→bolge→lokasyon)
- **Multi-select**: roller, yetkiler, magaza atamalari
- **Creatable**: barkod girisi gibi yerlerde yeni deger ekleme
- **Lookup endpoint uyumu**: Backend'deki `/lookup` endpoint'lerinden `{ value: id, label: name }` formatinda veri cekilir

### 6.4 Form Standartlari
- React Hook Form + Zod schema validation
- Anlik dogrulama: onBlur (ilk dokunusta) + onChange (sonraki)
- Hata mesajlari alan altinda kirmizi metin
- Zorunlu alanlar yildiz (*) ile isaretli
- Kaydet butonu: form temiz (pristine) iken disabled
- Karmasik formlar: MultiStepForm/Wizard (PO olusturma, urun olusturma)
- UnsavedChangesGuard: sayfa terk uyarisi (dirty form varsa)
- Taslak auto-save: PO, transfer, sayim icin (debounce 2sn)

**Create ve Edit Ayni Form Kurali:**
- Olusturma ve duzenleme sayfalari HER ZAMAN ayni form bilesenini (veya wizard'i) kullanmali
- Ayri Create formu ve Edit formu yazmak YASAKTIR
- Tek bilesen, `mode: 'create' | 'edit'` prop'u ile kontrol edilir
- Edit modda form onceden doldurulmus gelir, Create modda bos
- Ornek: `ProductWizard` hem `/products/new` hem `/products/:id/edit` icin kullanilir
- CreatePage ve EditPage ayri olabilir ama ikisi de ayni form bilesenini render eder

**Tarih Secici (shadcn date-picker):**
```typescript
// Tekil tarih secimi
<DatePicker
  value={field.value}
  onChange={field.onChange}
  placeholder="Tarih secin"
  locale={tr}  // date-fns Turkce locale
/>

// Tarih araligi (raporlar icin)
<DateRangePicker
  from={startDate}
  to={endDate}
  onChange={({ from, to }) => { setStartDate(from); setEndDate(to); }}
/>
```
- Native HTML `<input type="date">` KULLANILMAZ (Safari uyumsuzlugu)
- react-day-picker + Radix Popover = shadcn date-picker
- Turkce locale: date-fns `tr` locale import edilir
- Format: `dd.MM.yyyy` (gosterim), ISO 8601 (API'ye gonderim)

**Para Girisi (CurrencyInput):**
```typescript
<CurrencyInput
  value={field.value}
  onChange={field.onChange}
  prefix="₺"
  decimalScale={2}
  thousandSeparator="."
  decimalSeparator=","
/>
```

**Miktar Girisi (QuantityInput):**
```typescript
<QuantityInput
  value={field.value}
  onChange={field.onChange}
  min={0}
  step={1}        // standart urun: tam sayi
  // step={0.001}  // tartili urun: 3 ondalik
  showButtons     // +/- butonlari
/>
```

### 6.5 Sayfa Tipleri
| Tip | Sema | Ornek |
|-----|------|-------|
| Liste | PageHeader + Filtreler + AG Grid | Urun Listesi, PO Listesi |
| Olustur | PageHeader + Form/Wizard + FormActions | Urun Olustur, PO Wizard |
| Detay | PageHeader + Sekmeler (Tab) + Alt icerik | Urun Detay, PO Detay |
| Duzenle | PageHeader + Form (onceden doldurulmus) | Urun Duzenle |
| Rapor | ReportLayout (filtre + ozet kartlar + grafik + AG Grid) | Satis Raporu |
| Dashboard | KPI kartlari + Grafik grid + Widget listeler | Ana Sayfa |

### 6.6 Yetki Kontrolu
```typescript
// PermissionGate: yetki yoksa render etme
<PermissionGate permission="catalog.product.create">
  <Button>Yeni Urun</Button>
</PermissionGate>

// ProtectedRoute: yetki yoksa 403 sayfasi
<Route element={<ProtectedRoute permission="catalog.product.view" />}>
  <Route path="/products" element={<ProductListPage />} />
</Route>

// Hook
const { hasPermission } = useAuth();
if (!hasPermission('sales.return.approve')) { ... }
```

### 6.7 Tema (Koyu/Acik)
- Tailwind `dark:` prefix ile koyu tema
- Tema tercihi localStorage + sistem tercihi (prefers-color-scheme)
- shadcn/ui temalama sistemi uzerinden

### 6.8 Sidebar Navigasyon Yapisi
```typescript
const navConfig = [
  { group: 'Ana Sayfa', items: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/', permission: null },
  ]},
  { group: 'Katalog', items: [
    { label: 'Urunler', icon: Package, path: '/products', permission: 'catalog.product.view' },
    { label: 'Kategoriler', icon: FolderTree, path: '/categories', permission: 'catalog.category.view' },
    { label: 'Markalar', icon: Tag, path: '/brands', permission: 'catalog.brand.view' },
  ]},
  { group: 'Satis', items: [
    { label: 'Satislar', icon: ShoppingCart, path: '/sales', permission: 'sales.sale.view' },
    { label: 'Fiyat Listeleri', icon: DollarSign, path: '/price-lists', permission: 'pricing.pricelist.view' },
    { label: 'Promosyonlar', icon: Percent, path: '/promotions', permission: 'pricing.promotion.view' },
  ]},
  // ... diger gruplar
];
```

### 6.9 Yazdirma (react-to-print)
```typescript
// react-to-print kullanimi — window.print() KULLANILMAZ
import { useReactToPrint } from 'react-to-print';

const componentRef = useRef(null);
const handlePrint = useReactToPrint({ contentRef: componentRef });

<PrintButton onClick={handlePrint} />
<div style={{ display: 'none' }}>
  <WaybillPrint ref={componentRef} data={waybillData} />
</div>
```

**Yazdirma kurallari:**
- Her yazdirma sablonu ayri bilesen: WaybillPrint, PurchaseOrderPrint, GoodsReceiptPrint, CountSheetPrint, WasteRecordPrint, CurrentAccountStatement, StockValuationPrint, CardReceiptPrint
- A4 sayfa duzeni: `@page { size: A4; margin: 15mm; }` CSS
- 80mm termal fis (kart yukleme makbuzu): `@page { size: 80mm auto; margin: 2mm; }`
- Yazdirma oncesi onizleme: modal icinde bilesen goster, "Yazdir" butonu
- Print CSS: `@media print` ile ekranda gorunmeyen header/footer/imza alanlari

### 6.10 Excel Export (xlsx)
```typescript
import * as XLSX from 'xlsx';

function exportToExcel(data: any[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sayfa1');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}
```
- AG Grid CSV export: built-in, tablo ust cubuktaki "CSV" butonu
- Excel export: xlsx kutuphanesi ile formatted export, tablo ust cubuktaki "Excel" butonu
- Her iki export butonu yan yana: `[CSV] [Excel]`

---

## 7. POS OZEL KURALLARI

### 7.1 Tasarim Ilkeleri
- **Tam ekran**: sidebar yok, tarayici chrome gizli (kiosk modu)
- **Dokunmatik oncelikli**: tum butonlar minimum 56x56px, onerilen 64px
- **Barkod odakli**: USB HID barkod tarayici → gizli input'a yazar
- **Hiz**: her islem maksimum 2 dokunusta tamamlanmali
- **Geri bildirim**: dokunma animasyonu (ripple), sesli bip, titresim

### 7.2 Ekran Yapisi
```
+--------------------------------------------------+
| TopStatusBar: Magaza | Kasa | Kasiyer | OKC | Saat |
+---------------------------+-----------------------+
| SOL (%60)                 | SAG (%40)             |
| +----------------------+  | +-------------------+ |
| | Barkod Input (gizli) |  | | Sepet Listesi     | |
| +----------------------+  | |                   | |
| | Hizli Urun Grid      |  | | Kalem 1    12.50  | |
| | (4x4 buyuk butonlar) |  | | Kalem 2    45.90  | |
| |                      |  | | Kalem 3    8.75   | |
| | Kategori Sekmeleri   |  | |                   | |
| +----------------------+  | +-------------------+ |
|                           | | Ara Toplam  67.15 | |
|                           | | KDV         12.09 | |
|                           | | TOPLAM      67.15 | |
|                           | +-------------------+ |
| ActionBar:                | | [ODEME] [IPTAL]   | |
| [Musteri] [Indirim] [Park]| +-------------------+ |
+---------------------------+-----------------------+
```

### 7.3 Barkod Islem Akisi
```
USB HID Barkod Okut
  → BarcodeListener gizli input'tan yakala
  → Prefix 2x mi? → Tartili: agirlik parse (EAN-13 format)
  → API: /api/v1/pos/product-lookup?barcode=XXX
  → Urun bulundu? → Sepete ekle + basarili bip
  → Bulunamadi? → Hata bip + kirmizi flash
  → Bundle? → Bilesen stok kontrolu
  → Varyant ana barkod? → Varyant secim modali
```

### 7.4 Tartili Barkod Parse
```typescript
// EAN-13 format: 2PPPPPWWWWWC
// P=urun kodu (5 hane), W=agirlik (5 hane, son 3 ondalik), C=checksum
function parseWeightedBarcode(barcode: string): { productCode: string; weight: number } | null {
  if (!barcode.startsWith('2') || barcode.length !== 13) return null;
  const productCode = barcode.substring(1, 6);
  const weightRaw = barcode.substring(6, 11);
  const weight = parseInt(weightRaw) / 1000; // 01250 → 1.250 kg
  return { productCode, weight };
}
```

### 7.5 Odeme Akisi
```
[ODEME] butonu
  → Odeme Paneli ac (tam ekran modal)
  → Odeme yontemi sec (buyuk butonlar):
    [NAKIT] [KREDI KARTI] [BANKA KARTI] [MARKET KARTI] [PUAN]
  → NAKIT: numpad ile tutar gir → para ustu hesapla
  → KART: harici POS cihazi bekleme ekrani
  → MARKET KARTI: barkod okut → bakiye kontrol
  → PUAN: puan bakiyesi goster → TL karsiligi dusur
  → Coklu odeme: her yontem icin tutar gir, toplam = grand total olmali
  → [TAMAMLA] → API → stok dusumu → OKC mali fis → fis yazdirma
```

### 7.6 Klavye Kisayollari
| Tuş | Islem |
|-----|-------|
| F1 | Yeni satis |
| F2 | Odeme ekranini ac |
| F3 | Iade ekranini ac |
| F4 | Musteri baglama |
| F5 | Urun arama |
| F8 | Kasa oturumu kapat |
| F9 | X-Raporu |
| F10 | Z-Raporu |
| ESC | Iptal / Geri |
| DELETE | Secili kalemi sil |
| +/- | Miktar artir/azalt |

### 7.7 POS Zustand Store
```typescript
interface PosState {
  session: CashSession | null;
  items: SaleItem[];
  customer: Customer | null;
  payments: Payment[];
  // Actions
  addItem: (product: Product, qty: number, price: number) => void;
  updateItemQty: (itemIndex: number, qty: number) => void;
  removeItem: (itemIndex: number) => void;
  applyDiscount: (itemIndex: number | null, type: 'percent' | 'amount', value: number) => void;
  setCustomer: (customer: Customer | null) => void;
  addPayment: (method: PaymentMethod, amount: number) => void;
  clear: () => void;
  // Computed
  subtotal: () => number;
  taxTotal: () => number;
  discountTotal: () => number;
  grandTotal: () => number;
  paymentTotal: () => number;
  remainingAmount: () => number;
}
```

### 7.8 OKC + Termal Yazici Entegrasyonu (Backend API Uzerinden)
```
POS Frontend                    Backend API                    Fiziksel Cihaz
    |                               |                               |
    |-- POST /api/v1/fiscal/sale -->|                               |
    |                               |-- TCP/IP ESC/POS komutu ----->|
    |                               |<-- Yazici yaniti -------------|
    |<-- { success, receiptNo } ----|                               |
```

**Kurallar:**
- Frontend ASLA dogrudan yaziciyla iletisim kurmaz (WebUSB kullanilmaz)
- Tum fis/fatura islemleri backend API uzerinden
- Frontend sadece sonucu gosterir (basarili/basarisiz)
- Satis tamamlama → `POST /api/v1/fiscal/sale-receipt` → OKC mali fis
- Iade → `POST /api/v1/fiscal/return-receipt` → OKC iade fisi
- Z-Raporu → `POST /api/v1/fiscal/z-report` → gun sonu zorunlu
- X-Raporu → `POST /api/v1/fiscal/x-report` → ara rapor (istege bagli)
- Hata durumu: "Yazici baglantisi kurulamadi" + [Tekrar Dene] butonu
- Z alinmadan ertesi gun satis yapilamaz (backend kontrolu)

---

## 8. MOBIL DEPO OZEL KURALLARI

### 8.1 PWA Gereksinimleri
- manifest.json: display: standalone, theme_color, icons (192, 512)
- Service Worker (Workbox):
  - Cache-first: statik assetler (JS, CSS, resimler)
  - Network-first: API cagrilari
  - Stale-while-revalidate: urun/lokasyon verileri
- Offline-first: islemler IndexedDB'ye kaydedilir, online olunca senkronize

### 8.2 Ekran Yapisi
```
+---------------------------+
| StatusBar: Baglanti | Sync |
+---------------------------+
|                           |
| Sayfa Icerigi             |
| (tam ekran, buyuk         |
|  dokunmatik alanlar)      |
|                           |
+---------------------------+
| BottomTabBar:             |
| [Ana] [Kabul] [Transfer]  |
| [Sayim] [Fire]            |
+---------------------------+
```

### 8.3 Barkod Tarama
```typescript
// Kamera ile barkod tarama (html5-qrcode)
<BarcodeScanner
  onScan={(barcode) => handleScan(barcode)}
  onError={(error) => toast.error('Tarama hatasi')}
/>

// Alternatif: manuel giris
<ManualEntry onSubmit={(barcode) => handleScan(barcode)} />
```
- Basarili tarama: yesil flash + titresim + bip
- Basarisiz: kirmizi flash + hata bip

### 8.4 Offline Kuyruk
```typescript
// Her islem once yerel kuyruqa eklenir
interface OfflineAction {
  id: string;
  type: 'goods_receipt' | 'count_item' | 'waste_item' | 'transfer_receive';
  payload: any;
  createdAt: Date;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
}

// Online olunca kuyruk FIFO sirasiyla islenir
// Basarisiz islemler 3 kez denenir, sonra failed olarak isaretlenir
```

### 8.5 Mobil Islem Akislari

**Mal Kabul:**
```
PO Listesi → PO Sec → Kalem Listesi → Barkod Tara → Miktar Gir (BigNumpad)
→ Lot No (opsiyonel) → SKT (opsiyonel) → Kaydet → Sonraki Kalem
```

**Transfer Toplama (Picking):**
```
Transfer Listesi → Sec → Toplama Listesi (lokasyon sirali) →
Lokasyona Git → Barkod Tara (dogru urun?) → Miktar Onayla → Sonraki
```

**Sayim:**
```
Sayim Sec → Barkod Tara → Urun Bul → Miktar Gir →
Fark Goster (sistem vs sayilan) → Sonraki
```

**Fire:**
```
Yeni Fire → Barkod Tara → Sebep Sec → Miktar Gir →
[Fotograf Cek] → Kaydet
```

---

## 9. PERFORMANS KURALLARI

### 9.1 Code Splitting (Lazy Loading)
```typescript
// router.tsx
const ProductListPage = lazy(() => import('./features/catalog/pages/ProductListPage'));
const DashboardPage = lazy(() => import('./features/dashboard/pages/DashboardPage'));

// Suspense ile sarmala
<Suspense fallback={<LoadingSkeleton />}>
  <ProductListPage />
</Suspense>
```

### 9.2 Gorsel Optimizasyon
- Urun gorselleri: lazy loading (Intersection Observer)
- Thumbnail: 200x200px max
- Format: WebP tercih, JPEG fallback
- Placeholder: blur hash veya gri kutu

### 9.3 Liste Performansi
- AG Grid: server-side row model (buyuk veri setleri)
- Mobil listeler: sanal kaydirma (react-window) 1000+ kayit icin
- Arama: debounce 300ms
- Filtre degisikligi: debounce 500ms

### 9.4 Bundle Boyutu Hedefleri
| Uygulama | Hedef (gzip) |
|----------|-------------|
| Admin | < 500KB ilk yukleme |
| POS | < 300KB ilk yukleme |
| Mobil | < 200KB ilk yukleme |

---

## 10. ERISILEBILIRLIK (a11y)

- Tum interaktif elemanlar klavye ile erisilebilir (tabIndex, onKeyDown)
- Form alanlari: label + aria-describedby (hata mesaji)
- Ikonlu butonlar: aria-label
- Renk kontrasti: WCAG AA (4.5:1 metin, 3:1 buyuk metin)
- Focus gorunur: outline ring (Tailwind `focus:ring-2`)
- Screen reader: role, aria-live (dinamik icerik)

---

## 11. TEST KURALLARI

### 11.1 Bilesenleri Test Aracları
- Vitest (test runner)
- React Testing Library (bilesen testi)
- MSW (Mock Service Worker — API mock)
- Playwright (E2E)

### 11.2 Test Dosya Konumu
```
features/catalog/
  __tests__/
    ProductListPage.test.tsx
    ProductForm.test.tsx
  api/__tests__/
    productApi.test.ts
```

### 11.3 Test Oncelikleri
| Oncelik | Ne test edilmeli |
|---------|-----------------|
| P0 | Auth akisi (login, token refresh, logout) |
| P0 | POS satis akisi (barkod → sepet → odeme → tamamla) |
| P0 | Kritik formlar (urun olusturma, PO olusturma) |
| P1 | CRUD sayfalari (liste, olustur, duzenle, sil) |
| P1 | Yetki kontrolleri (PermissionGate, ProtectedRoute) |
| P2 | Raporlama sayfalari |
| P2 | Yazdirma sablonlari |

---

## 12. DOSYA ISIMLENDIRME KURALLARI

| Tip | Format | Ornek |
|-----|--------|-------|
| Sayfa | `{Entity}ListPage.tsx` | `ProductListPage.tsx` |
| Sayfa | `{Entity}CreatePage.tsx` | `ProductCreatePage.tsx` |
| Sayfa | `{Entity}DetailPage.tsx` | `ProductDetailPage.tsx` |
| Bilesen | `PascalCase.tsx` | `ProductForm.tsx` |
| Hook | `use{Name}.ts` | `useProducts.ts` |
| API | `{entity}Api.ts` | `productApi.ts` |
| Store | `{name}Store.ts` | `authStore.ts` |
| Tip | `{entity}.ts` | `product.ts` |
| Sabit | `constants.ts` | `constants.ts` |
| Util | `{name}.ts` | `formatters.ts` |

---

## 13. LOKALIZASYON

- Dil: **sadece Turkce** (i18n altyapisi hazir ama tek dil)
- Tarih formati: `dd.MM.yyyy` (01.03.2026)
- Tarih-saat: `dd.MM.yyyy HH:mm` (01.03.2026 14:30)
- Para formati: `₺1.234,56` (TL, nokta binlik, virgul ondalik)
- Miktar formati: `1.250,000` (tartili: 3 ondalik), `15` (standart: tam sayi)
- AG Grid Turkce: 40+ ceviri terimi (AG_GRID_LOCALE_TR)
- Onay dialog: "Bu islemi geri alamazsiniz. Devam etmek istiyor musunuz?"
- Bos durum: "Henuz kayit bulunmuyor. Yeni eklemek icin tiklayin."
