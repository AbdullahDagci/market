# 100_PRICING_MODULE

## Kapsam
Fiyatlandırma modülünü uçtan uca uygula: merkezi fiyat listesi, varyant bazlı fiyat, mağaza bazlı geçersiz kılma, bundle fiyatlandırma, promosyon/kampanya sistemi, fiyat geçmişi.

---

## Entity'ler

### Fiyat Listesi
- **PriceList**: Name, Description, IsDefault, EffectiveFrom, EffectiveTo (nullable=süresiz), IsActive
- **PriceListItem**: PriceListId, ProductId, ProductVariantId (nullable — null ise ana ürün fiyatı), UnitId, Price, MinPrice (indirim alt sınırı), CostPrice

### Mağaza Geçersiz Kılma
- **StorePriceOverride**: StoreId, ProductId, ProductVariantId (nullable), UnitId, Price, EffectiveFrom, EffectiveTo (nullable), Reason, IsActive, ApprovedBy

### Fiyat Değişim Logu
- **PriceChangeLog**: ProductId, ProductVariantId (nullable), StoreId (nullable, null=merkezi), OldPrice, NewPrice, ChangedBy, ChangedAt, ChangeReason, ChangeSource (enum: Manual, Promotion, Import, ExpiryDiscount)

### Promosyon / Kampanya
- **Promotion**: Code (auto, PROMO-20260001), Name, Description, PromotionType (enum: PercentageDiscount, FixedAmountDiscount, BuyXGetYFree, BuyXGetYDiscount, BundleSpecialPrice, SecondItemDiscount), StartDate, EndDate, IsActive, Priority (düşük sayı = yüksek öncelik), MaxUsageCount (nullable — toplam kullanım limiti), CurrentUsageCount, ApplicableStoreIds (JSON array, boş = tüm mağazalar), MinCartTotal (nullable — minimum sepet tutarı), CreatedBy, ApprovedBy, ApprovedAt, Status (Draft, Active, Paused, Expired, Cancelled)
- **PromotionRule**: PromotionId, RuleType (enum: Product, Category, Brand, Tag, AllProducts), ReferenceId (ProductId / CategoryId / BrandId / TagId), ProductVariantId (nullable), MinQuantity (örn: 3 al 2 öde'de MinQuantity=3), DiscountValue (yüzde veya tutar), FreeQuantity (örn: 3 al 1 bedava'da FreeQuantity=1), MaxDiscountAmount (nullable — indirim üst sınırı)
- **PromotionUsage**: PromotionId, SaleId, DiscountApplied, UsedAt

### Bundle Fiyatlandırma
- Bundle ürünler (ProductType=Bundle) normal `PriceListItem` üzerinden fiyatlandırılır
- Bundle fiyatı bileşen toplamından farklı olabilir (özel paket fiyatı)
- Pricing'de bundle için ek entity gerekmez — PriceListItem.ProductId bundle ürünü referans eder

---

## Fiyat Çözümleme Mantığı (Öncelik Sırası)

```
1. Aktif Promosyon varsa → promosyon indirimi uygula (Priority sırasıyla)
2. Aktif StorePriceOverride varsa → mağaza fiyatı
3. Yoksa → varsayılan PriceList'teki fiyat (varyant varsa önce varyant fiyatı ara)
4. Hiçbiri yoksa → hata (ürün fiyatsız satılamaz)
```

### Varyant Fiyat Çözümleme
```
1. PriceListItem'da ProductVariantId eşleşen kayıt varsa → varyant fiyatı
2. Yoksa → ProductId ile eşleşen kayıt (ana ürün fiyatı tüm varyantlara uygulanır)
3. StorePriceOverride da aynı mantık: önce varyant, yoksa ana ürün
```

### Aktiflik Kontrolü
- IsActive = true
- EffectiveFrom <= bugün
- EffectiveTo IS NULL VEYA EffectiveTo >= bugün

### Promosyon Uygulama Kuralları
- Promosyonlar öncelik sırasına göre uygulanır (Priority alanı)
- Aynı ürüne birden fazla promosyon uygulanmaz (en yüksek öncelikli kazanır)
- MinPrice kontrolü: promosyon indirimi sonrası fiyat MinPrice'ın altına düşemez
- Promosyon sepet bazlı kontrol: MinCartTotal, MaxUsageCount
- Kasiyer uyarısı: promosyon otomatik uygulanır, POS'ta "🏷️ Kampanya" badge gösterilir

---

## İş Kuralları
- Her ürünün varsayılan fiyat listesinde fiyatı olmalı
- Mağaza geçersiz kılması merkezi fiyatın önüne geçer
- Fiyat değişikliği loga yazılır (eski/yeni, sebep, kaynak)
- Geçerlilik tarihi çakışması engellenir (aynı ürün+varyant+mağaza için overlap)
- MinPrice altına indirim yapılamaz (POS + promosyon kontrolü)
- Fiyat 0 veya negatif olamaz
- Toplu fiyat güncelleme desteklenir (Excel import)
- SKT AutoDiscount tetiklemesi: Inventory modülünden domain event gelir → ilgili ürüne otomatik promosyon/override oluşturulur

### Promosyon İş Kuralları
- Promosyon onay gerektirir (Permission: Pricing.ApprovePromotion)
- Süresi dolan promosyonlar otomatik Expired (arka plan iş)
- Kullanım limiti aşılınca otomatik deaktif
- Promosyon çakışması: aynı ürüne birden fazla promosyon varsa Priority ile çözülür
- Kasiyer manuel indirim yetkisi: Permission `Sales.ApplyManualDiscount` — MinPrice kontrolü geçerli

---

## API Endpoint'leri
```
# ── Fiyat Listeleri ──
GET    /api/v1/price-lists              → liste
GET    /api/v1/price-lists/{id}         → detay (item'lar dahil)
POST   /api/v1/price-lists              → 201
PUT    /api/v1/price-lists/{id}         → 200
GET    /api/v1/price-lists/{id}/items   → sayfalı, AG Grid (varyant dahil)
POST   /api/v1/price-lists/{id}/items          → tekli → 201
POST   /api/v1/price-lists/{id}/items/bulk     → toplu → 200

# ── Mağaza Geçersiz Kılma ──
GET    /api/v1/store-price-overrides    → sayfalı (storeId, productId, variantId filtre)
POST   /api/v1/store-price-overrides    → 201
PUT    /api/v1/store-price-overrides/{id} → 200
DELETE /api/v1/store-price-overrides/{id} → 204

# ── Promosyon / Kampanya ──
GET    /api/v1/promotions               → sayfalı, AG Grid (status, type filtre)
GET    /api/v1/promotions/{id}          → detay (rules, usage dahil)
POST   /api/v1/promotions               → 201 (Draft)
PUT    /api/v1/promotions/{id}          → 200
PUT    /api/v1/promotions/{id}/activate → Active
PUT    /api/v1/promotions/{id}/pause    → Paused
PUT    /api/v1/promotions/{id}/cancel   → Cancelled
GET    /api/v1/promotions/active        → ?storeId → aktif promosyonlar (POS için)

# ── Fiyat Sorguları ──
GET    /api/v1/pricing/active-price     → ?productId&variantId&storeId → çözümlenmiş fiyat + aktif promosyon
GET    /api/v1/pricing/active-prices    → ?productIds[]=...&storeId → toplu
GET    /api/v1/pricing/check-promotion  → ?productId&variantId&storeId&quantity → uygulanacak promosyon
GET    /api/v1/pricing/history          → ?productId&variantId&storeId → fiyat geçmişi

# ── Fiyat Değişim Logu ──
GET    /api/v1/price-change-logs        → sayfalı, AG Grid

# ── Lookup ──
GET    /api/v1/promotions/lookup        → Select2: { id, code, name, type }
```

---

## Kupon / Voucher Sistemi

### Entity'ler
- **Coupon**: Code (benzersiz, auto veya manuel — örn: BAHAR2026, HOSGELDIN50), Name, Description, CouponType (enum: PercentageDiscount, FixedAmountDiscount, FreeProduct), DiscountValue, MaxDiscountAmount (nullable — yüzde kuponlarda üst sınır), MinCartTotal (nullable), ApplicableProductIds (JSON array, boş=tüm ürünler), ApplicableCategoryIds (JSON array), ApplicableStoreIds (JSON array, boş=tüm mağazalar), UsageType (enum: SingleUse, MultiUse, PerCustomer), MaxUsageCount (nullable — toplam kullanım limiti), MaxUsagePerCustomer (nullable), CurrentUsageCount, StartDate, EndDate, IsActive, CreatedBy
- **CouponUsage**: CouponId, SaleId, CustomerId (nullable), StoreId, DiscountApplied, UsedAt

### Kupon Türleri
| Tür | Açıklama | Örnek |
|-----|----------|-------|
| PercentageDiscount | Sepetten %X indirim | %15 indirim kuponu |
| FixedAmountDiscount | Sepetten X TL indirim | 50 TL indirim kuponu |
| FreeProduct | Belirli ürün bedava | Hediye ürün kuponu |

### İş Kuralları
- Kupon kodu benzersiz (case-insensitive)
- SingleUse: kupon bir kez kullanılınca otomatik deaktif
- MultiUse: belirtilen toplam kullanım limitine kadar
- PerCustomer: her müşteri belirtilen sayıda kullanabilir (müşteri bağlı satışlarda)
- MinCartTotal kontrolü: sepet toplamı minimum tutarın altındaysa kupon uygulanamaz
- Kupon + promosyon birleşme kuralı: SystemSetting `Pricing.CouponStackWithPromotion` (varsayılan: false — birleşmez, en avantajlısı uygulanır)
- MinPrice kontrolü kupon indirimi sonrası da geçerli
- Kupon kodu POS'ta manuel girilir (barkod/QR okutma veya klavye)
- Süresi dolmuş kuponlar arka plan iş ile otomatik deaktif
- Kupon kullanım raporu: hangi kupon ne kadar kullanıldı, toplam indirim tutarı

### API Endpoint'leri
```
# ── Kupon Yönetimi (Admin) ──
GET    /api/v1/coupons                    → sayfalı, AG Grid (status, type filtre)
GET    /api/v1/coupons/{id}               → detay (usage istatistikleri dahil)
POST   /api/v1/coupons                    → 201
PUT    /api/v1/coupons/{id}               → 200
PUT    /api/v1/coupons/{id}/deactivate    → deaktif et
DELETE /api/v1/coupons/{id}               → 204

# ── POS Kupon Doğrulama ──
POST   /api/v1/pos/validate-coupon        → { couponCode, storeId, cartTotal, productIds, customerId } → { valid, discount, reason }
POST   /api/v1/pos/apply-coupon           → { couponCode, saleId } → kupon uygulama → 200
```

### Admin Panel
- **Kupon listesi**: AG Grid (kod, isim, tür badge, indirim, kullanım sayısı/limit, tarih aralığı, durum badge)
- **Kupon oluşturma**: tür seçimi, indirim değeri, geçerlilik tarihi, kullanım limiti, uygulanacak ürün/kategori/mağaza seçimi
- **Kupon raporu**: kullanım istatistikleri, dönemsel grafik

### POS Akışı
```
1. Sepet hazır, ödeme öncesi
2. Kasiyer "Kupon Uygula" butonuna basar
3. Kupon kodu girilir (barkod/QR okutma veya manuel)
4. Sistem doğrular: geçerlilik, kullanım limiti, sepet tutarı, ürün uygunluğu
5. Geçerli → indirim tutarı hesaplanır ve sepete uygulanır
6. Geçersiz → neden gösterilir (süresi dolmuş, limit aşılmış, minimum tutar yetersiz, vb.)
7. Satış tamamlandığında CouponUsage kaydı oluşur
```

---

## Zamanlı Promosyon (Happy Hour)

### Değişiklikler
- **Promotion** entity'sine eklenen alanlar:
  - `TimeRestrictionEnabled` (bool, default: false)
  - `StartTime` (TimeOnly, nullable — günün başlangıç saati, örn: 14:00)
  - `EndTime` (TimeOnly, nullable — günün bitiş saati, örn: 16:00)
  - `ApplicableDaysOfWeek` (JSON int array, nullable — 0=Pazar..6=Cumartesi, boş=her gün)

### İş Kuralları
- TimeRestrictionEnabled=true ise promosyon sadece belirtilen saat aralığında ve günlerde geçerli
- POS fiyat çözümlemesinde anlık saat kontrolü yapılır
- Örnekler:
  - "Her gün 14:00-16:00 arası tüm içeceklerde %20 indirim"
  - "Hafta içi 08:00-10:00 kahvaltılık ürünlerde %15 indirim"
  - "Cuma 17:00-21:00 dondurulmuş gıdalarda %25 indirim"
- POS'ta zamanlı promosyon aktifken özel banner gösterimi

---

## Hedefli Promosyon (Targeted Promotion)

### Değişiklikler
- **Promotion** entity'sine eklenen alanlar:
  - `TargetAudience` (enum: All, CardHolders, SpecificCardCategory, LoyaltyTier, NewCustomers)
  - `TargetCardCategoryId` (nullable — belirli kart kategorisi)
  - `TargetMinPurchaseHistory` (nullable — min toplam alışveriş tutarı)
  - `TargetMinLoyaltyPoints` (nullable — min sadakat puanı)

### İş Kuralları
- TargetAudience=All → herkes (mevcut davranış)
- TargetAudience=CardHolders → sadece market kartı olan müşteriler
- TargetAudience=SpecificCardCategory → belirli kart kategorisi (örn: VIP)
- TargetAudience=NewCustomers → son 30 gün içinde ilk alışverişini yapanlar
- POS'ta müşteri/kart bağlanmadan hedefli promosyon uygulanmaz
- Hedefli promosyonlar genel promosyonlardan sonra kontrol edilir

---

## Fiyat Etiketi Basım Yönetimi

### Entity'ler
- **PriceLabelBatch**: BatchNumber (auto), CreatedBy, CreatedAt, Status (enum: Pending, Printed, PartiallyPrinted), TotalLabels, PrintedLabels
- **PriceLabelItem**: PriceLabelBatchId, ProductId, ProductVariantId (nullable), StoreId, OldPrice (nullable), NewPrice, LabelSize (enum: Small, Standard, Large, Shelf), IsPrinted, PrintedAt

### İş Kuralları
- Fiyat değişikliği yapıldığında otomatik etiket basım batch'i oluşturulur
- Batch mağaza bazlı gruplandırılır (her mağazanın kendi baskı listesi)
- Etiket boyutu ürün tipine göre varsayılan atanır (raf etiketi/ürün etiketi)
- Yazdırılan etiketler işaretlenir (takip)
- İndirim/promosyon başladığında "İNDİRİMLİ" etiket batch'i otomatik oluşur
- Promosyon bittiğinde "normal fiyat" etiket batch'i otomatik oluşur

### API Endpoint'leri
```
GET    /api/v1/price-labels/batches          → sayfalı (storeId, status filtre)
GET    /api/v1/price-labels/batches/{id}     → detay (item'lar dahil)
PUT    /api/v1/price-labels/items/{id}/mark-printed → yazdırıldı olarak işaretle
POST   /api/v1/price-labels/generate         → { storeId, productIds } → manuel batch oluştur → 201
GET    /api/v1/price-labels/batches/{id}/print-data → baskı verisi (PDF/termal)
```

---

## Bağımlılıklar
- **Catalog** → ürün, varyant, kategori, marka, tag bilgisi
- **Store** → mağaza bilgisi
- **Customer** → kart kategori bilgisi (hedefli promosyon), müşteri geçmişi
- **Inventory** → SKT AutoDiscount domain event'i dinler
- Bu modül **Sales/POS** tarafından kullanılır (aktif fiyat + promosyon + kupon sorgusu)

---

## Kabul Kriterleri
- [ ] Fiyat çözümleme: varyant override > override > varyant merkezi > merkezi
- [ ] Varyant bazlı fiyat tanımlanabiliyor ve çözümleniyor
- [ ] Bundle fiyat PriceListItem üzerinden tanımlanıyor
- [ ] Geçerlilik tarihi çakışması engelleniyor
- [ ] Fiyat değişikliği loga yazılıyor (ChangeSource dahil)
- [ ] Toplu fiyat güncelleme çalışıyor
- [ ] MinPrice kontrolü (promosyon dahil)

### Promosyon
- [ ] Promosyon CRUD + onay akışı çalışıyor
- [ ] PercentageDiscount doğru uygulanıyor
- [ ] FixedAmountDiscount doğru uygulanıyor
- [ ] BuyXGetYFree doğru uygulanıyor (3 al 1 bedava)
- [ ] Promosyon öncelik sırası doğru (Priority)
- [ ] MinPrice altına düşmüyor
- [ ] Kullanım limiti çalışıyor
- [ ] Süresi dolan promosyon otomatik Expired
- [ ] SKT AutoDiscount tetiklemesi çalışıyor
- [ ] Manuel indirim yetkisi (Permission kontrolü)

### Kupon Sistemi
- [ ] Kupon CRUD çalışıyor
- [ ] Kupon kodu benzersizliği
- [ ] SingleUse kupon bir kez kullanılınca deaktif
- [ ] MultiUse kullanım limiti kontrolü
- [ ] PerCustomer müşteri bazlı limit kontrolü
- [ ] MinCartTotal kontrolü
- [ ] POS'ta kupon doğrulama + uygulama çalışıyor
- [ ] Kupon + promosyon birleşme kuralı doğru

### Zamanlı Promosyon
- [ ] Saat aralığı tanımlanabiliyor
- [ ] Gün kısıtlaması tanımlanabiliyor
- [ ] POS'ta anlık saat kontrolü doğru çalışıyor

### Hedefli Promosyon
- [ ] Kart kategorisi bazlı hedefleme çalışıyor
- [ ] Müşteri bağlanmadan hedefli promosyon uygulanmıyor

### Fiyat Etiketi
- [ ] Fiyat değişikliğinde otomatik batch oluşuyor
- [ ] Mağaza bazlı baskı listesi
- [ ] Yazdırılan etiketler işaretlenebiliyor
- [ ] Promosyon başlangıç/bitiş etiket otomasyonu

### Genel
- [ ] AG Grid + Select2 uyumlu
- [ ] Testler geçiyor
