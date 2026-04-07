# 090_SALES_POS_MODULE

## Kapsam
Satış / POS backend modülünü uçtan uca uygula: tartılı ürün, varyant, paket (BOM) ürün, SKT kontrolü destekli.

## Entity'ler
- **CashSession**: StoreId, RegisterId, OpenedBy, OpenedAt, ClosedBy, ClosedAt, OpeningBalance, ClosingBalance, ExpectedBalance, Difference, Status (Open, Closed, Suspended), Notes
- **Sale**: SaleNumber (auto, SL-20260324-0001), StoreId, RegisterId, CashSessionId, CustomerId (nullable), SaleDate, Status (Draft, Completed, PartiallyReturned, FullyReturned, Cancelled), SubTotal, TaxTotal, DiscountTotal, GrandTotal, CostTotal (toplam maliyet — kar hesabı için), SoldBy
- **SaleItem**: SaleId, ProductId, ProductVariantId (nullable), ProductName (snapshot), VariantName (snapshot, nullable), Barcode (snapshot), ProductType (snapshot: Standard/Weighted/Variant/Bundle), UnitId, Quantity (decimal — tartılı ürünlerde ondalıklı: 1.250 kg), UnitPrice, UnitCost (snapshot — satış anındaki maliyet), DiscountAmount, TaxRate, TaxAmount, LineTotal, LineCost, LotId (nullable — lot takipli ürünlerde)
- **SaleItemBundleDetail**: SaleItemId, ComponentProductId, ComponentVariantId (nullable), ComponentQuantity, ComponentUnitCost (her bileşenin maliyeti ayrı kayıt — raporlama için)
- **Payment**: SaleId, PaymentMethod (enum: Cash, CreditCard, DebitCard, MealCard, MarketCard, LoyaltyPoints, Mixed), Amount, Reference (kart slip no vb.), CardId (nullable — MarketCard ile ödeme referansı)
- **PaymentTransaction**: PaymentId, TransactionType (Payment, Refund), Amount, Status (Success, Failed), ProcessedAt

### ÖKC / Mali Belge
- **FiscalReceipt**: SaleId (nullable), SaleReturnId (nullable), FiscalDeviceId, ReceiptType (enum: Sale, Return, Void), FiscalReceiptNumber (ÖKC fiş numarası), ZReportNumber (ait olduğu Z-rapor numarası), FiscalDate, TotalAmount, TaxBreakdown (JSON — KDV kırılımı: [{rate: 20, amount: 9.19}, ...]), RawResponse (JSON — ÖKC cihaz yanıtı), Status (enum: Success, Failed, Pending), ErrorMessage (nullable), CreatedAt
- **FiscalZReport**: FiscalDeviceId, ZReportNumber, ReportDate, DailySalesTotal, DailyReturnTotal, DailySalesCount, DailyReturnCount, TaxBreakdown (JSON), RawResponse (JSON), CreatedAt
- **SaleReturn**: ReturnNumber (auto), OriginalSaleId, StoreId, RegisterId, CashSessionId, ReturnDate, ReturnReason, SubTotal, DiscountTotal, TaxTotal, GrandTotal, ReturnedBy, Status (Draft, Completed)
- **SaleReturnItem**: SaleReturnId, OriginalSaleItemId, ProductId, ProductVariantId (nullable), Quantity, UnitPrice, LineTotal, LotId (nullable)

## İş Kuralları

### Kasa Oturumu
- Satış yapabilmek için kasa oturumu açık olmalı
- Bir kasada aynı anda sadece 1 açık oturum olabilir
- Oturum kapanışında beklenen bakiye hesaplanır (açılış + nakit satışlar - nakit iadeler)
- Oturum kapanışında fark varsa kayıt tutulur

### Satış
- Satış başladığında Draft, ödeme tamamlanınca Completed
- Completed satış stok hareketi oluşturur (DocumentType: SaleComplete, çıkış)
- Pasif veya stoksuz ürün satılamaz (available quantity kontrolü)
- Çoklu ödeme yöntemi desteklenir (toplam = grand total)
- Ödeme toplamı satış toplamından az olamaz
- Ürün fiyatı Pricing modülünden alınır (aktif fiyat)
- SaleItem'da ürün adı, barkod, tip, maliyet snapshot olarak saklanır
- CostTotal: tüm kalemlerin maliyet toplamı (kar marjı analizi için)

### Tartılı Ürün Satışı
- POS'ta tartılı barkod (prefix 2x) okutulduğunda:
  - Barkoddan ürün kodu ve ağırlık parse edilir
  - Quantity = parse edilen ağırlık (decimal, örn: 1.250 kg)
  - UnitPrice = Pricing'den ₺/kg fiyatı
  - LineTotal = Quantity × UnitPrice
- Manuel ağırlık girişi de desteklenir (terazi barkod yazdırmıyorsa)

### Varyantlı Ürün Satışı
- Varyantlı ürün (ProductType=Variant) barkod okutulduğunda varyant otomatik eşleşir
- Varyantın barkodu yoksa: ürün seçimi → varyant seçimi (Select2 modal)
- Stok varyant bazlı kontrol edilir (ProductVariantId ile)

### Paket Ürün (Bundle) Satışı
- Bundle barkod okutulduğunda tek kalem olarak sepete eklenir
- Satış tamamlanınca stok **bileşenlerden** ayrı ayrı düşer:
  - IInventoryService.DeductBundleStockAsync çağrılır
  - Her bileşen için ayrı InventoryMovementLine oluşur
- Bileşenlerden herhangi birinin stoğu yoksa satış engeli
- SaleItemBundleDetail: bileşen bazlı maliyet kaydı (raporlama için)
- Fişte: bundle ürün adı görünür (bileşen detayı opsiyonel)

### SKT Kontrolü (Satışta)
- Lot takipli ürün satışta:
  - ProductStockPolicy.ExpiryAction kontrol edilir
  - **Block**: Expired lot satılamaz → hata mesajı
  - **Warn**: Expired lot satılabilir ama kasiyer uyarılır (POS'ta sarı uyarı)
- FIFO prensibi: en eski lot (en yakın SKT) önce satılır
- SaleItem.LotId: hangi lot'tan satıldığı kaydedilir

### Satış İadesi
- İade sadece Completed satışa yapılabilir
- İade miktarı orijinal satış miktarını aşamaz
- İade stok hareketi oluşturur (DocumentType: SaleReturn, giriş)
- İade ödeme işlemi (refund) oluşturur
- Aynı satışa birden fazla kısmi iade yapılabilir (toplam kontrollü)

### İptal vs İade
- **İptal**: Draft satış iptal edilir (stok hareketi yok, ödeme yok, ÖKC fişi yok)
- **İade**: Completed satışın ürünleri iade edilir (ters stok + refund + ÖKC iade fişi)
- Kısmi iade → Sale.Status = PartiallyReturned
- Tüm kalemler tam iade → Sale.Status = FullyReturned
- PartiallyReturned satışa tekrar kısmi iade yapılabilir (toplam orijinali aşamaz)

### ÖKC Entegrasyonu (Toshiba YN ÖKC)
- **Satış tamamlandığında** → ÖKC cihazına fiş komutu gönderilir → mali fiş yazdırılır
  - Akış: POS → Backend → ÖKC Middleware → Toshiba cihaz → mali fiş çıktısı
  - FiscalReceipt kaydı oluşur (ReceiptType: Sale)
  - ÖKC fiş numarası Sale kaydına bağlanır
- **Satış iadesi tamamlandığında** → ÖKC iade fişi komutu
  - FiscalReceipt kaydı oluşur (ReceiptType: Return)
- **ÖKC hatası durumunda**:
  - ÖKC'ye ulaşılamıyorsa → satış tamamlanamaz (mali fiş zorunlu)
  - ÖKC hata dönerse → hata mesajı kasiyere gösterilir, yeniden deneme imkanı
  - FiscalReceipt.Status = Failed + ErrorMessage kaydedilir
- **KDV kırılımı**: her satış kalemi KDV oranına göre gruplandırılır
  - KDV %1, %10, %20 ayrı ayrı fiş üzerinde görünür
  - TaxBreakdown JSON: [{rate: 1, base: 100, tax: 1}, {rate: 20, base: 500, tax: 100}]
- **Z-Raporu (Gün Sonu)**:
  - Kasa oturumu kapatılırken → ÖKC Z-raporu komutu gönderilir
  - Toshiba cihaz Z-raporu yazdırır
  - FiscalZReport kaydı oluşur
  - FiscalDevice.LastZReportNumber ve LastZReportDate güncellenir
  - Z-raporu zorunlu: oturum kapatılmadan Z-raporu alınmalı
- **X-Raporu (Ara Rapor)**:
  - Gün içinde istenildiğinde çekilebilir (mali Z-rapor olmadan)
  - Kasiyere veya yöneticiye özet sunar

### ÖKC Middleware (IFiscalService)
```
IFiscalService.SendSaleReceiptAsync(saleId, fiscalDeviceId) → FiscalReceipt
IFiscalService.SendReturnReceiptAsync(saleReturnId, fiscalDeviceId) → FiscalReceipt
IFiscalService.SendZReportAsync(fiscalDeviceId) → FiscalZReport
IFiscalService.SendXReportAsync(fiscalDeviceId) → X-rapor verisi
IFiscalService.GetDeviceStatusAsync(fiscalDeviceId) → cihaz durumu (bağlı, kağıt, hata)
```
- Toshiba protokolü: TCP/IP üzerinden komut gönderimi
- Retry: 3 deneme, aralarında 2sn bekleme
- Timeout: 10sn (cihaz yanıt vermezse)
- Loglama: tüm ÖKC iletişimi IntegrationLog'a kaydedilir

## API Endpoint'leri
```
# Kasa Oturumu
POST   /api/v1/cash-sessions                → ICashSessionService.OpenAsync() → 201
PUT    /api/v1/cash-sessions/{id}/close      → ICashSessionService.CloseAsync() → 200
GET    /api/v1/cash-sessions/active          → ?storeId&registerId → aktif oturum
GET    /api/v1/cash-sessions/{id}            → detay (satış özeti dahil)

# Satış
POST   /api/v1/sales                         → ISaleService.CreateAsync() → 201 (Draft)
POST   /api/v1/sales/{id}/items              → ISaleService.AddItemAsync() → 200
PUT    /api/v1/sales/{id}/items/{itemId}     → ISaleService.UpdateItemAsync() → 200
DELETE /api/v1/sales/{id}/items/{itemId}     → ISaleService.RemoveItemAsync() → 200
POST   /api/v1/sales/{id}/complete           → ISaleService.CompleteAsync() → 200 (ödeme dahil)
PUT    /api/v1/sales/{id}/cancel             → ISaleService.CancelAsync() → 200 (sadece Draft)
GET    /api/v1/sales/{id}                    → detay (items, payments dahil)
GET    /api/v1/sales/{id}/receipt            → fiş verisi (yazdırma için)

# Satış İadesi
POST   /api/v1/sale-returns                  → ISaleReturnService.CreateAsync() → 201
POST   /api/v1/sale-returns/{id}/complete    → ISaleReturnService.CompleteAsync() → 200
GET    /api/v1/sale-returns/{id}             → detay

# POS Hızlı Erişim
GET    /api/v1/pos/product-lookup            → ?barcode=xxx VEYA ?query=xxx → hızlı ürün arama
    # Tartılı barkod otomatik parse: { product, parsedWeight, unitPrice, lineTotal }
    # Varyant barkodu: varyant bilgisi dahil döner
    # Bundle: bileşen listesi + stok durumu dahil döner
GET    /api/v1/pos/active-price/{productId}  → ?storeId&variantId → güncel fiyat + promosyon
    # Pricing modülünün /api/v1/pricing/active-price endpoint'ine delege eder (proxy)
GET    /api/v1/pos/check-stock               → ?productId&variantId&storeId&quantity → stok yeterli mi
GET    /api/v1/pos/bundle-availability/{productId} → ?storeId&quantity → bileşen bazlı stok durumu
```

## Bağımlılıklar
- **Identity** → kasiyer kimliği, yetki
- **Store** → mağaza, kasa bilgisi
- **Catalog** → ürün bilgisi, varyant, bundle bileşenleri
- **Pricing** → aktif fiyat + promosyon sorgulama
- **Inventory** → stok kontrolü + stok hareketi oluşturma + bundle stok düşümü
- **Finance** → `IFinanceService`: satış → CashTransaction, iade → refund CashTransaction, müşteri cari → borç
- **Customer** → müşteri bilgisi (nullable), kart ile ödeme, kart bakiye düşümü (CardTransaction)
- **Store** → FiscalDevice bilgisi (kasaya bağlı ÖKC)
- **Integration** → ÖKC iletişim logları IntegrationLog'a

## Kabul Kriterleri

### Temel
- [ ] Kasa oturumu açma/kapama çalışıyor
- [ ] Açık oturum olmadan satış yapılamıyor
- [ ] Satış tamamlama → stok hareketi oluşuyor (çıkış)
- [ ] Çoklu ödeme yöntemi çalışıyor
- [ ] Ödeme toplamı < satış toplamı → hata
- [ ] Draft satış iptal edilebiliyor (stok hareketi yok)
- [ ] Fiş verisi endpoint çalışıyor
- [ ] CostTotal doğru hesaplanıyor (maliyet snapshot)

### Tartılı Ürün
- [ ] Tartılı barkod (2x prefix) parse ediliyor
- [ ] Ağırlık otomatik Quantity'ye aktarılıyor (decimal)
- [ ] ₺/kg fiyat × ağırlık = doğru LineTotal

### Varyant
- [ ] Varyant barkodu → varyant otomatik eşleşiyor
- [ ] Stok varyant bazlı kontrol ediliyor
- [ ] SaleItem'da ProductVariantId doğru kaydediliyor

### Paket (Bundle)
- [ ] Bundle satışta bileşenlerden stok düşüyor
- [ ] Bileşen stoğu yoksa satış engeli
- [ ] SaleItemBundleDetail bileşen maliyeti kaydediyor

### SKT Kontrolü
- [ ] Expired lot + Block → satış engeli
- [ ] Expired lot + Warn → kasiyer uyarısı, satış izinli
- [ ] FIFO: en eski lot önce satılıyor
- [ ] SaleItem.LotId doğru kaydediliyor

### İade
- [ ] Satış iadesi → ters stok hareketi oluşuyor (giriş)
- [ ] İade miktarı orijinal miktarı aşamıyor
- [ ] Bundle iade → bileşenler geri giriyor
- [ ] Varyant iade → varyant stoğuna giriş

### ÖKC (Toshiba)
- [ ] Satış tamamlama → ÖKC mali fiş komutu gönderiliyor
- [ ] FiscalReceipt kaydı oluşuyor (fiş no, KDV kırılımı)
- [ ] ÖKC hatası → satış tamamlanamıyor, hata mesajı kasiyere
- [ ] İade → ÖKC iade fişi gönderiliyor
- [ ] Z-raporu → ÖKC Z-rapor komutu, FiscalZReport kaydı
- [ ] X-raporu çekilebiliyor
- [ ] KDV kırılımı doğru (kalem bazlı gruplama)
- [ ] ÖKC iletişimi IntegrationLog'a kayıt ediliyor
- [ ] Bağlı ÖKC olmayan kasadan satış yapılamıyor

### Eşzamanlılık
- [ ] Aynı ürüne paralel satış → stok tutarlı
- [ ] Testler geçiyor
