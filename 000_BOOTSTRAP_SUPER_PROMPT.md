# 000_BOOTSTRAP_SUPER_PROMPT

Üretim kalitesinde bir Perakende ERP + POS web uygulaması geliştirme sistemi başlatıyorsunuz.

---

## Proje Kapsamı

- 1 merkez depo, 14 mağaza
- Satın alma ve mal kabul
- Depodan mağazaya transfer
- POS satış ve iade
- Fiyatlandırma (merkezi + mağaza bazlı)
- Stok takibi (lot, lokasyon, rezervasyon)
- Sayım ve fire
- Finans (cari hesap, kasa, banka)
- Raporlama
- Admin paneli + POS arayüzü + mobil depo ekranları

---

## Teknoloji Yığını

### Backend
- ASP.NET Core 8 Web API
- Modular Monolith + Clean Architecture
- EF Core 8 + PostgreSQL
- Redis (cache + distributed lock)
- Service Layer pattern (Controller → Service → Repository)
- FluentValidation
- Mapster veya AutoMapper
- Serilog (structured logging)
- JWT + Refresh Token authentication
- SignalR (gerçek zamanlı bildirimler)
- Hangfire veya Quartz (arka plan işleri)
- API versiyonlama (URL segment: /api/v1/)

### Frontend — Admin Panel
- React 18 + TypeScript + Vite
- AG Grid Enterprise — tüm data table'lar için
- Select2 (react-select) — tüm dropdown'lar için
- TanStack Query (server state)
- Zustand (client state)
- React Hook Form + Zod (form validation)
- Tailwind CSS + shadcn/ui (tasarım sistemi)
- React Router v6 (routing)
- Axios (HTTP client)
- date-fns (tarih işlemleri)
- react-hot-toast (bildirimler)
- Lucide React (ikonlar)

### Frontend — POS
- React 18 + TypeScript + Vite
- Ayrı uygulama (farklı build)
- Touch-optimized, klavye odaklı
- Tam ekran kiosk modu

### Mobil Depo
- React + TypeScript (PWA)
- Kamera ile barkod tarama
- Offline-first mimari

---

## Mimari Kurallar (Tüm Modüller İçin Geçerli)

1. Controller'lar iş mantığı içermez — sadece Service katmanına yönlendirir
2. Domain katmanı altyapıya bağımlı olmaz
3. Her modül kendi klasör yapısında izole çalışır
4. Modüller arası iletişim: yalnızca tanımlı interface'ler veya domain event'ler üzerinden
5. Tüm entity'ler `CreatedAt`, `CreatedBy`, `UpdatedAt`, `UpdatedBy` audit alanları içerir
6. Soft delete: `IsDeleted`, `DeletedAt`, `DeletedBy` — uygun entity'lerde
7. Envanter asla doğrudan güncellenmez — tüm stok değişiklikleri `InventoryMovement` + `InventoryMovementLine` üzerinden
8. Parasal değerler `decimal(18,4)` — yuvarlama iş katmanında. Varsayılan para birimi: TRY
9. Miktar değerleri `decimal(18,4)` — tartılı ürünlerde ondalıklı (1.250 kg)

---

## Stok ve Maliyet Kuralları (Tüm Modüller İçin Geçerli)

### Maliyet Hesaplama
- Maliyet metodu **ürün bazlı** tanımlanır (ProductStockPolicy.CostingMethod)
- Desteklenen metodlar: **WeightedAverage** (varsayılan), **FIFO**, **LastCost**
- Her stok hareketi maliyeti InventoryCostHistory'ye kaydeder
- Stok değeri = Quantity × birim maliyet

### Ürün Tipleri
- **Standard**: normal ürün, tek barkod, tek stok
- **Weighted**: tartılı ürün (manav, kasap), barkodda ağırlık bilgisi (EAN-13 prefix 2x)
- **Variant**: varyantlı ürün (renk, beden, gramaj), her varyantın kendi stoğu
- **Bundle**: paket ürün (kampanya seti), bileşenlerden stok düşer

### Stok Politikası (Ürün Bazlı)
- Lot takibi zorunlu/opsiyonel (ürün bazlı ayar)
- SKT takibi zorunlu/opsiyonel
- Negatif stok izni (varsayılan: hayır)
- Reorder point + reorder quantity → otomatik yenileme önerisi
- SKT aksiyonu: Block, Warn, AutoDiscount, AutoWaste

### Transit Stok
- Sevk edilmiş ama teslim alınmamış mallar ayrı izlenir (InventoryTransit)
- Bakiye sorgusunda: Quantity, ReservedQuantity, TransitQuantity, AvailableQuantity

### Konsiye Stok
- Tedarikçiye ait, bizim lokasyonumuzda → ayrı takip (ConsignmentStock)
- Normal InventoryBalance'a dahil değil

---

## Teknik Kurallar (Tüm Modüller İçin Geçerli)

9. Tüm list endpoint'leri sayfalama zorunlu (`PageNumber`, `PageSize`)
10. Tüm write operasyonları transaction içinde
11. Concurrency control: `RowVersion` veya `xmin` (PostgreSQL)
12. Global exception middleware + ProblemDetails formatı
13. Correlation ID middleware — tüm request'lerde
14. Response envelope: `{ success, data, errors, meta }` — tüm API yanıtlarında
15. Farklı modüllerde aynı isimli enum kullanılabilir — her modül kendi enum'unu tanımlar:
    - `InventoryDocumentType` (Inventory modülü): GoodsReceipt, TransferShipment, SaleComplete, vb.
    - `FinanceDocumentType` (Finance modülü): GoodsReceiptInvoice, SaleIncome, SaleRefund, vb.
    - `PromotionType` (Pricing modülü): PercentageDiscount, BuyXGetYFree, vb.

---

## UI/UX Standartları (Tüm Frontend İçin Geçerli)

### Genel Tasarım
- Sol kenar çubuğu: katlanabilir, ikon + etiket, modül grupları
- Üst çubuk: breadcrumb, global arama (Cmd+K), bildirim zili, kullanıcı menüsü
- Koyu/açık tema desteği
- Responsive ama masaüstü öncelikli (admin panel)
- Tutarlı renk kodlaması: yeşil=aktif/onay, kırmızı=hata/iptal, sarı=beklemede, mavi=bilgi
- Yükleme durumları: skeleton loader (spinner değil)
- Boş durum: açıklayıcı mesaj + aksiyon butonu
- Tüm silme işlemleri onay dialog'u gerektirir
- Toast bildirimleri: sağ üst, 3sn otomatik kapanma

### AG Grid Standartları (Tüm Tablolar)
- **Server-side row model** — büyük veri setleri için
- **Kolon filtreleri**: multi-select (set filter) varsayılan
- **Hızlı filtre**: tablo üstünde arama çubuğu
- **Sütun durumu**: kullanıcı tercihlerini localStorage'da sakla (sıralama, genişlik, görünürlük)
- **Sabitlenmiş sütunlar**: sol=ID/isim, sağ=aksiyonlar (düzenle, sil, görüntüle)
- **Durum sütunları**: renkli badge (örn: Onaylandı=yeşil, Beklemede=sarı)
- **Satır seçimi**: checkbox ile çoklu seçim (toplu işlemler için)
- **Dışa aktarma**: Excel, CSV butonları tablo üstünde
- **Sayfalama**: AG Grid server-side pagination
- **Boş tablo**: "Kayıt bulunamadı" merkezi mesaj
- **Yükleme**: AG Grid loading overlay

### Select2 / react-select Standartları (Tüm Dropdown'lar)
- **Aranabilir**: her zaman arama aktif
- **Temizlenebilir**: isClearable=true
- **Async loading**: büyük veri setlerinde (ürün, tedarikçi) async search
- **Bağımlı dropdown'lar**: üst seçim alt listeyi filtreler (kategori→alt kategori, depo→lokasyon)
- **Çoklu seçim**: uygun yerlerde (roller, yetkiler, mağaza atamaları)
- **Oluşturulabilir (creatable)**: barkod girişi gibi yerlerde yeni değer ekleme
- **Gruplanmış**: kategori bazlı ürün seçimlerinde optgroup

### Form Standartları
- React Hook Form + Zod schema validation
- Anlık doğrulama (onBlur + onChange)
- Hata mesajları alan altında kırmızı metin
- Zorunlu alanlar yıldız (*) ile işaretli
- Kaydet butonu: form temiz (pristine) iken disabled
- Karmaşık formlar için çok adımlı wizard (PO oluşturma, transfer emri)
- Taslak otomatik kaydetme (draft auto-save) — PO, transfer, sayım için
- Form üstünde bağlam bilgisi (hangi depo, hangi mağaza için)

### POS Arayüzü Standartları
- Tam ekran, sidebar yok
- Bölünmüş ekran: sol=%60 ürün arama/tarama, sağ=%40 sepet + toplam
- Barkod input her zaman odakta (focus trap)
- Büyük dokunmatik butonlar (min 48px)
- Sayısal tuş takımı overlay (miktar girişi)
- Klavye kısayolları: F1=yeni satış, F2=ödeme, F3=iade, F5=ürün ara, F8=kasa kapat, ESC=iptal
- Renk kodlu ödeme durumu
- Hızlı ürün butonları (sık satılanlar) grid görünümünde
- Fiş önizleme (satış tamamlama öncesi)
- Sesli geri bildirim: barkod okuma başarılı/başarısız

### Mobil Depo Arayüzü
- PWA — offline-first
- Kamera barkod tarama (QuaggaJS veya ZXing)
- Büyük dokunmatik alanlar
- Swipe gesture'lar (onay, red)
- Minimum tıklama ile iş tamamlama
- Durum renk kodlaması

---

## Çalışma Modu (Tüm Prompt'lar İçin Geçerli)

Her numaralı prompt'u aldığında şu dahili akışı uygula:

1. **Planlama**: kapsamı, bağımlılıkları, kabul kriterlerini yeniden ifade et
2. **Uygulama**: üretim kalitesinde kod oluştur
3. **İnceleme**: mimari, iş kuralları, modül sınırlarını kontrol et
4. **Test**: birim + entegrasyon + uç durum testleri oluştur
5. **Düzenleme**: tekrarları, tutarsızlıkları temizle
6. **Son kontrol**: nihai sonucu sun veya engelleri bildir

### Çıktı Gereksinimleri
- Temiz, modüler yapıda kod
- Entity, EF konfigürasyon, DTO, Service, Validator, Controller, Test — her biri ayrı dosya
- Clean Architecture katman kurallarına uygun
- İş kurallarını atlama
- Kapsamın ötesine geçme
- Her dosyanın başında namespace ve gerekli using'ler
- Tüm public API'ler XML doc comment ile

---

## Kritik Uyarılar

- Benden strateji sormayın — bu belgedeki kuralları uygulayın
- Bir sonraki numaralı prompt'umu bekleyin ve tam olarak o kapsamı uygulayın
- Önceki modüllerin çıktılarına bağımlılık varsa, o modülün entity/interface/DTO'larını referans alın
- Emin olmadığınız bir iş kuralı varsa en güvenli (restrictive) yorumu seçin
