# 021_CATALOG_REVIEW

## Kontrol Listesi

### Ürün Tipleri
- [ ] ProductType enum doğru: Standard, Weighted, Variant, Bundle
- [ ] Her tipin iş kuralları service'lerde ayrı uygulanmış
- [ ] Weighted: PrimaryUnit decimal birim (kg, gr, lt) zorunlu
- [ ] Variant: ana ürün doğrudan satılamaz, varyant zorunlu
- [ ] Bundle: bileşen listesi zorunlu, kendi stoğu yok

### Tartılı Ürün
- [ ] Barkod formatı 2XPPPP0WWWWWC parse ediliyor
- [ ] `/products/by-barcode` endpoint weighted prefix tanıyor
- [ ] Ağırlık bilgisi response'ta ayrı dönüyor
- [ ] PrimaryUnit.IsDecimal = true kontrolü

### Varyantlar
- [ ] VariantAttribute + Value CRUD çalışıyor
- [ ] Varyant oluşturma: SKU benzersiz
- [ ] Varyant barkodu benzersiz (sistem geneli)
- [ ] Varyant matrisi endpoint doğru (tüm kombinasyonlar)
- [ ] Varyant → kendi InventoryBalance kaydı (ProductVariantId ile)

### Ürün Seti (BOM)
- [ ] Bundle bileşen tanımı CRUD çalışıyor
- [ ] Döngüsel referans engeli (A→B→A)
- [ ] Bileşen ürün pasif olursa uyarı
- [ ] Bileşen miktar validation (>0)

### Stok Politikası
- [ ] Ürün oluşturmada varsayılan politika otomatik oluşuyor
- [ ] CostingMethod varsayılan WeightedAverage
- [ ] LotTrackingRequired / ExpiryTrackingRequired doğru çalışıyor
- [ ] NegativeStockAllowed varsayılan false
- [ ] ReorderPoint / ReorderQuantity validation (>=0)

### Etiketler
- [ ] Tag CRUD çalışıyor
- [ ] Ürüne çoklu tag atanabiliyor
- [ ] AG Grid'de tag bazlı filtreleme çalışıyor

### Görseller
- [ ] Çoklu görsel upload çalışıyor
- [ ] Thumbnail otomatik oluşturuluyor
- [ ] Varsayılan görsel ayarlanabiliyor
- [ ] Varyant bazlı görsel atanabiliyor

### Veri Bütünlüğü
- [ ] Barkod benzersizlik constraint (ProductBarcode + ProductVariantBarcode dahil)
- [ ] Ürün kodu benzersiz ve otomatik
- [ ] SKU benzersiz
- [ ] Kategori 3 seviye sınırı
- [ ] Referans bütünlüğü (silme engelleri)
- [ ] Birim dönüşümü çift yönlü tutarlı

### Performans
- [ ] Barkod arama indeksli (<50ms)
- [ ] Lookup endpoint'leri hafif
- [ ] Ürün detay sorgusu N+1 yok

### Test
- [ ] Her ProductType için CRUD testi
- [ ] Tartılı barkod parse testi
- [ ] Varyant oluşturma/barkod testi
- [ ] Bundle bileşen testi
- [ ] Stok politikası varsayılan oluşturma testi
- [ ] Tag filtreleme testi
- [ ] Benzersizlik testleri (barkod, kod, SKU)

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
