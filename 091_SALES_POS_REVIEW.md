# 091_SALES_POS_REVIEW

## Kontrol Listesi

### Kasa Oturumu
- [ ] Kasada tek açık oturum kısıtı (unique constraint veya validation)
- [ ] Beklenen bakiye hesaplama doğru
- [ ] Oturum olmadan satış engeli

### Satış Akışı
- [ ] Draft → Complete → (Return) durum akışı doğru
- [ ] Complete → stok hareketi (SaleComplete, çıkış) transaction içinde
- [ ] Ödeme toplamı doğrulama (>= grand total)
- [ ] SaleItem'da ürün snapshot (name, barcode) saklanıyor
- [ ] Fiyat Pricing modülünden alınıyor (hardcoded değil)
- [ ] Stok yetersizliği kontrolü

### İade Akışı
- [ ] İade sadece Completed satışa yapılabiliyor
- [ ] Miktar kontrolü (orijinal - önceki iadeler)
- [ ] İade → stok hareketi (SaleReturn, giriş) transaction içinde
- [ ] Refund ödeme kaydı oluşuyor

### Performans
- [ ] Barkod arama indeksli ve hızlı
- [ ] POS endpoint'leri hafif (gereksiz join yok)

### Test
- [ ] Kasa oturum testleri
- [ ] Satış oluşturma + tamamlama + stok kontrolü testi
- [ ] Çoklu ödeme testi
- [ ] İade akışı testi (tam ve kısmi)
- [ ] İptal vs iade farkı testi
- [ ] Eşzamanlılık testi

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
