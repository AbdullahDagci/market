# 101_PRICING_REVIEW

## Kontrol Listesi

### Fiyat Çözümleme
- [ ] Öncelik: promosyon > store override > varyant fiyat > ana ürün fiyatı
- [ ] Varyant bazlı PriceListItem çalışıyor (ProductVariantId nullable)
- [ ] Varyant fiyatı yoksa ana ürün fiyatına fallback
- [ ] StorePriceOverride'da varyant desteği
- [ ] Aktiflik kontrolü (tarih + IsActive) doğru
- [ ] Geçerlilik tarihi overlap kontrolü (aynı ürün+varyant+mağaza)
- [ ] Fiyatsız ürün → hata (satışta engel)

### Bundle
- [ ] Bundle ürün PriceListItem üzerinden fiyatlandırılıyor
- [ ] Bundle fiyatı bileşen toplamından bağımsız olabiliyor

### Promosyon
- [ ] Tüm PromotionType'lar doğru uygulanıyor (6 tip)
- [ ] Priority ile çakışma çözümü
- [ ] MinPrice altına düşme engeli
- [ ] MaxUsageCount kontrolü
- [ ] MinCartTotal kontrolü
- [ ] Süresi dolan promosyon otomatik Expired
- [ ] PromotionUsage satış tamamlandığında kaydediliyor
- [ ] Onay yetkisi permission kontrolü

### SKT AutoDiscount
- [ ] Inventory domain event'i dinleniyor
- [ ] Otomatik promosyon veya override oluşturuluyor

### Fiyat Değişim Logu
- [ ] PriceChangeLog her fiyat güncellemesinde oluşuyor
- [ ] ChangeSource doğru (Manual, Promotion, Import, ExpiryDiscount)

### Test
- [ ] Varyant fiyat çözümleme testi
- [ ] Promosyon uygulama testleri (her tip)
- [ ] Overlap engeli testi
- [ ] MinPrice testi
- [ ] Bundle fiyat testi
- [ ] Toplu güncelleme testi

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
