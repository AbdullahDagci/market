# 200_ADMIN_FRONTEND_ARCHITECTURE

## Kapsam
Admin panel React ön yüz mimarisini tasarla. Bootstrap'taki UI/UX standartlarını uygula.

## Proje Yapısı
```
erp-admin/
├── public/
│   ├── locales/
│   │   └── tr/translation.json       → Türkçe çeviri dosyası
│   └── print-templates/              → yazdırma CSS şablonları
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx                → React Router v6 route tanımları
│   │   └── providers.tsx             → QueryClient, ThemeProvider, Toaster, ErrorBoundary, I18n
│   ├── components/
│   │   ├── ui/                       → shadcn/ui bileşenleri (button, dialog, input, badge, vb.)
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx           → katlanabilir, modül grupları, ikon+etiket, yetki duyarlı
│   │   │   ├── SidebarNavConfig.ts   → menü yapısı tanımı (aşağıda detay)
│   │   │   ├── Topbar.tsx            → breadcrumb, global arama, bildirim zili + sayı badge, kullanıcı menü
│   │   │   ├── AppShell.tsx          → sidebar + topbar + content wrapper
│   │   │   ├── Breadcrumb.tsx
│   │   │   ├── NotificationBell.tsx  → SignalR bağlantı, okunmamış sayı, dropdown liste
│   │   │   └── SessionTimeout.tsx    → hareketsizlik zamanlayıcı, uyarı modal, otomatik logout
│   │   ├── data-table/
│   │   │   ├── DataTable.tsx          → AG Grid wrapper (ortak yapılandırma)
│   │   │   ├── columnTypes.ts         → önceden tanımlı sütun tipleri (text, number, date, currency, status, actions)
│   │   │   ├── StatusBadge.tsx        → renkli durum badge cell renderer
│   │   │   ├── ActionsCellRenderer.tsx → düzenle/sil/görüntüle butonları (yetki duyarlı)
│   │   │   ├── ExportButtons.tsx      → Excel/CSV export
│   │   │   ├── BulkActionBar.tsx      → seçili satırlar için toplu işlem çubuğu
│   │   │   └── ColumnStateManager.ts  → sütun durumu localStorage persistence
│   │   ├── form/
│   │   │   ├── FormField.tsx          → label + input + hata wrapper (aria-describedby bağlı)
│   │   │   ├── SearchableSelect.tsx   → react-select wrapper (Select2 stili)
│   │   │   ├── AsyncSelect.tsx        → async arama dropdown (debounce 300ms)
│   │   │   ├── DatePicker.tsx         → tarih seçici (date-fns, TR lokali)
│   │   │   ├── DateRangePicker.tsx    → tarih aralığı seçici (raporlar için)
│   │   │   ├── CurrencyInput.tsx      → para birimi input (₺ formatı, decimal kontrolü)
│   │   │   ├── QuantityInput.tsx      → miktar input (decimal desteği, +/- butonları)
│   │   │   ├── MultiStepForm.tsx      → wizard container (adım göstergesi, ileri/geri, adım bazlı validation)
│   │   │   ├── FormActions.tsx        → kaydet/iptal butonları (dirty state kontrolü)
│   │   │   └── UnsavedChangesGuard.tsx → sayfa terk uyarısı ("Kaydedilmemiş değişiklikler var")
│   │   ├── feedback/
│   │   │   ├── EmptyState.tsx         → açıklayıcı mesaj + aksiyon butonu
│   │   │   ├── LoadingSkeleton.tsx    → sayfa/tablo/form skeleton'ları
│   │   │   ├── ConfirmDialog.tsx      → silme/iptal onay dialog'u
│   │   │   ├── ErrorBoundary.tsx      → React error boundary + Sentry raporlama
│   │   │   ├── NetworkStatus.tsx      → çevrimdışı banner ("Bağlantı kesildi")
│   │   │   └── RetryButton.tsx        → hata sonrası yeniden dene
│   │   ├── print/
│   │   │   ├── PrintLayout.tsx        → yazdırma wrapper (A4 sayfa düzeni)
│   │   │   ├── PrintButton.tsx        → yazdır butonu (window.print tetikleyici)
│   │   │   ├── WaybillPrint.tsx       → irsaliye yazdırma şablonu
│   │   │   ├── PurchaseOrderPrint.tsx → PO yazdırma şablonu
│   │   │   ├── GoodsReceiptPrint.tsx  → mal kabul fişi
│   │   │   ├── InventoryCountPrint.tsx → sayım listesi
│   │   │   ├── WasteRecordPrint.tsx   → fire tutanağı
│   │   │   ├── CurrentAccountStatement.tsx → cari hesap ekstre
│   │   │   ├── StockValuationPrint.tsx → stok değerleme raporu
│   │   │   └── CardReceiptPrint.tsx   → kart yükleme makbuzu
│   │   └── common/
│   │       ├── GlobalSearch.tsx        → Cmd+K modal (ürün, müşteri, PO, transfer arama)
│   │       ├── PageHeader.tsx          → başlık + aksiyon butonları + yazdır butonu
│   │       ├── StatusTimeline.tsx      → durum akışı timeline (PO, Transfer, Sayım)
│   │       ├── DiffViewer.tsx          → eski/yeni değer karşılaştırma (audit log)
│   │       └── FileUploader.tsx        → sürükle-bırak dosya/görsel yükleme
│   ├── features/                      → modül bazlı klasörler
│   │   ├── auth/
│   │   │   ├── pages/LoginPage.tsx
│   │   │   ├── hooks/useAuth.ts
│   │   │   ├── api/authApi.ts
│   │   │   └── store/authStore.ts     → Zustand (token, user, permissions)
│   │   ├── dashboard/
│   │   │   ├── pages/DashboardPage.tsx
│   │   │   ├── components/
│   │   │   │   ├── KPICard.tsx
│   │   │   │   ├── SalesChart.tsx
│   │   │   │   ├── StockAlertWidget.tsx
│   │   │   │   └── RecentActivityFeed.tsx
│   │   │   └── hooks/useDashboard.ts
│   │   ├── catalog/
│   │   │   ├── pages/
│   │   │   │   ├── ProductListPage.tsx
│   │   │   │   ├── ProductFormPage.tsx    → wizard (8 adım)
│   │   │   │   ├── ProductDetailPage.tsx
│   │   │   │   ├── VariantMatrixPage.tsx
│   │   │   │   ├── CategoryTreePage.tsx
│   │   │   │   └── BrandListPage.tsx
│   │   │   ├── components/
│   │   │   │   ├── ProductForm.tsx
│   │   │   │   ├── BarcodeManager.tsx
│   │   │   │   ├── VariantMatrix.tsx
│   │   │   │   ├── BundleLineEditor.tsx
│   │   │   │   └── UnitConversionForm.tsx
│   │   │   ├── hooks/useProducts.ts
│   │   │   └── api/catalogApi.ts
│   │   ├── customer/
│   │   │   ├── pages/ (müşteri + kart yönetimi)
│   │   │   └── ...
│   │   ├── inventory/
│   │   ├── procurement/
│   │   ├── transfer/
│   │   ├── pricing/
│   │   ├── sales/
│   │   ├── reporting/
│   │   │   ├── pages/
│   │   │   │   ├── SalesReportPage.tsx
│   │   │   │   ├── InventoryReportPage.tsx
│   │   │   │   ├── ProfitabilityReportPage.tsx
│   │   │   │   ├── StockValuationPage.tsx
│   │   │   │   ├── AgingReportPage.tsx
│   │   │   │   ├── ABCAnalysisPage.tsx
│   │   │   │   └── ...her rapor tipi için sayfa
│   │   │   ├── components/
│   │   │   │   ├── ReportFilters.tsx      → tarih, mağaza, kategori filtre paneli
│   │   │   │   ├── ChartContainer.tsx     → grafik wrapper
│   │   │   │   └── ReportExportBar.tsx    → Excel/CSV/PDF export
│   │   │   └── hooks/useReport.ts
│   │   ├── counting/
│   │   ├── waste/
│   │   ├── finance/
│   │   └── settings/
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts              → Axios instance (interceptor: token, 401 refresh, 403 toast, network error)
│   │   │   └── types.ts              → ApiResponse<T>, PaginatedResult<T>, ServerSideRequest
│   │   ├── hooks/
│   │   │   ├── useDebounce.ts
│   │   │   ├── usePagination.ts
│   │   │   ├── usePermission.ts
│   │   │   ├── usePrint.ts           → yazdırma hook'u
│   │   │   └── useUnsavedChanges.ts  → form dirty state hook
│   │   ├── i18n/
│   │   │   ├── config.ts             → i18next yapılandırması
│   │   │   └── tr.ts                 → Türkçe sabitler (tarih, para, sayı formatı)
│   │   ├── sentry/
│   │   │   └── init.ts               → Sentry başlatma, hata filtreleme
│   │   ├── signalr/
│   │   │   └── notificationHub.ts    → SignalR bağlantı yönetimi
│   │   └── utils/
│   │       ├── formatters.ts          → formatCurrency(amount), formatDate(date), formatQuantity(qty, isDecimal)
│   │       ├── constants.ts
│   │       └── printUtils.ts          → yazdırma yardımcıları
│   ├── store/
│   │   ├── authStore.ts               → Zustand: kullanıcı, token, permissions
│   │   ├── uiStore.ts                → Zustand: sidebar durumu, tema, dil
│   │   └── notificationStore.ts      → Zustand: okunmamış bildirimler
│   └── types/
│       └── index.ts
├── tailwind.config.ts
├── vite.config.ts
├── .env.example                       → VITE_API_URL, VITE_SENTRY_DSN, VITE_SIGNALR_URL
└── package.json
```

---

## Sidebar Navigasyon Yapısı
```typescript
// SidebarNavConfig.ts
const navigation = [
  {
    group: "Ana Sayfa",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/", permission: null },
    ]
  },
  {
    group: "Ürün Yönetimi",
    items: [
      { label: "Ürünler", icon: Package, path: "/products", permission: "Catalog.View" },
      { label: "Kategoriler", icon: FolderTree, path: "/categories", permission: "Catalog.View" },
      { label: "Markalar", icon: Tag, path: "/brands", permission: "Catalog.View" },
    ]
  },
  {
    group: "Müşteri",
    items: [
      { label: "Müşteriler", icon: Users, path: "/customers", permission: "Customer.View" },
      { label: "Market Kartları", icon: CreditCard, path: "/cards", permission: "Customer.ViewCards" },
      { label: "Kart Kategorileri", icon: Layers, path: "/card-categories", permission: "Customer.ManageCards" },
    ]
  },
  {
    group: "Tedarik Zinciri",
    items: [
      { label: "Tedarikçiler", icon: Truck, path: "/suppliers", permission: "Supplier.View" },
      { label: "Satın Alma Talepleri", icon: FileText, path: "/purchase-requests", permission: "Procurement.View" },
      { label: "Teklif Talepleri (RFQ)", icon: FileSearch, path: "/rfqs", permission: "Procurement.View" },
      { label: "Sözleşmeler", icon: FileCheck, path: "/purchase-contracts", permission: "Procurement.View" },
      { label: "Satın Alma Siparişleri", icon: ShoppingCart, path: "/purchase-orders", permission: "Procurement.View" },
      { label: "Mal Kabul", icon: PackageCheck, path: "/goods-receipts", permission: "Procurement.Receive" },
    ]
  },
  {
    group: "Depo & Mağaza",
    items: [
      { label: "Depolar", icon: Warehouse, path: "/warehouses", permission: "Warehouse.View" },
      { label: "Mağazalar", icon: Store, path: "/stores", permission: "Store.View" },
      { label: "Mağaza Talepleri", icon: ClipboardList, path: "/store-requisitions", permission: "Transfer.View" },
      { label: "Transferler", icon: ArrowLeftRight, path: "/transfers", permission: "Transfer.View" },
      { label: "İrsaliyeler", icon: FileText, path: "/waybills", permission: "Transfer.View" },
      { label: "Tutarsızlıklar", icon: AlertTriangle, path: "/discrepancies", permission: "Transfer.ManageDiscrepancy" },
    ]
  },
  {
    group: "Stok Yönetimi",
    items: [
      { label: "Stok Durumu", icon: BarChart3, path: "/inventory/balances", permission: "Inventory.View" },
      { label: "Stok Hareketleri", icon: Activity, path: "/inventory/movements", permission: "Inventory.View" },
      { label: "Transit Stok", icon: TruckIcon, path: "/inventory/transit", permission: "Inventory.View" },
      { label: "Konsiye Stok", icon: Handshake, path: "/inventory/consignment", permission: "Inventory.View" },
      { label: "Lot / SKT", icon: Calendar, path: "/inventory/lots", permission: "Inventory.View" },
      { label: "Stok Alarmları", icon: Bell, path: "/inventory/alerts", permission: "Inventory.View" },
      { label: "Yenileme Önerileri", icon: RefreshCw, path: "/inventory/reorder", permission: "Inventory.Reorder" },
      { label: "Depo İçi Transfer", icon: MoveHorizontal, path: "/inventory/internal-transfers", permission: "Inventory.InternalTransfer" },
      { label: "Sayım", icon: ClipboardCheck, path: "/counting", permission: "Counting.View" },
      { label: "Fire", icon: Trash2, path: "/waste", permission: "Waste.View" },
      { label: "Stok Açılış", icon: Upload, path: "/inventory/opening", permission: "Inventory.OpeningStock" },
    ]
  },
  {
    group: "Satış & Fiyatlandırma",
    items: [
      { label: "Satışlar", icon: Receipt, path: "/sales", permission: "Sales.View" },
      { label: "Fiyat Listeleri", icon: DollarSign, path: "/price-lists", permission: "Pricing.View" },
      { label: "Mağaza Fiyatları", icon: Store, path: "/store-prices", permission: "Pricing.View" },
      { label: "Promosyonlar", icon: Percent, path: "/promotions", permission: "Pricing.ViewPromotions" },
      { label: "Fiyat Geçmişi", icon: History, path: "/price-history", permission: "Pricing.View" },
    ]
  },
  {
    group: "Finans",
    items: [
      { label: "Cari Hesaplar", icon: BookOpen, path: "/current-accounts", permission: "Finance.View" },
      { label: "Kasa İşlemleri", icon: Banknote, path: "/cash-transactions", permission: "Finance.View" },
      { label: "Banka Hesapları", icon: Building, path: "/bank-accounts", permission: "Finance.View" },
    ]
  },
  {
    group: "Raporlar",
    items: [
      { label: "Satış Raporları", icon: TrendingUp, path: "/reports/sales", permission: "Reporting.View" },
      { label: "Stok Raporları", icon: BarChart, path: "/reports/inventory", permission: "Reporting.View" },
      { label: "Stok Değerleme", icon: Calculator, path: "/reports/valuation", permission: "Reporting.View" },
      { label: "Karlılık", icon: PieChart, path: "/reports/profitability", permission: "Reporting.View" },
      { label: "ABC Analizi", icon: Layers, path: "/reports/abc", permission: "Reporting.View" },
      { label: "Kart Raporları", icon: CreditCard, path: "/reports/cards", permission: "Reporting.View" },
    ]
  },
  {
    group: "Sistem",
    items: [
      { label: "Kullanıcılar", icon: Users, path: "/users", permission: "Identity.ViewUsers" },
      { label: "Roller & Yetkiler", icon: Shield, path: "/roles", permission: "Identity.ViewRoles" },
      { label: "Sistem Ayarları", icon: Settings, path: "/settings", permission: "System.ManageSettings" },
      { label: "Audit Log", icon: FileText, path: "/audit-log", permission: "System.ViewAudit" },
      { label: "Arka Plan İşler", icon: Clock, path: "/background-jobs", permission: "System.ManageJobs" },
    ]
  },
];
```

---

## AG Grid Ortak Yapılandırma (DataTable.tsx)
```typescript
const defaultColDef: ColDef = {
  sortable: true,
  filter: true,
  resizable: true,
  floatingFilter: true,
  filterParams: { buttons: ['reset', 'apply'] },
  minWidth: 80,
};

// Sütun tipleri (columnTypes.ts):
// - currencyColumn: valueFormatter → ₺1.234,56 formatı, right-align
// - quantityColumn: valueFormatter → 1.250 kg veya 12 adet (isDecimal'e göre)
// - dateColumn: valueFormatter → dd.MM.yyyy, filtre: agDateColumnFilter
// - statusColumn: cellRenderer → StatusBadge, filtre: set filter (multi-select)
// - actionsColumn: pinned right, cellRenderer → ActionsCellRenderer, suppressMenu

// Server-side row model: IServerSideDatasource → API'ye request gönderir
// Sütun durumu localStorage'da → ColumnStateManager
// Loading/Empty overlay özelleştirilmiş → Türkçe mesajlar
// AG Grid Türkçe lokalizasyon: AG_GRID_LOCALE_TR
// Toplu seçim: checkboxSelection + headerCheckboxSelection → BulkActionBar gösterir
```

## Select2 / react-select Ortak Yapılandırma
```typescript
// SearchableSelect varsayılan props:
// - isClearable: true
// - isSearchable: true
// - placeholder: "Seçiniz..."
// - noOptionsMessage: () => "Sonuç bulunamadı"
// - loadingMessage: () => "Yükleniyor..."
// - Styles: shadcn/ui tema token'larına uyumlu (border, focus ring, dark mode)

// AsyncSelect:
// - debounce: 300ms
// - minInputLength: 2 (2 karakterden sonra arama başlar)
// - cacheOptions: true (aynı arama tekrar API'ye gitmez)
```

---

## Lokalizasyon (i18n)
- **Kütüphane**: react-i18next
- **Varsayılan dil**: Türkçe (tr)
- **Tarih formatı**: dd.MM.yyyy (date-fns, tr locale)
- **Para formatı**: ₺1.234,56 (Intl.NumberFormat, tr-TR)
- **Ondalık ayırıcı**: virgül (1.250,00 kg)
- **Binlik ayırıcı**: nokta
- **AG Grid lokalizasyon**: AG_GRID_LOCALE_TR
- **react-select lokalizasyon**: Türkçe mesajlar
- **Zod hata mesajları**: Türkçe özelleştirme

## Erişilebilirlik (a11y)
- Tüm form alanlarında `aria-label` veya `aria-labelledby`
- Hata mesajları `aria-describedby` ile bağlı
- Klavye navigasyon: Tab sırası mantıklı, Enter ile submit
- Focus visible: tüm interaktif elemanlar focus ring gösterir
- Dialog/Modal: focus trap, ESC ile kapatma, aria-modal
- Toast bildirimleri: aria-live="polite"
- Renk kontrastı: WCAG AA seviyesi minimum
- İkonlu butonlarda `aria-label` (sadece ikon varsa)

## Hata İzleme (Sentry)
- **Kütüphane**: @sentry/react
- Başlatma: `Sentry.init({ dsn, environment, release })`
- React ErrorBoundary entegrasyonu: yakalanmamış hatalar otomatik raporlanır
- Breadcrumbs: kullanıcı aksiyonları, API çağrıları, route değişiklikleri
- User context: userId, email, role (hassas veri yok)
- Performance monitoring: sayfa yükleme, API çağrı süreleri
- Source maps: production build'de upload edilir

## Oturum Zaman Aşımı (SessionTimeout)
- Hareketsizlik süresi: 30 dakika (SystemSetting'den okunabilir)
- 25. dakikada uyarı modal'i: "Oturumunuz 5 dakika içinde kapanacak. Devam etmek istiyor musunuz?"
- "Devam et" → zamanlayıcı sıfırlanır
- 30. dakikada → otomatik logout → login sayfasına yönlendirme + toast
- Mouse move, keypress, click → zamanlayıcı sıfırlar

## Kaydedilmemiş Değişiklik Koruması (UnsavedChangesGuard)
- React Hook Form `isDirty` state izlenir
- Sayfa terk (route değişikliği) veya tarayıcı kapama → "Kaydedilmemiş değişiklikler var. Ayrılmak istediğinize emin misiniz?" dialog
- beforeunload event ile tarayıcı kapamayı yakalar
- Form başarıyla kaydedildiğinde guard kaldırılır

## Ağ Durumu (NetworkStatus)
- `navigator.onLine` izlenir
- Çevrimdışı olduğunda: üstte kırmızı banner "İnternet bağlantısı kesildi"
- Çevrimiçi olduğunda: yeşil banner "Bağlantı yeniden sağlandı" (3sn sonra kaybolur)
- API hata durumunda: retry butonu ile yeniden deneme

---

## Yazdırma Stratejisi
- **Yöntem**: `@media print` CSS + `window.print()`
- **Sayfa düzeni**: A4 portrait/landscape (belge tipine göre)
- **Ortak print layout**: şirket logosu, belge başlığı, tarih, sayfa numarası
- **Her yazdırılabilir belge için ayrı bileşen**: (src/components/print/)
- **Yazdırma akışı**: "Yazdır" butonu → PrintLayout render → window.print() → normal görünüme dön
- **PDF export**: html2pdf.js veya react-to-print ile (opsiyonel)

### Yazdırılabilir Belgeler
| Belge | Format | İçerik |
|-------|--------|--------|
| İrsaliye | A4 portrait | Gönderen/alıcı, araç, kalemler, imza alanları |
| Satın Alma Siparişi | A4 portrait | Tedarikçi, kalemler, toplamlar, onay bilgisi |
| Mal Kabul Fişi | A4 portrait | PO referansı, teslim alınan kalemler, lot/SKT |
| Sayım Listesi | A4 portrait | Lokasyon, ürünler, sistem miktar, boş sayım kolonu |
| Fire Tutanağı | A4 portrait | Lokasyon, sebep, kalemler, maliyet, onay |
| Cari Hesap Ekstre | A4 portrait | Hesap bilgisi, hareketler, bakiye |
| Stok Değerleme | A4 landscape | Lokasyon, ürünler, miktar, maliyet, toplam değer |
| Kart Yükleme Makbuzu | 80mm termal | Kart no, müşteri, yüklenen tutar, yeni bakiye |
| Rapor | A4 landscape | Filtrelere göre dinamik, tablolar + grafikler |

---

## Yetkilendirme
- Route guard: `<ProtectedRoute permission="Catalog.View" />`
- Bileşen seviyesi: `<PermissionGate permission="Catalog.Create">` → yetkisizse render etme
- Sidebar: sadece yetkili menü öğeleri görünür (SidebarNavConfig'den filtrelenir)
- AG Grid aksiyon butonları: yetki kontrolü (düzenle/sil sadece yetkili görür)
- API hatası 403 → toast ile bilgilendirme

## Tema
- Tailwind CSS dark mode (class strategy)
- shadcn/ui tema token'ları: `--primary`, `--destructive`, `--muted`, vb.
- Tema tercihi: localStorage + Zustand uiStore
- Sistem tercihine uyum: `prefers-color-scheme` media query

---

## Kabul Kriterleri
- [ ] Proje yapısı, Vite dev server çalışıyor
- [ ] AppShell: sidebar + topbar render oluyor
- [ ] Sidebar navigasyon yetki bazlı filtreleniyor
- [ ] AG Grid DataTable ortak ayarlarla çalışıyor (server-side, multi-select filtre, Türkçe)
- [ ] SearchableSelect ve AsyncSelect çalışıyor
- [ ] Route guard yetkilendirme çalışıyor
- [ ] Tema değiştirme çalışıyor (dark/light)
- [ ] Axios interceptor: token ekleme, 401 → refresh, 403 → toast, network error → banner
- [ ] Global arama (Cmd+K) çalışıyor
- [ ] SignalR bildirim bağlantısı + bildirim zili çalışıyor
- [ ] Oturum zaman aşımı: 30dk hareketsizlik → uyarı → logout
- [ ] Kaydedilmemiş değişiklik uyarısı çalışıyor
- [ ] Yazdırma: en az 1 belge (irsaliye) doğru render ediliyor
- [ ] Sentry hata raporlama çalışıyor
- [ ] Türkçe lokalizasyon: tarih, para, AG Grid, mesajlar
- [ ] a11y: Tab navigasyon, aria-label, focus ring, kontrast
