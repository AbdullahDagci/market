# 020_CATALOG_MODULE

## Kapsam
Katalog modülünü uçtan uca uygula: ürün, varyant, kategori, marka, birim, barkod, ürün seti (BOM), tartılı ürün, stok takip politikası.

## Entity'ler

### Temel Tanımlar
- **Category**: Name, ParentCategoryId (self-referencing, max 3 seviye), SortOrder, IsActive
- **Brand**: Name, IsActive
- **ProductUnit**: Name, Symbol (adet, kg, lt, paket, koli, gr), IsDecimal (bool — kg, lt gibi ondalıklı birimler)
- **ProductTaxProfile**: Name, TaxRate (%)

### Ürün
- **Product**: Code (auto, PRD-000001), Name, Description, CategoryId, BrandId, PrimaryUnitId, TaxProfileId, ProductType (enum: Standard, Weighted, Variant, Bundle), IsActive, ImageUrl, SortOrder

### Stok Takip Politikası (Ürün Bazlı)
- **ProductStockPolicy**: ProductId (1:1), CostingMethod (enum: WeightedAverage, FIFO, LastCost), LotTrackingRequired (bool), ExpiryTrackingRequired (bool), NegativeStockAllowed (bool — varsayılan: false), MinStockLevel, MaxStockLevel, ReorderPoint, ReorderQuantity (önerilen sipariş miktarı), ShelfLifeDays (raf ömrü), ShelfLifeWarningDays (uyarı eşiği), ExpiryAction (enum: Block, Warn, AutoDiscount, AutoWaste), LeadTimeDays (ortalama tedarik süresi)

### Barkod
- **ProductBarcode**: ProductId, Barcode (benzersiz), UnitId, BarcodeType (enum: EAN13, EAN8, UPC, Internal, WeightedPrefix), IsDefault
  - WeightedPrefix: tartılı ürün barkodları (prefix 2x → barkod içinde ağırlık/fiyat kodlu)

### Birim Dönüşümü
- **ProductUnitConversion**: ProductId, FromUnitId, ToUnitId, ConversionFactor (1 koli = 12 adet → factor=12)

### Ürün Tedarikçi İlişkisi
- **ProductSupplier**: ProductId, SupplierId, SupplierProductCode, LeadTimeDays, MinOrderQuantity, LastPurchasePrice, IsPreferred

### Ürün Varyantları
- **ProductVariantAttribute**: Name (renk, beden, gramaj, hacim), SortOrder, IsActive
- **ProductVariantAttributeValue**: AttributeId, Value (kırmızı, mavi, S, M, L, 500g, 1kg)
- **ProductVariant**: ParentProductId, SKU (benzersiz), Name (otomatik: "Ürün Adı - Kırmızı - L"), IsActive
- **ProductVariantValue**: ProductVariantId, AttributeId, AttributeValueId
- **ProductVariantBarcode**: ProductVariantId, Barcode (benzersiz), UnitId, IsDefault
  - Varyantın kendi barkodu, kendi fiyatı, kendi stoğu olabilir
  - Varyant yoksa ana ürün barkodu ve stoğu kullanılır

### Ürün Seti / Paket (BOM — Bill of Materials)
- **ProductBundle**: BundleProductId (ProductType=Bundle olan ürün), IsActive
- **ProductBundleLine**: ProductBundleId, ComponentProductId, ComponentVariantId (nullable), UnitId, Quantity
  - Örnek: "Kahvaltı Paketi" = 1x Peynir + 1x Zeytin + 2x Ekmek + 1x Çay
  - Satışta tek barkod okutulur, stok her bileşenden ayrı düşer

### Depolama Kuralları
- **ProductStorageRule**: ProductId, StorageType (enum: Normal, Cold, Frozen), MinTemp, MaxTemp
  - Not: Raf ömrü ve SKT kuralları ProductStockPolicy'de tanımlıdır (ShelfLifeDays, ExpiryAction)

### Ürün Etiketleri
- **ProductTag**: Name, Color (hex), IsActive
- **ProductTagMapping**: ProductId, TagId
  - Esnek filtreleme: "Organik", "İthal", "Kampanya", "Sezonluk", "Yeni"

### Ürün Görselleri
- **ProductImage**: ProductId, ProductVariantId (nullable), ImageUrl, ThumbnailUrl, SortOrder, IsDefault

---

## İş Kuralları

### Genel
- Ürün kodu otomatik, değiştirilemez
- Barkod sistem genelinde benzersiz
- Bir ürünün birden fazla barkodu olabilir
- Kategori hiyerarşisi max 3 seviye
- Alt kategorisi olan kategori silinemez
- Ürünü olan kategori/marka silinemez
- Birim dönüşümü çift yönlü tutarlı
- Pasif ürün satış ve satın almada kullanılamaz

### ProductType Kuralları
```
Standard   → normal ürün, tek barkod, tek stok
Weighted   → tartılı ürün, kg/gr bazlı, barkodda ağırlık bilgisi
Variant    → varyantlı ürün, her varyantın kendi barkodu/stoğu
Bundle     → paket ürün, satışta bileşenlerden stok düşer
```

### Tartılı Ürün Kuralları
- ProductType = Weighted
- PrimaryUnit = kg veya gr
- Barkod formatı: `2XPPPP0WWWWWC` (prefix=2X, ürün kodu=PPPP, ağırlık=WWWWW, checksum=C)
- POS'ta barkod okutulduğunda ağırlık otomatik parse edilir
- Birim fiyat (₺/kg) üzerinden tutar hesaplanır
- Terazi entegrasyonu: terazi barkod yazdırır, POS okur

### Varyant Kuralları
- Varyantlı ürün (ProductType=Variant) satışta doğrudan satılamaz — varyantı seçilmeli
- Her varyantın kendi barkodu, kendi stoğu (InventoryBalance varyant bazlı)
- Varyant olmayan ürünlerde ProductVariant tablosu boş
- Fiyat: varyant bazlı veya ana ürün fiyatı (Pricing modülünde)

### Ürün Seti (BOM) Kuralları
- Bundle ürün satışta tek barkod olarak okutulur
- Stok: bundle'ın kendi stoğu yok — bileşenlerden düşer
- Satış miktarı × bileşen miktarı = düşülecek stok
- Tüm bileşenlerin stokta olması gerekir (yoksa satış engeli)
- Bundle fiyatı ayrı tanımlanır (bileşen fiyatları toplamından farklı olabilir)

### Stok Politikası Kuralları
- Her ürünün bir stok politikası olmalı (oluşturmada varsayılan değerlerle otomatik)
- Varsayılan maliyet metodu: WeightedAverage
- LotTrackingRequired=true ise mal kabul/transfer/satışta lot zorunlu
- ExpiryTrackingRequired=true ise lot'ta ExpiryDate zorunlu
- NegativeStockAllowed=false (varsayılan) ise stok 0'ın altına düşemez
- ExpiryAction ürün bazlı belirlenir

---

## API Endpoint'leri
```
# ── Kategoriler ──
GET    /api/v1/categories               → ağaç yapısında
POST   /api/v1/categories               → 201
PUT    /api/v1/categories/{id}          → 200
DELETE /api/v1/categories/{id}          → 204 (bağımlılık varsa 409)

# ── Markalar ──
GET    /api/v1/brands                   → sayfalı
POST   /api/v1/brands                   → 201
PUT    /api/v1/brands/{id}              → 200
DELETE /api/v1/brands/{id}              → 204

# ── Ürünler ──
GET    /api/v1/products                 → sayfalı, AG Grid (productType, category, brand, tag filtre)
GET    /api/v1/products/{id}            → detay (policy, barcodes, variants, bundle, images, tags dahil)
POST   /api/v1/products                 → 201
PUT    /api/v1/products/{id}            → 200
DELETE /api/v1/products/{id}            → soft delete → 204
GET    /api/v1/products/search          → ?query=xxx (barkod, isim, kod)
GET    /api/v1/products/by-barcode/{barcode} → POS hızlı sorgu (tartılı parse dahil)

# ── Stok Politikası ──
GET    /api/v1/products/{id}/stock-policy    → politika
PUT    /api/v1/products/{id}/stock-policy    → güncelle

# ── Barkodlar ──
POST   /api/v1/products/{id}/barcodes       → 201
DELETE /api/v1/products/{id}/barcodes/{bid}  → 204
PUT    /api/v1/products/{id}/barcodes/{bid}/set-default → 204

# ── Birim Dönüşümleri ──
POST   /api/v1/products/{id}/unit-conversions    → 201
DELETE /api/v1/products/{id}/unit-conversions/{cid} → 204

# ── Varyantlar ──
GET    /api/v1/products/{id}/variants        → varyant listesi
POST   /api/v1/products/{id}/variants        → varyant oluştur → 201
PUT    /api/v1/products/{id}/variants/{vid}  → 200
DELETE /api/v1/products/{id}/variants/{vid}  → 204
POST   /api/v1/products/{id}/variants/{vid}/barcodes → varyant barkodu → 201
GET    /api/v1/products/{id}/variants/matrix → varyant matrisi (tüm kombinasyonlar)

# ── Varyant Nitelikleri ──
GET    /api/v1/variant-attributes            → liste
POST   /api/v1/variant-attributes            → 201
POST   /api/v1/variant-attributes/{id}/values → değer ekle → 201

# ── Ürün Seti (BOM) ──
GET    /api/v1/products/{id}/bundle          → bileşen listesi
POST   /api/v1/products/{id}/bundle/lines    → bileşen ekle → 201
PUT    /api/v1/products/{id}/bundle/lines/{lid} → 200
DELETE /api/v1/products/{id}/bundle/lines/{lid} → 204

# ── Etiketler ──
GET    /api/v1/product-tags                  → liste
POST   /api/v1/product-tags                  → 201
PUT    /api/v1/products/{id}/tags            → toplu tag ata → 200

# ── Görseller ──
POST   /api/v1/products/{id}/images          → upload → 201
DELETE /api/v1/products/{id}/images/{imgId}   → 204
PUT    /api/v1/products/{id}/images/{imgId}/set-default → 204

# ── Ürün-Tedarikçi ──
GET    /api/v1/products/{id}/suppliers       → liste
POST   /api/v1/products/{id}/suppliers       → 201
PUT    /api/v1/products/{id}/suppliers/{sid}  → 200
DELETE /api/v1/products/{id}/suppliers/{sid}  → 204

# ── Lookup (Select2) ──
GET    /api/v1/categories/lookup     → { id, name, parentName }
GET    /api/v1/brands/lookup         → { id, name }
GET    /api/v1/products/lookup       → ?search=xxx → { id, code, name, barcode, productType }
GET    /api/v1/product-units/lookup  → { id, name, symbol, isDecimal }
GET    /api/v1/product-tags/lookup   → { id, name, color }
```

---

## Modüller Arası Bağımlılık
- **Identity** → ICurrentUserService
- Diğer modüller tarafından referans alınır (ProductId, ProductVariantId)
- **Inventory** → stok politikası kurallarını uygular
- **Sales/POS** → tartılı barkod parse, bundle stok düşümü
- **Pricing** → varyant bazlı fiyatlandırma

---

## Kabul Kriterleri
- [ ] Ürün CRUD çalışıyor (4 ProductType destekli)
- [ ] Barkod benzersizliği
- [ ] Tartılı ürün barkod formatı parse ediliyor (ağırlık çıkarma)
- [ ] Varyant oluşturma + kendi barkodu/SKU'su
- [ ] Bundle bileşen tanımı çalışıyor
- [ ] Stok politikası varsayılan değerlerle otomatik oluşuyor
- [ ] Kategori ağaç yapısı, silme engelleri
- [ ] Birim dönüşümü çift yönlü tutarlı
- [ ] Tag sistemi çalışıyor (filtreleme)
- [ ] Çoklu görsel upload
- [ ] Lookup endpoint'leri Select2 uyumlu
- [ ] Testler geçiyor
