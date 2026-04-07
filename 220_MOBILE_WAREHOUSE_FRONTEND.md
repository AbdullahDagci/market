# 220_MOBILE_WAREHOUSE_FRONTEND

## Kapsam
Hafif mobil depo operasyonları PWA uygulamasını uygula: mal kabul, transfer toplama, teslim alma, sayım, fire, barkod tarama, offline-first.

---

## Proje Yapısı
```
erp-mobile/
├── public/
│   ├── manifest.json              → PWA manifest (name, icons, theme_color, display: standalone)
│   ├── service-worker.ts          → Workbox service worker (cache stratejisi)
│   └── icons/                     → PWA ikonları (192x192, 512x512)
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx             → React Router (mobil route'lar)
│   │   └── providers.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── MobileShell.tsx    → alt tab bar + üst durum çubuğu
│   │   │   ├── BottomTabBar.tsx   → ana navigasyon (5 tab: Ana Sayfa, Mal Kabul, Transfer, Sayım, Fire)
│   │   │   ├── StatusBar.tsx      → bağlantı durumu, senkronizasyon badge, kullanıcı
│   │   │   └── SyncIndicator.tsx  → senkronizasyon durumu (spinner, ✓, !)
│   │   ├── scanner/
│   │   │   ├── BarcodeScanner.tsx → kamera barkod tarama bileşeni (html5-qrcode)
│   │   │   ├── ScanResult.tsx     → tarama sonucu gösterim (ürün bilgisi kart)
│   │   │   └── ManualEntry.tsx    → manuel barkod girişi (kamera çalışmıyorsa)
│   │   ├── form/
│   │   │   ├── BigNumpad.tsx      → büyük dokunmatik numpad (miktar girişi)
│   │   │   ├── MobileSelect.tsx   → mobil uyumlu dropdown (tam ekran modal)
│   │   │   ├── DateInput.tsx      → native date picker
│   │   │   └── PhotoCapture.tsx   → kamera ile fotoğraf çekme (hasar kaydı)
│   │   ├── feedback/
│   │   │   ├── SuccessAnimation.tsx → başarılı işlem animasyonu (✓)
│   │   │   ├── ErrorAlert.tsx
│   │   │   ├── SwipeableCard.tsx  → sağa kaydır=onayla, sola=reddet
│   │   │   └── PullToRefresh.tsx
│   │   └── common/
│   │       ├── TaskCard.tsx       → iş kartı (görev özeti, durum, ilerleme)
│   │       ├── ProductInfoCard.tsx → ürün bilgi kartı (görsel, isim, barkod, stok)
│   │       └── LocationBadge.tsx  → lokasyon gösterimi (depo-bölge-raf)
│   ├── features/
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx      → depo/mağaza seçimi + giriş
│   │   │   └── useAuth.ts
│   │   ├── home/
│   │   │   └── HomePage.tsx       → bekleyen görevler özeti, hızlı erişim butonları
│   │   ├── goods-receipt/
│   │   │   ├── GoodsReceiptListPage.tsx → bekleyen PO listesi
│   │   │   ├── GoodsReceiptPage.tsx     → kalem bazlı teslim alma
│   │   │   └── useGoodsReceipt.ts
│   │   ├── transfer/
│   │   │   ├── PickingListPage.tsx      → toplama listesi (transfer sevkiyat hazırlığı)
│   │   │   ├── PickingPage.tsx          → ürün bazlı toplama (barkod doğrulama + lokasyon yönlendirme)
│   │   │   ├── ReceivingListPage.tsx    → bekleyen teslim alma listesi
│   │   │   ├── ReceivingPage.tsx        → kalem bazlı teslim alma
│   │   │   └── useTransferMobile.ts
│   │   ├── counting/
│   │   │   ├── CountListPage.tsx        → aktif sayım listesi
│   │   │   ├── CountPage.tsx            → barkod tarama + miktar girişi
│   │   │   └── useCounting.ts
│   │   ├── waste/
│   │   │   ├── WasteRecordPage.tsx      → barkod tarama + miktar + sebep + fotoğraf
│   │   │   └── useWaste.ts
│   │   └── internal-transfer/
│   │       ├── InternalTransferPage.tsx → raf→raf taşıma
│   │       └── useInternalTransfer.ts
│   ├── lib/
│   │   ├── api/client.ts              → Axios (offline queue destekli)
│   │   ├── offline/
│   │   │   ├── syncQueue.ts           → offline işlem kuyruğu (IndexedDB)
│   │   │   ├── syncManager.ts         → online olduğunda kuyruk işleme
│   │   │   ├── conflictResolver.ts    → çakışma çözümleme stratejisi
│   │   │   └── offlineCache.ts        → ürün/lokasyon verileri offline cache (IndexedDB)
│   │   ├── hooks/
│   │   │   ├── useOnlineStatus.ts     → navigator.onLine izleme
│   │   │   ├── useVibrate.ts          → titreşim geri bildirimi
│   │   │   └── useBeep.ts             → sesli geri bildirim (barkod başarı/hata)
│   │   └── utils/
│   │       └── formatters.ts
│   ├── store/
│   │   ├── authStore.ts
│   │   └── syncStore.ts               → senkronizasyon durumu (pending count, last sync)
│   └── types/
├── vite.config.ts                     → PWA plugin (vite-plugin-pwa)
└── package.json
```

---

## Ekranlar

### Ana Sayfa
- Bekleyen görevler kartları:
  - X adet PO mal kabul bekliyor
  - X adet transfer toplama bekliyor
  - X adet transfer teslim alma bekliyor
  - X adet aktif sayım var
- Hızlı erişim butonları (büyük, 2x2 grid)
- Senkronizasyon durumu: "Son sync: 2dk önce" + sync butonu

### Mal Kabul Yardımı
- Bekleyen PO listesi (görev kartları)
- PO seç → kalem listesi (beklenen miktar gösterilir)
- Barkod tarama → ürün eşleştirme → miktar girişi (BigNumpad)
- Lot no / SKT girişi (lot takipli ürünlerde zorunlu)
- Kalem tamamlandığında ✓ animasyonu + titreşim
- Tüm kalemler tamamlanınca → teslim alma onay butonu
- Onay → API çağrısı (veya offline queue)

### Transfer Toplama (Picking)
- Bekleyen transfer sevkiyat listesi
- Transfer seç → toplama listesi (lokasyon sıralı — rota optimizasyonu)
- Her kalem: "Git: Depo A → Bölge 1 → Raf A-03-02" yönlendirme
- Barkod tarama → ürün doğrulama (doğru ürün mü?)
  - Doğru → yeşil ✓ + miktar onay
  - Yanlış → kırmızı ✗ + titreşim + uyarı
- Miktar girişi (BigNumpad)
- Tüm kalemler toplandı → sevkiyat onay

### Transfer Teslim Alma
- Bekleyen teslim alma listesi (gelen sevkiyatlar)
- Sevkiyat seç → beklenen kalem listesi
- Barkod tarama → ürün eşleştirme → teslim miktar girişi
- Beklenen ≠ girilen → otomatik kırmızı vurgu + uyuşmazlık notu alanı
- Tüm kalemler işlendi → teslim al butonu (uyuşmazlık varsa sarı uyarı)

### Sayım Girişi
- Aktif sayım listesi (bu lokasyona ait)
- Sayım seç → ürün listesi
- Barkod tarama → ürün bulma → sayılan miktar girişi (BigNumpad)
- Fark görünümü: sistem vs sayılan (yeşil=eşit, kırmızı=fark)
- Sürekli tarama modu: bir ürün tamamlanınca hemen sonrakine geç

### Fire Kaydı
- Lokasyon otomatik (giriş yapılan depo/mağaza)
- Barkod tarama → ürün bulma
- Miktar girişi (BigNumpad)
- Sebep kodu seçimi (büyük buton listesi: Hasarlı, Bozulmuş, SKT Geçmiş, Çalıntı, Diğer)
- Fotoğraf çekme (hasar kanıtı) — kamera butonu
- Kaydet → draft veya doğrudan submit

### Depo İçi Transfer (Raf Taşıma)
- Kaynak lokasyon seçimi (barkod tarama veya Select)
- Barkod tarama → ürün
- Miktar girişi
- Hedef lokasyon seçimi (barkod tarama veya Select)
- Onayla → transfer

---

## Offline-First Mimari

### Cache Stratejisi (Workbox + IndexedDB)
- **Uygulama shell**: cache-first (HTML, CSS, JS)
- **API verileri**: stale-while-revalidate
- **Statik veri** (ürün listesi, lokasyonlar): IndexedDB'de offline cache
  - Uygulama açılışında veya son sync >30dk ise arka planda güncelle
  - Cache boyutu: son 30 gün aktif ürünler + tüm lokasyonlar

### Offline İşlem Kuyruğu (syncQueue)
```typescript
interface QueuedOperation {
  id: string;
  operationType: 'goods-receipt' | 'transfer-pick' | 'transfer-receive' | 'count-entry' | 'waste-record' | 'internal-transfer';
  payload: any;
  createdAt: Date;
  retryCount: number;
  status: 'pending' | 'syncing' | 'failed';
}
```
- Offline durumda işlemler IndexedDB queue'ya yazılır
- Online olduğunda otomatik senkronizasyon başlar (FIFO sırayla)
- Her işlem sonucu: başarı → kuyruktan sil, hata → retry (max 3)
- Senkronizasyon sırasında: spinner + "X işlem senkronize ediliyor"

### Çakışma Çözümleme (conflictResolver)
- **Son yazan kazanır** (last-write-wins) — basit çakışma senaryoları
- **Stok çakışması**: offline sayım + aynı anda stok hareketi → sunucu tarafında reconcile
- Çözülemeyen çakışma → kullanıcıya uyarı + manuel düzeltme imkanı

### Push Notification
- Service Worker push notification desteği
- Tetikleyiciler:
  - Yeni transfer teslim alma bekliyor
  - Sayım atandı
  - Senkronizasyon hatası

---

## UX Kuralları
- **Dokunmatik hedefler**: minimum 48x48px
- **Tek elle kullanım**: önemli butonlar alt yarıda
- **Swipe gesture**: kart üzerinde sağa kaydır = onayla, sola = reddet
- **Sesli geri bildirim**: barkod başarılı = bip, hata = çift bip
- **Titreşim**: başarılı işlem = kısa, hata = uzun
- **Renk kodlaması**: yeşil=tamamlandı, sarı=bekliyor, kırmızı=hata/fark
- **Pull to refresh**: liste sayfalarında yukarı çek = yenile
- **Büyük yazı boyutu**: min 16px body, 24px başlık
- **Karanlık depo desteği**: koyu tema (AMOLED batarya tasarrufu)

---

## Kabul Kriterleri
- [ ] PWA olarak yüklenebiliyor (Add to Home Screen)
- [ ] Kamera barkod tarama çalışıyor (html5-qrcode)
- [ ] Barkod bulunamayınca manuel giriş imkanı
- [ ] Mal kabul akışı çalışıyor (PO seç → barkod tara → miktar → lot/SKT → onayla)
- [ ] Transfer toplama: lokasyon yönlendirme + barkod doğrulama
- [ ] Transfer teslim alma: miktar farkı otomatik tespit
- [ ] Sayım girişi: barkod → miktar → fark görünümü
- [ ] Fire kaydı: barkod → miktar → sebep → fotoğraf
- [ ] Depo içi transfer: kaynak → ürün → hedef → onayla
- [ ] Offline durumda işlemler queue'ya yazılıyor
- [ ] Online olduğunda otomatik senkronizasyon
- [ ] Push notification çalışıyor
- [ ] Büyük dokunmatik hedefler (48px min)
- [ ] Sesli + titreşim geri bildirim
- [ ] Koyu tema çalışıyor
