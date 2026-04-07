# 110_REPORTING_MODULE

## Kapsam
Raporlama modülünü uygula. Salt okunur, optimize edilmiş sorgu katmanı. Stok değerleme, yaşlandırma, ABC analizi, konsiye, karlılık raporları dahil.

---

## Rapor Tipleri

### Satış Raporları
- **Mağaza bazlı günlük satış**: tarih, mağaza, toplam satış, toplam iade, net satış, işlem sayısı, ortalama sepet
- **Ürün bazlı satış**: tarih aralığı, ürün (varyant dahil), toplam miktar, toplam tutar, iade miktarı, net tutar
- **Kategori bazlı satış**: kategori ağacı kırılımında satış
- **Kasiyer performansı**: kasiyer, satış adedi, toplam tutar, ortalama sepet, iade oranı
- **Ödeme yöntemi dağılımı**: nakit, kredi kartı vb. tutar ve yüzde
- **Saatlik satış yoğunluğu**: saat bazlı satış grafiği (heat map)
- **Karlılık raporu**: ürün bazlı (satış tutarı - maliyet = brüt kar, kar marjı %)
- **Bundle satış raporu**: paket ürün satışları, bileşen bazlı maliyet detayı

### Stok Raporları
- **Stok durumu**: lokasyon, ürün (varyant dahil), miktar, rezerve, kullanılabilir, transit, maliyet, toplam değer
- **Stok değerleme raporu**: dönem sonu stok değeri (miktar × birim maliyet), lokasyon/kategori kırılımlı
  - Maliyet metodu bazlı: WeightedAverage / FIFO / LastCost
  - Karşılaştırma: dönem başı vs dönem sonu değer
- **Stok yaşlandırma raporu**: ürün, son hareket tarihi, gün sayısı, yaşlandırma bucket'ları (0-30, 31-60, 61-90, 91-180, 180+), tutar
- **Kritik stok**: min stok altı + reorder point altı (renk kodlu)
- **Stok hareket özeti**: tarih aralığı, ürün, giriş/çıkış toplamları, belge tipi kırılımlı
- **SKT raporu**: lot bazlı SKT, kalan gün, ürün, lokasyon, durum badge
- **Transit stok raporu**: sevk edilmiş ama teslim alınmamış, beklenen varış
- **Hareketsiz stok raporu**: X gündür hareket görmemiş ürünler (slow moving)
- **ABC analizi**: ürünleri satış hacmine göre A/B/C sınıflandırma
  - A: satış hacminin %80'ini oluşturan ürünler (%20 kalem)
  - B: %15 pay (%30 kalem)
  - C: %5 pay (%50 kalem)

### Konsiye Stok Raporları
- **Konsiye stok durumu**: tedarikçi, ürün, miktar, anlaşılan fiyat, süre
- **Konsiye satış raporu**: satılan konsiye ürünler, tedarikçi bazlı borç

### Satın Alma Raporları
- **PO durumu özeti**: bekleyen, onaylı, kısmi teslim, tamamlanmış
- **Tedarikçi performansı**: teslim süresi ortalaması, teslim doğruluğu (uyuşmazlık oranı)
- **Teklif karşılaştırma geçmişi**: RFQ bazlı değerlendirme özeti
- **Satın alma harcama analizi**: tedarikçi, kategori, dönem kırılımlı

### Transfer Raporları
- **Transfer durumu özeti**: bekleyen, sevk edilmiş, teslim alınmış
- **Uyuşmazlık raporu**: çözülmemiş, çözülmüş, kayıp oranı
- **Mağaza talep sıklığı**: mağaza bazlı talep sayısı ve hacmi
- **İrsaliye raporu**: tarih aralığı, irsaliye listesi, durum

### Kart Raporları
- **Kart bakiye özeti**: kategori bazlı toplam bakiye, aktif kart sayısı, toplam yüklenen/harcanan
- **Kart hareket raporu**: tarih aralığı, kategori, mağaza, işlem tipi kırılımlı
- **Süresi dolacak kartlar**: kalan gün, bakiye tutarı
- **Kategori bazlı kullanım**: hangi kategori ne kadar kullanılıyor, indirim maliyeti

### Fire Raporları
- **Fire özeti**: tarih aralığı, lokasyon, sebep kodu kırılımlı, tutar
- **SKT bazlı fire**: otomatik fire vs manuel fire karşılaştırma
- **Fire oranı**: fire tutarı / satış tutarı yüzdesi

### Sayım Raporları
- **Sayım sonuç özeti**: fark tutar, fark yüzdesi, lokasyon/kategori kırılımlı

---

## API Endpoint'leri
```
# ── Satış ──
GET /api/v1/reports/sales/daily-by-store       → ?dateFrom&dateTo&storeId
GET /api/v1/reports/sales/by-product           → ?dateFrom&dateTo&categoryId&storeId&includeVariants
GET /api/v1/reports/sales/by-category          → ?dateFrom&dateTo&storeId
GET /api/v1/reports/sales/by-cashier           → ?dateFrom&dateTo&storeId
GET /api/v1/reports/sales/by-payment-method    → ?dateFrom&dateTo&storeId
GET /api/v1/reports/sales/hourly               → ?date&storeId
GET /api/v1/reports/sales/profitability        → ?dateFrom&dateTo&storeId&categoryId → karlılık
GET /api/v1/reports/sales/bundles              → ?dateFrom&dateTo → bundle satış detayı

# ── Stok ──
GET /api/v1/reports/inventory/current          → ?locationId&categoryId (AG Grid)
GET /api/v1/reports/inventory/valuation        → ?snapshotDate&locationId&categoryId&costingMethod
GET /api/v1/reports/inventory/aging            → ?locationId&categoryId&buckets=30,60,90,180,365
GET /api/v1/reports/inventory/low-stock        → kritik stok (AG Grid)
GET /api/v1/reports/inventory/movements        → ?dateFrom&dateTo&productId&documentType
GET /api/v1/reports/inventory/expiring         → ?daysBefore=30 (AG Grid)
GET /api/v1/reports/inventory/transit          → ?destLocationId
GET /api/v1/reports/inventory/slow-moving      → ?inactiveDays=90
GET /api/v1/reports/inventory/abc-analysis     → ?dateFrom&dateTo&locationId

# ── Konsiye ──
GET /api/v1/reports/inventory/consignment      → ?supplierId
GET /api/v1/reports/inventory/consignment-sales → ?dateFrom&dateTo&supplierId

# ── Satın Alma ──
GET /api/v1/reports/procurement/summary        → ?dateFrom&dateTo
GET /api/v1/reports/procurement/supplier-performance → ?dateFrom&dateTo&supplierId
GET /api/v1/reports/procurement/spend-analysis → ?dateFrom&dateTo&categoryId
GET /api/v1/reports/procurement/rfq-history    → ?dateFrom&dateTo

# ── Transfer ──
GET /api/v1/reports/transfers/summary          → ?dateFrom&dateTo
GET /api/v1/reports/transfers/discrepancies    → ?status=Open
GET /api/v1/reports/transfers/store-demand     → ?dateFrom&dateTo
GET /api/v1/reports/transfers/waybills         → ?dateFrom&dateTo

# ── Kart ──
GET /api/v1/reports/cards/balance-summary     → ?cardCategoryId
GET /api/v1/reports/cards/transactions        → ?dateFrom&dateTo&cardCategoryId&storeId
GET /api/v1/reports/cards/expiring            → ?daysBefore=30
GET /api/v1/reports/cards/category-usage      → ?dateFrom&dateTo

# ── Fire ──
GET /api/v1/reports/waste/summary              → ?dateFrom&dateTo&locationId&reasonCode
GET /api/v1/reports/waste/expiry-vs-manual     → ?dateFrom&dateTo
GET /api/v1/reports/waste/ratio                → fire/satış oranı

# ── Sayım ──
GET /api/v1/reports/counting/summary           → ?dateFrom&dateTo&locationId

# ── Dashboard ──
GET /api/v1/reports/dashboard                  → KPI kartları (bugünkü satış, toplam stok değeri, bekleyen PO, açık alarm, fire oranı)

# ── Dışa aktarma ──
GET /api/v1/reports/{reportType}/export        → ?format=excel|csv&...filtreler
```

---

## Teknik Gereksinimler
- Tüm raporlar sayfalı ve AG Grid server-side uyumlu
- Ağır sorgular için materialized view veya read replica stratejisi
- Redis cache: sık kullanılan raporlar (günlük satış, stok durumu) — 5dk TTL
- Excel export: EPPlus veya ClosedXML ile (streaming — bellek taşması önleme)
- Stok değerleme: büyük veri seti için batch hesaplama
- ABC analizi: dönemsel hesaplama (arka plan iş ile)

---

## Kabul Kriterleri
- [ ] Tüm rapor endpoint'leri çalışıyor ve doğru veri dönüyor
- [ ] Stok değerleme raporu maliyet metodu bazlı doğru
- [ ] Yaşlandırma raporu bucket'ları doğru
- [ ] ABC analizi A/B/C sınıflandırma doğru
- [ ] Karlılık raporu: satış - maliyet = brüt kar doğru
- [ ] Konsiye stok raporu normal stoktan ayrı
- [ ] Sayfalama ve filtreleme AG Grid uyumlu
- [ ] Excel/CSV export çalışıyor
- [ ] Büyük veri setinde sorgu performansı <2sn
- [ ] Cache stratejisi uygulanmış
- [ ] Dashboard KPI'lar doğru
