# 501_FRONTEND_MODULE_PLAN — Frontend Modul Plani

> Frontend 3 uygulama, 25 modul halinde yazilacak.
> Her modul bagimsiz bir gorev olarak atanabilir.
> Modullerin bagimliliklari asagida belirtilmistir — bagimliligi olan modul, bagimli oldugu modul bitmeden BASLAMAZ.

---

## OZET TABLO

| # | Uygulama | Modul | Bagimlilik | Tahmini Dosya |
|---|----------|-------|------------|---------------|
| F01 | Admin | Foundation + Layout | — | ~25 |
| F02 | Admin | Ortak Bilesenler (DataTable, Select, Form) | F01 | ~20 |
| F03 | Admin | Auth (Login, Token, Guard) | F01 | ~10 |
| F04 | Admin | Dashboard | F02, F03 | ~15 |
| F05 | Admin | Katalog (Urun, Kategori, Marka, Birim, Vergi) | F02, F03 | ~30 |
| F06 | Admin | Musteri + Kart | F02, F03 | ~20 |
| F07 | Admin | Tedarikci | F02, F03 | ~10 |
| F08 | Admin | Depo + Magaza + OKC | F02, F03 | ~15 |
| F09 | Admin | Envanter / Stok | F02, F03 | ~20 |
| F10 | Admin | Satin Alma (Talep, RFQ, PO, Mal Kabul) | F02, F03 | ~25 |
| F11 | Admin | Transfer (SRQ, TO, Sevkiyat, Teslim, Tutarsizlik) | F02, F03 | ~25 |
| F12 | Admin | Satis (Liste, Detay — admin taraf) | F02, F03 | ~10 |
| F13 | Admin | Fiyatlandirma (Fiyat Listesi, Override, Promosyon) | F02, F03 | ~15 |
| F14 | Admin | Sayim | F02, F03 | ~10 |
| F15 | Admin | Fire | F02, F03 | ~10 |
| F16 | Admin | Finans (Cari, Banka, Kasa) | F02, F03 | ~15 |
| F17 | Admin | Raporlama + Dashboard Grafikleri | F02, F03 | ~25 |
| F18 | Admin | Sistem (Kullanici, Rol, Ayarlar, Audit, Bildirim) | F02, F03 | ~20 |
| F19 | Admin | Yazdirma Sablonlari | F02 | ~10 |
| F20 | POS | Foundation + UI Bilesenler | — | ~20 |
| F21 | POS | Oturum (Login, Kasa Ac/Kapat) | F20 | ~10 |
| F22 | POS | Satis + Odeme + Iade | F20, F21 | ~25 |
| F23 | Mobil | Foundation + PWA + Offline | — | ~15 |
| F24 | Mobil | Mal Kabul + Transfer (Picking/Teslim) | F23 | ~15 |
| F25 | Mobil | Sayim + Fire | F23 | ~10 |

**Toplam: ~25 modul, ~470 dosya**

---

## ADMIN PANEL MODULLERI

### F01 — Foundation + Layout
**Bagimlilik:** Yok (ilk modul)
**Kapsam:**
```
erp-admin/
  package.json              — tum bagimliliklar (React, Vite, Tailwind, AG Grid, react-select, shadcn, vb.)
  vite.config.ts
  tsconfig.json
  tailwind.config.ts
  postcss.config.js
  index.html
  .env                      — VITE_API_URL=http://localhost:5000/api/v1
  .env.example
  src/
    app/
      App.tsx                — root, providers, router
      router.tsx             — React Router v6 route tanimlari (lazy loading)
      providers.tsx          — QueryClientProvider, ThemeProvider, Toaster, ErrorBoundary
    components/
      layout/
        AppShell.tsx          — sidebar + topbar + content wrapper
        Sidebar.tsx           — katlanabilir, modul gruplari, ikon+etiket, yetki duyarli
        SidebarNavConfig.ts   — menu yapisi tanimi (tum moduller)
        Topbar.tsx            — breadcrumb, global arama tetikleyici, bildirim zili, kullanici menu
        Breadcrumb.tsx        — route'a gore otomatik breadcrumb
        NotificationBell.tsx  — API polling, okunmamis sayi badge, dropdown liste
        SessionTimeout.tsx    — 30dk hareketsizlik → uyari modal → logout
        NetworkStatus.tsx     — cevrimdisi banner
      ui/                     — shadcn/ui bilesenler (npx shadcn-ui@latest add ...)
        button.tsx, input.tsx, badge.tsx, dialog.tsx, card.tsx,
        tabs.tsx, sheet.tsx, popover.tsx, dropdown-menu.tsx,
        tooltip.tsx, separator.tsx, skeleton.tsx, avatar.tsx,
        command.tsx (Cmd+K icin), scroll-area.tsx
    lib/
      api/
        client.ts             — Axios instance, interceptors (JWT, refresh, envelope unwrap)
        types.ts              — ApiResponse<T>, PagedResult<T>, PagedRequest
      hooks/
        useDebounce.ts
        useLocalStorage.ts
        useMediaQuery.ts
      utils/
        formatters.ts         — formatCurrency, formatQuantity, formatDate, formatDateTime
        cn.ts                 — clsx + tailwind-merge helper
      constants/
        index.ts              — API_URL, DEFAULT_PAGE_SIZE, vb.
    styles/
      globals.css             — Tailwind base, shadcn tema degiskenleri, dark mode
```

**Kabul Kriteri:**
- `npm run dev` → tarayicida acilir
- Sidebar katlanir/acilir
- Koyu/acik tema calisiir
- Breadcrumb route'a gore guncellenir
- Axios interceptor JWT token ekler
- 30dk hareketsizlik sonrasi uyari modali cikar

---

### F02 — Ortak Bilesenler
**Bagimlilik:** F01
**Kapsam:**
```
src/components/
  data-table/
    DataTable.tsx             — AG Grid wrapper
                                - Server-side datasource (pageNumber, pageSize, sort, filter → API)
                                - AG_GRID_LOCALE_TR (Turkce)
                                - Sutun durumu localStorage persistence (ColumnStateManager)
                                - Varsayilan: resizable, sortable, filterable, floating filter
                                - Bos tablo: "Kayit bulunamadi"
                                - Loading overlay
    columnTypes.ts            — onceden tanimli kolon tipleri (currency, quantity, date, status, actions)
    StatusBadge.tsx            — renkli durum badge cell renderer (STATUS_COLORS mapping)
    ActionsCellRenderer.tsx    — goruntle/duzenle/sil butonlari (yetki kontrolu, PermissionGate ile)
    ExportButtons.tsx          — [CSV] [Excel] butonlari (AG Grid CSV + xlsx)
    BulkActionBar.tsx          — secili satirlar icin toplu islem cubugu
    ColumnStateManager.ts      — localStorage sutun durumu kaydet/yukle
    AG_GRID_LOCALE_TR.ts       — 40+ Turkce ceviri
  form/
    FormField.tsx              — label + input + hata mesaji wrapper
    SearchableSelect.tsx       — react-select wrapper (isClearable, isSearchable)
    AsyncSelect.tsx            — react-select async (debounce 300ms, minInputLength:2, cacheOptions)
    DatePicker.tsx             — shadcn date-picker (react-day-picker + Radix Popover, TR locale)
    DateRangePicker.tsx        — cift tarih secici (raporlar icin)
    CurrencyInput.tsx          — TL formati (₺ prefix, nokta binlik, virgul ondalik)
    QuantityInput.tsx          — miktar (+/- butonlari, decimal destegi)
    MultiStepForm.tsx          — wizard (adim gostergesi, ileri/geri, adim bazli validation)
    FormActions.tsx            — kaydet/iptal butonlari (dirty state, loading state)
    UnsavedChangesGuard.tsx    — sayfa terk uyarisi (React Router blocker)
    FileUploader.tsx           — surukle-birak dosya/gorsel yukleme
  feedback/
    EmptyState.tsx             — aciklayici mesaj + aksiyon butonu
    LoadingSkeleton.tsx        — sayfa/tablo/form skeleton varyantlari
    ConfirmDialog.tsx          — silme/iptal onay dialog'u ("Bu islemi geri alamazsiniz")
    ErrorBoundary.tsx          — React error boundary
    RetryButton.tsx            — hata sonrasi yeniden dene
  common/
    GlobalSearch.tsx            — Cmd+K modal (shadcn Command component)
    PageHeader.tsx              — baslik + aciklama + aksiyon butonlari
    StatusTimeline.tsx          — durum akisi timeline (PO, Transfer, Sayim icin)
    DiffViewer.tsx              — eski/yeni deger karsilastirma (audit log icin)
    PermissionGate.tsx          — yetki yoksa children render etme
    ProtectedRoute.tsx          — yetki yoksa 403 sayfasi
```

**Kabul Kriteri:**
- DataTable: AG Grid server-side pagination calisiyor (mock data ile)
- AsyncSelect: debounce arama calisiyor
- DatePicker: Turkce takvim acilir, tarih secilir
- CurrencyInput: ₺ formati dogru
- MultiStepForm: 3 adimli wizard ileri/geri calisiyor
- UnsavedChangesGuard: dirty form varken sayfa terkinde uyari
- PermissionGate: yetkisiz ise buton gorunmuyor

---

### F03 — Auth Modulu
**Bagimlilik:** F01
**Kapsam:**
```
src/features/auth/
  pages/
    LoginPage.tsx              — email + sifre formu, "Beni hatirla", hata gosterimi
    ForbiddenPage.tsx          — 403 "Yetkiniz yok" sayfasi
    NotFoundPage.tsx           — 404 sayfasi
  hooks/
    useAuth.ts                 — login, logout, refreshToken, hasPermission
  api/
    authApi.ts                 — login, refresh, revoke, changePassword
  store/
    authStore.ts               — Zustand: accessToken, refreshToken, user, permissions, persist
  types/
    auth.ts                    — LoginRequest, LoginResponse, UserDto, TokenResponse
```

**Kabul Kriteri:**
- Login formu → API → basarili → dashboard'a yonlendir
- Gecersiz sifre → hata mesaji
- Token localStorage'da persist
- 401 → otomatik refresh dene → basarisiz → logout
- hasPermission hook calisiyor

---

### F04 — Dashboard
**Bagimlilik:** F02, F03
**Kapsam:**
```
src/features/dashboard/
  pages/
    DashboardPage.tsx
  components/
    KPICard.tsx                — deger + degisim %, yesil/kirmizi ok
    KPIGrid.tsx                — 5 KPI karti (bugunun satisi, iadesi, stok degeri, bekleyen PO, acik alarm)
    SalesTrendChart.tsx        — son 30 gun cizgi grafik (Recharts LineChart)
    HourlySalesChart.tsx       — bugunun saatlik satisi (Recharts BarChart)
    PaymentDistributionChart.tsx — odeme yontemi dagilimi (Recharts PieChart)
    CategorySalesChart.tsx     — kategori bazli satis (Recharts horizontal BarChart)
    RecentSalesWidget.tsx      — son 10 satis mini tablo
    CriticalStockWidget.tsx    — kritik stok uyarilari (son 5)
    ExpiringProductsWidget.tsx — SKT yaklasan urunler (son 5)
    PendingRequestsWidget.tsx  — bekleyen magaza talepleri (son 5)
    RecentNotificationsWidget.tsx
  hooks/
    useDashboard.ts
  api/
    dashboardApi.ts
  types/
    dashboard.ts
```

---

### F05 — Katalog Modulu
**Bagimlilik:** F02, F03
**Kapsam:**
```
src/features/catalog/
  pages/
    ProductListPage.tsx        — AG Grid (kod, isim, kategori, marka, tip badge, durum)
    ProductCreatePage.tsx      — 8 adimli wizard
    ProductDetailPage.tsx      — sekmeli (bilgi, barkodlar, stok, hareketler, tedarikciler)
    ProductEditPage.tsx
    CategoryListPage.tsx       — agac gorunumu (3 seviye hiyerarsi, surukle-birak)
    BrandListPage.tsx          — AG Grid + hizli ekleme modal
    UnitListPage.tsx           — AG Grid + CRUD modal
    TaxProfileListPage.tsx     — AG Grid + CRUD modal
  components/
    ProductWizard.tsx          — 8 adimli form
    ProductBasicInfoStep.tsx   — isim, kategori Select2, marka Select2, birim, vergi profili, ProductType
    ProductStockPolicyStep.tsx — min/max stok, reorder, maliyet metodu, lot/SKT, raf omru
    ProductBarcodesStep.tsx    — barkod tablo + ekleme formu
    ProductSuppliersStep.tsx   — tedarikci Select2 async + tablo
    ProductSummaryStep.tsx     — tum bilgiler ozet karti
    VariantManager.tsx         — nitelik tanimi + matris + barkod atamasi
    BundleBuilder.tsx          — bilesen ekleme (urun Select2 + miktar)
    CategoryTree.tsx           — agac gorunumu, surukle-birak, inline edit
    ProductForm.tsx            — duzenleme formu
  hooks/
    useProducts.ts, useCategories.ts, useBrands.ts, useUnits.ts, useTaxProfiles.ts
  api/
    productApi.ts, categoryApi.ts, brandApi.ts, unitApi.ts, taxProfileApi.ts
  types/
    product.ts, category.ts, brand.ts
```

---

### F06 — Musteri + Kart Modulu
**Bagimlilik:** F02, F03
**Kapsam:**
```
src/features/customer/
  pages/
    CustomerListPage.tsx       — AG Grid
    CustomerCreatePage.tsx     — form (isim, telefon, email, vergi no, tip, notlar)
    CustomerDetailPage.tsx     — sekmeli (bilgi, adresler, satis gecmisi, cari, puan, kartlar)
    CardCategoryListPage.tsx   — AG Grid + form modal
    CardListPage.tsx           — AG Grid (kart no, kategori badge, musteri, bakiye, durum)
    CardDetailPage.tsx         — sekmeli (bilgi, hareketler, yukleme)
  components/
    CustomerForm.tsx
    AddressManager.tsx         — adres ekleme/duzenleme/silme
    CardForm.tsx               — olusturma (kategori, musteri, ilk bakiye)
    BulkCardCreate.tsx         — toplu kart olusturma (kategori + adet)
    CardLoadForm.tsx           — bakiye yukleme (tutar + odeme yontemi)
    CardTransferForm.tsx       — kartlar arasi bakiye transfer
  hooks/ api/ types/
```

---

### F07 — Tedarikci Modulu
**Bagimlilik:** F02, F03
```
src/features/supplier/
  pages/
    SupplierListPage.tsx, SupplierCreatePage.tsx, SupplierDetailPage.tsx
  components/
    SupplierForm.tsx           — sekmeli (bilgi, iletisim, adresler, odeme kosullari)
    ContactManager.tsx, AddressManager.tsx, PaymentTermManager.tsx
  hooks/ api/ types/
```

---

### F08 — Depo + Magaza + OKC
**Bagimlilik:** F02, F03
```
src/features/warehouse/
  pages/
    WarehouseListPage.tsx, WarehouseDetailPage.tsx (bolge + lokasyon agac)
    StoreListPage.tsx, StoreDetailPage.tsx (kasa, bolum, OKC)
    OkcDeviceListPage.tsx, OkcDeviceDetailPage.tsx
  components/
    WarehouseForm.tsx, ZoneManager.tsx, LocationTree.tsx
    StoreForm.tsx, CashRegisterManager.tsx, SectionManager.tsx
    OkcDeviceForm.tsx, ZReportHistory.tsx
  hooks/ api/ types/
```

---

### F09 — Envanter / Stok
**Bagimlilik:** F02, F03
```
src/features/inventory/
  pages/
    StockBalancePage.tsx       — AG Grid (urun, varyant, lokasyon, miktar, maliyet, deger)
    MovementHistoryPage.tsx    — AG Grid (tarih, belge tipi, belge no, kalem sayisi)
    CriticalStockPage.tsx      — AG Grid (reorder point alti, kirmizi vurgu)
    LotTrackingPage.tsx        — AG Grid (lot no, SKT, durum badge, kalan miktar)
    TransitStockPage.tsx       — AG Grid (urun, kaynak→hedef, durum)
    ConsignmentStockPage.tsx   — AG Grid (tedarikci, urun, miktar, fiyat)
    InternalTransferPage.tsx   — form (lokasyon Select2 + kalem AG Grid inline)
    ReorderSuggestionsPage.tsx — AG Grid + toplu "Talebe Donustur" butonu
    StockAlertsPage.tsx        — AG Grid (tip, severity badge, mesaj) + toplu okundu
    OpeningBalancePage.tsx     — toplu stok girisi formu
    StockValuationPage.tsx     — rapor (lokasyon/kategori filtre, maliyet metodu)
    StockAgingPage.tsx         — AG Grid (urun, son hareket, gun, bucket vurgusu)
  components/ hooks/ api/ types/
```

---

### F10 — Satin Alma
**Bagimlilik:** F02, F03
```
src/features/procurement/
  pages/
    PurchaseRequestListPage.tsx, PurchaseRequestCreatePage.tsx, PurchaseRequestDetailPage.tsx
    RfqListPage.tsx, RfqCreatePage.tsx, RfqDetailPage.tsx, QuotationComparisonPage.tsx
    ContractListPage.tsx, ContractCreatePage.tsx, ContractDetailPage.tsx
    PurchaseOrderListPage.tsx, PurchaseOrderCreatePage.tsx (wizard), PurchaseOrderDetailPage.tsx
    GoodsReceiptListPage.tsx, GoodsReceiptCreatePage.tsx, GoodsReceiptDetailPage.tsx
  components/
    PurchaseRequestForm.tsx, RfqForm.tsx, ContractForm.tsx
    PurchaseOrderWizard.tsx    — 4 adimli (kaynak, tedarikci, kalemler, ozet)
    GoodsReceiptForm.tsx       — PO secimi, kalem bazli miktar/lot/SKT girisi, tolerans kontrolu
    QuotationComparison.tsx    — kalem bazli yan yana, en dusuk yesil
  hooks/ api/ types/
```

---

### F11 — Transfer
**Bagimlilik:** F02, F03
```
src/features/transfer/
  pages/
    StoreRequestListPage.tsx, StoreRequestCreatePage.tsx, StoreRequestApprovalPage.tsx
    TransferOrderListPage.tsx, TransferOrderCreatePage.tsx, TransferOrderDetailPage.tsx
    ShipmentCreatePage.tsx     — kalem bazli sevk miktari + arac/sofor
    WaybillListPage.tsx, WaybillDetailPage.tsx, WaybillPrintPage.tsx
    ReceiptCreatePage.tsx      — kalem bazli teslim, fark kirmizi
    DiscrepancyListPage.tsx, DiscrepancyDetailPage.tsx
  components/
    StoreRequestForm.tsx, TransferOrderForm.tsx, ShipmentForm.tsx
    ReceiptForm.tsx, DiscrepancyActionModal.tsx
  hooks/ api/ types/
```

---

### F12 — Satis (Admin Tarafi)
**Bagimlilik:** F02, F03
```
src/features/sales/
  pages/
    SaleListPage.tsx           — AG Grid (no, magaza, tarih, tutar, durum badge)
    SaleDetailPage.tsx         — kalemler, odemeler, iade gecmisi
  hooks/ api/ types/
```

---

### F13 — Fiyatlandirma
**Bagimlilik:** F02, F03
```
src/features/pricing/
  pages/
    PriceListPage.tsx          — AG Grid (urun, fiyat, min fiyat)
    PriceListEditPage.tsx
    StoreOverrideListPage.tsx  — AG Grid + ekleme modal
    PromotionListPage.tsx      — AG Grid (kod, isim, tip badge, durum, tarih)
    PromotionCreatePage.tsx    — form (tip, tarih, magaza scope, kural ekleme)
    PriceHistoryPage.tsx       — AG Grid (tarih, urun, eski→yeni, kaynak badge)
  components/
    PriceListForm.tsx, StoreOverrideModal.tsx, PromotionForm.tsx, PromotionRuleBuilder.tsx
  hooks/ api/ types/
```

---

### F14 — Sayim
**Bagimlilik:** F02, F03
```
src/features/counting/
  pages/
    CountListPage.tsx, CountCreatePage.tsx, CountDetailPage.tsx
  components/
    CountForm.tsx              — urun bazli miktar girisi, fark sutunu renk kodlu
    CountApproval.tsx          — fark olan kalemlerde stok duzeltme onay
  hooks/ api/ types/
```

---

### F15 — Fire
**Bagimlilik:** F02, F03
```
src/features/waste/
  pages/
    WasteListPage.tsx, WasteCreatePage.tsx, WasteDetailPage.tsx
  components/
    WasteForm.tsx              — lokasyon, sebep kodu Select2, kalem ekleme, fotograf
  hooks/ api/ types/
```

---

### F16 — Finans
**Bagimlilik:** F02, F03
```
src/features/finance/
  pages/
    CurrentAccountListPage.tsx, CurrentAccountDetailPage.tsx (ekstre AG Grid)
    BankAccountListPage.tsx, BankAccountDetailPage.tsx
    CashTransactionListPage.tsx
  components/
    ManualTransactionForm.tsx, BankTransactionForm.tsx
  hooks/ api/ types/
```

---

### F17 — Raporlama
**Bagimlilik:** F02, F03
```
src/features/reports/
  pages/
    SalesReportsPage.tsx       — magaza, urun, kategori, kasiyer, odeme, saatlik, karlilik, bundle
    InventoryReportsPage.tsx   — stok durumu, degerleme, yaslandirma, ABC, kritik, SKT, transit, hareketsiz
    ProcurementReportsPage.tsx — PO ozeti, tedarikci performansi, harcama
    TransferReportsPage.tsx    — ozet, tutarsizlik, talep sikligi
    CardReportsPage.tsx        — bakiye, hareket, suresi dolacak, kategori kullanim
    WasteReportsPage.tsx       — ozet, SKT vs manuel, fire orani
    CountReportsPage.tsx       — sonuc ozeti
  components/
    ReportLayout.tsx           — filtreler + ozet kartlar + grafik + AG Grid + export
    ReportFilters.tsx          — tarih araligi, magaza, kategori filtreleri
    ReportSummaryCards.tsx     — KPI kartlari (raporun ozeti)
  hooks/ api/ types/
```

---

### F18 — Sistem / Ayarlar
**Bagimlilik:** F02, F03
```
src/features/system/
  pages/
    UserListPage.tsx, UserCreatePage.tsx, UserEditPage.tsx
    RoleListPage.tsx, RoleCreatePage.tsx
    SystemSettingsPage.tsx     — kategori bazli sekmeler, anahtar-deger
    AuditLogPage.tsx           — AG Grid + detay modal (DiffViewer)
    NotificationsPage.tsx      — bildirim listesi, tercih ayarlari
    BackgroundJobsPage.tsx     — AG Grid (is adi, durum, son calisma) + manuel tetikle
  components/
    UserForm.tsx, RoleForm.tsx (yetki atamasi — modul bazli gruplu checkbox)
    PermissionMatrix.tsx, AuditDetailModal.tsx
  hooks/ api/ types/
```

---

### F19 — Yazdirma Sablonlari
**Bagimlilik:** F02
```
src/components/print/
  PrintButton.tsx              — react-to-print tetikleyici
  WaybillPrint.tsx             — A4 irsaliye (gonderen/alici, arac, kalemler, imza)
  PurchaseOrderPrint.tsx       — A4 PO (tedarikci, kalemler, toplamlar, onay)
  GoodsReceiptPrint.tsx        — A4 mal kabul fisi (PO ref, kalemler, lot/SKT)
  InventoryCountPrint.tsx      — A4 sayim listesi (lokasyon, urunler, bos sayim kolonu)
  WasteRecordPrint.tsx         — A4 fire tutanagi (lokasyon, sebep, kalemler, maliyet)
  CurrentAccountStatement.tsx  — A4 cari hesap ekstre
  StockValuationPrint.tsx      — A4 landscape stok degerleme
  CardReceiptPrint.tsx         — 80mm termal kart yukleme makbuzu
```

---

## POS MODULLERI

### F20 — POS Foundation + UI Bilesenler
**Bagimlilik:** Yok (bagimsiz uygulama)
**Kapsam:**
```
erp-pos/
  package.json, vite.config.ts, tsconfig.json, tailwind.config.ts, index.html, .env
  src/
    app/ (App.tsx, router.tsx, providers.tsx)
    components/
      ui/
        TouchButton.tsx        — min 56x56px, ripple animasyon, aktif/disabled
        TouchModal.tsx         — tam/yarim ekran, swipe to close
        TouchInput.tsx         — dokunulunca numpad/klavye acar
        Toast.tsx              — buyuk bildirim
      pos/
        BarcodeListener.tsx    — gizli input, USB HID dinleyici
        Numpad.tsx             — buyuk ekran numpad (miktar, tutar, PIN)
        TopStatusBar.tsx       — magaza, kasa, kasiyer, OKC durumu, saat
        ActionBar.tsx          — alt aksiyon butonlari (buyuk, renkli)
        NetworkStatusBar.tsx
      fiscal/
        FiscalStatus.tsx       — OKC baglanti durumu
        FiscalReceiptModal.tsx — yazdir/hata/tekrar dene
    lib/
      api/client.ts, types.ts
      hooks/
        useBarcodeListener.ts  — USB HID barkod hook
        useBeep.ts             — sesli geri bildirim
        useVibrate.ts          — titresim
        useKeyboardShortcuts.ts — F1-F10, ESC, DELETE kisayollari
      utils/
        barcodeParser.ts       — tartili barkod parse (2XPPPPWWWWWC)
        formatters.ts
    store/
      authStore.ts             — token, user (Zustand + persist)
      posStore.ts              — sepet, musteri, odemeler (Zustand)
    styles/globals.css
```

---

### F21 — POS Oturum (Login + Kasa Ac/Kapat)
**Bagimlilik:** F20
```
src/features/session/
  pages/
    LoginPage.tsx              — magaza secimi (buyuk butonlar) + kasa secimi + PIN (numpad)
    CashSessionOpenPage.tsx    — acilis bakiyesi numpad + "OTURUMU AC" buyuk yesil buton
    CashSessionClosePage.tsx   — kapanis bakiyesi + sistem hesaplamasi + fark + Z-raporu
  hooks/
    useCashSession.ts
  api/
    sessionApi.ts
  types/
    session.ts
```

---

### F22 — POS Satis + Odeme + Iade
**Bagimlilik:** F20, F21
```
src/features/sale/
  pages/
    SalePage.tsx               — ana POS ekrani (split layout: sol=%60, sag=%40)
    ReturnPage.tsx             — iade ekrani
  components/
    ProductSearch.tsx          — dokunmatik urun arama
    QuickProductGrid.tsx       — sik satilan 4x4 grid
    CategoryTabs.tsx           — kategori sekmeleri
    Basket.tsx                 — sepet listesi
    BasketItem.tsx             — kalem (isim, miktar, fiyat, promosyon badge)
    BasketSummary.tsx          — ara toplam, KDV, indirim, TOPLAM
    PaymentPanel.tsx           — odeme yontemi butonlari + tutar numpad
    ReceiptPreview.tsx         — fis onizleme
    VariantPickerModal.tsx     — varyant secim grid (buyuk butonlar, stok durumu)
    CustomerLookup.tsx         — telefon arama (ekran klavye)
    ManualDiscountModal.tsx    — % veya ₺ indirim (numpad)
    CardOperations.tsx         — kart barkod okut → bakiye sorgula
    ReturnFlow.tsx             — orijinal satis sec → kalem bazli iade
    ParkedSalesModal.tsx       — parklanmis satislar listesi
    WeightEntryModal.tsx       — manuel agirlik girisi (numpad)
    ZReportModal.tsx, XReportModal.tsx
  hooks/
    useSale.ts, usePayment.ts, useReturn.ts
  api/
    saleApi.ts, posLookupApi.ts, fiscalApi.ts
  types/
    sale.ts, payment.ts
```

---

## MOBIL DEPO MODULLERI

### F23 — Mobil Foundation + PWA + Offline
**Bagimlilik:** Yok (bagimsiz uygulama)
**Kapsam:**
```
erp-mobile/
  package.json, vite.config.ts (Vite PWA plugin), tsconfig.json, tailwind.config.ts, index.html
  public/
    manifest.json              — display: standalone, theme_color, icons
    icons/                     — 192x192, 512x512
  src/
    app/ (App.tsx, router.tsx, providers.tsx)
    components/
      layout/
        MobileShell.tsx        — alt tab bar + ust durum cubugu
        BottomTabBar.tsx       — 5 tab (Ana, Kabul, Transfer, Sayim, Fire)
        StatusBar.tsx          — baglanti, senkronizasyon badge, kullanici
        SyncIndicator.tsx      — spinner/basarili/hata
      scanner/
        BarcodeScanner.tsx     — kamera barkod tarama (html5-qrcode)
        ScanResult.tsx         — tarama sonucu (urun bilgisi kart)
        ManualEntry.tsx        — manuel barkod girisi
      form/
        BigNumpad.tsx          — buyuk dokunmatik numpad
        MobileSelect.tsx       — tam ekran modal dropdown
        DateInput.tsx          — native date picker (mobilde sorun yok)
        PhotoCapture.tsx       — kamera ile fotograf cekme
      feedback/
        SuccessAnimation.tsx, ErrorAlert.tsx, SwipeableCard.tsx, PullToRefresh.tsx
      common/
        TaskCard.tsx, ProductInfoCard.tsx, LocationBadge.tsx
    lib/
      api/client.ts (offline queue destekli)
      offline/
        syncQueue.ts           — IndexedDB islem kuyrugu
        syncManager.ts         — online olunca kuyruk isleme
        offlineCache.ts        — urun/lokasyon cache (IndexedDB)
      hooks/
        useOnlineStatus.ts, useVibrate.ts, useBeep.ts
    store/
      authStore.ts, offlineStore.ts
    features/auth/ (LoginPage, useAuth)
    features/home/ (HomePage — bekleyen gorevler ozeti)
    styles/globals.css
```

---

### F24 — Mobil Mal Kabul + Transfer
**Bagimlilik:** F23
```
src/features/
  goods-receipt/
    GoodsReceiptListPage.tsx   — bekleyen PO listesi
    GoodsReceiptPage.tsx       — barkod tara, miktar (BigNumpad), lot, SKT, kaydet
    useGoodsReceipt.ts, goodsReceiptApi.ts
  transfer/
    PickingListPage.tsx        — bekleyen transfer listesi
    PickingPage.tsx            — lokasyon yonlendirme, barkod dogrulama, miktar
    ReceivingListPage.tsx      — bekleyen teslim listesi
    ReceivingPage.tsx          — barkod tara, miktar, fark bildirimi, hasar foto
    useTransferMobile.ts, transferApi.ts
```

---

### F25 — Mobil Sayim + Fire
**Bagimlilik:** F23
```
src/features/
  counting/
    CountListPage.tsx          — aktif sayim listesi
    CountPage.tsx              — barkod tara, miktar gir, fark goster
    useCounting.ts, countingApi.ts
  waste/
    WasteRecordPage.tsx        — barkod tara, sebep sec, miktar, fotograf
    useWaste.ts, wasteApi.ts
```

---

## UYGULAMA SIRASI

### Faz 1 — Foundation (paralel)
```
F01 (Admin Foundation) + F20 (POS Foundation) + F23 (Mobil Foundation)
```

### Faz 2 — Admin Ortak + Auth (paralel)
```
F02 (Ortak Bilesenler) + F03 (Auth)
```

### Faz 3 — Admin Moduller + POS + Mobil (paralel)
```
F04-F19 (Admin modulleri — bagimsiz, paralel yazilabilir)
F21-F22 (POS oturum + satis)
F24-F25 (Mobil mal kabul + sayim)
```

### Faz 4 — Test + Duzeltme
```
Tum uygulamalarda build + test
```
