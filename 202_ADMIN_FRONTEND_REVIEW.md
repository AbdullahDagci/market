# 202_ADMIN_FRONTEND_REVIEW

## Kontrol Listesi

### AG Grid
- [ ] Tüm tablolar DataTable wrapper kullanıyor
- [ ] Server-side row model uygulanmış
- [ ] Multi-select kolon filtreleri çalışıyor
- [ ] Sütun durumu localStorage'da saklanıyor (ColumnStateManager)
- [ ] Durum sütunları renkli badge ile
- [ ] Aksiyon sütunu sağda sabitlenmiş, yetki duyarlı
- [ ] Export çalışıyor (Excel, CSV)
- [ ] Toplu seçim + BulkActionBar çalışıyor
- [ ] Türkçe lokalizasyon
- [ ] currencyColumn, dateColumn, quantityColumn tipleri doğru formatlıyor

### Select2
- [ ] Tüm dropdown'lar SearchableSelect/AsyncSelect kullanıyor
- [ ] Async'te debounce 300ms, min 2 karakter
- [ ] Bağımlı dropdown'lar çalışıyor
- [ ] Temizlenebilir (clearable)
- [ ] Dark mode'da stil doğru

### Formlar
- [ ] React Hook Form + Zod tüm formlarda
- [ ] Inline validation Türkçe hata mesajları
- [ ] Kaydet butonu pristine iken disabled
- [ ] Wizard'lar adım bazlı validation
- [ ] UnsavedChangesGuard çalışıyor (sayfa terk uyarısı)
- [ ] CurrencyInput, QuantityInput doğru formatlıyor

### Yazdırma
- [ ] En az 5 belge şablonu çalışıyor (irsaliye, PO, mal kabul, sayım, ekstre)
- [ ] A4 sayfa düzeni doğru (@media print)
- [ ] Şirket logo, belge numarası, tarih header'da
- [ ] Tablo verileri sayfa geçişinde kesilmiyor

### Dashboard
- [ ] KPI kartları doğru veri gösteriyor
- [ ] Grafikler render oluyor (Recharts)
- [ ] Widget'lar çalışıyor (son satışlar, alarmlar, bildirimler)
- [ ] Karşılaştırma okları doğru (dünle %, yeşil/kırmızı)

### Raporlama
- [ ] Her rapor tipi için sayfa mevcut
- [ ] ReportFilters çalışıyor (tarih, mağaza, kategori)
- [ ] Grafik + tablo birlikte render
- [ ] Export çalışıyor (Excel, CSV, PDF)
- [ ] Stok değerleme maliyet metodu seçimi
- [ ] ABC analizi A/B/C sınıflandırma görsel
- [ ] Yaşlandırma bucket renk kodlaması

### Navigasyon & Layout
- [ ] Sidebar menü yapısı SidebarNavConfig'den oluşuyor
- [ ] Yetki bazlı filtreleme (yetkisiz menü gizli)
- [ ] Sidebar katlanabilir, aktif sayfa vurgulanmış
- [ ] Breadcrumb doğru
- [ ] Global arama (Cmd+K) çalışıyor
- [ ] Bildirim zili: SignalR bağlantı, okunmamış sayı badge, dropdown

### Durum & Geri Bildirim
- [ ] Loading: skeleton loader
- [ ] Boş durum: mesaj + aksiyon butonu
- [ ] Hata: retry butonu
- [ ] Toast: başarı/hata mesajları
- [ ] Silme: onay dialog'u
- [ ] Network banner: çevrimdışı/çevrimiçi

### Güvenlik & Oturum
- [ ] Route guard yetki kontrolü
- [ ] PermissionGate bileşen seviyesi
- [ ] SessionTimeout: 30dk hareketsizlik → uyarı → logout
- [ ] Axios 401 → refresh, 403 → toast
- [ ] Token memory'de (localStorage'da değil)

### Teknik Kalite
- [ ] Dark/light tema çalışıyor
- [ ] Türkçe: tarih dd.MM.yyyy, para ₺1.234,56, AG Grid, mesajlar
- [ ] a11y: Tab navigasyon, aria-label, focus ring
- [ ] Sentry hata raporlama çalışıyor
- [ ] Lazy loading: route bazlı code splitting
- [ ] Gereksiz re-render yok

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
