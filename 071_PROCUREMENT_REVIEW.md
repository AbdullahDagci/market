# 071_PROCUREMENT_REVIEW

## Kapsam
Satın alma modülü çıktısını üretim kalitesi açısından incele.

## Kontrol Listesi

### Talep Akışı
- [ ] PR durum geçişleri doğru ve geçersiz geçişler engellenmiş
- [ ] Onay yetkisi permission-based kontrol ediliyor
- [ ] PR → RFQ dönüşümünde kalemler otomatik aktarılıyor
- [ ] PR → direkt PO dönüşümü çalışıyor

### Teklif Toplama (RFQ)
- [ ] RFQ birden fazla tedarikçiye gönderilebiliyor
- [ ] Kapanış tarihi zorunluluğu
- [ ] Tedarikçi yanıt durumu takibi (Pending, Responded, Declined, NoResponse)
- [ ] Tüm yanıtlar/deadline → otomatik kapatma

### Teklif Değerlendirme
- [ ] Karşılaştırma endpoint'i tüm teklifleri normalize ederek dönüyor
- [ ] Kalem bazlı tercih: farklı kalemler farklı tedarikçiden seçilebiliyor
- [ ] **Tercih sebebi zorunlu** (enum + açıklama)
- [ ] Değerlendirmeden PO oluşturma: seçilen tedarikçi bazında gruplama doğru
- [ ] Bir kalem için hiç tercih yapılmamışsa uyarı

### Sözleşme
- [ ] Sözleşme durum akışı doğru (Draft → Active → Expired/Terminated)
- [ ] Sözleşme fiyatı PO oluşturmada otomatik uygulanıyor
- [ ] Sözleşme miktarı aşım kontrolü (uyarı, engel değil)
- [ ] Süresi dolan sözleşmelerin otomatik Expired işaretlenmesi (arka plan iş)
- [ ] Sözleşme satırı ile PO satırı arasında referans bağı

### Satın Alma Siparişi
- [ ] PriceSource enum doğru kaydediliyor ve filtrelenebiliyor
- [ ] Quotation kaynaklı PO → QuotationResponseId dolu, fiyat teklif satırından
- [ ] Contract kaynaklı PO → PurchaseContractId dolu, fiyat sözleşme satırından
- [ ] Manual kaynaklı PO → uyarı mesajı ("Referanssız sipariş")
- [ ] PO satır bazlı fiyat kaynağı referansı (QuotationResponseLineId veya PurchaseContractLineId)
- [ ] Geçersiz durum geçişleri engellenmiş
- [ ] Draft dışında düzenleme/silme engellenmiş

### Mal Kabul + Stok Entegrasyonu
- [ ] Mal kabul → IInventoryService.CreateMovementAsync çağrılıyor
- [ ] DocumentType = GoodsReceipt, DocumentId = GoodsReceiptId
- [ ] Transaction atomik: mal kabul + stok hareketi birlikte
- [ ] Lot ve SKT stok hareketine aktarılıyor
- [ ] Teslim > sipariş kontrolü (tolerans SystemSetting'den)
- [ ] ReceivedQuantity running total doğru

### Veri Bütünlüğü
- [ ] Tüm numara alanları (PR, RFQ, SC, PO, GR) otomatik, benzersiz
- [ ] Foreign key ilişkileri doğru
- [ ] Cascade/restrict delete kuralları uygun
- [ ] Nullable referanslar doğru (QuotationResponseId, PurchaseContractId)

### UI/UX Uyumu
- [ ] Teklif karşılaştırma verisi frontend karşılaştırma tablosuna uygun formatta
- [ ] PO listesinde PriceSource badge filtrelenebilir (AG Grid set filter)
- [ ] Select2 lookup endpoint'leri mevcut (sözleşme, teklif, PO)
- [ ] PO detayında fiyat kaynağı bilgi kartı verisi mevcut

### Test
- [ ] PR durum geçiş testleri
- [ ] RFQ gönderim ve yanıt toplama testi
- [ ] Teklif karşılaştırma verisi doğruluk testi
- [ ] Değerlendirme → PO oluşturma testi (tedarikçi gruplama)
- [ ] Sözleşme fiyat uygulama testi
- [ ] Sözleşme miktar aşım uyarısı testi
- [ ] PO durum geçiş testleri
- [ ] Mal kabul → stok hareketi testi
- [ ] Kısmi teslim testi
- [ ] Tolerans aşım testi

## Çıktı
1. Özet
2. Kritik / Yüksek / Orta / Düşük sorunlar
3. Gerekli düzeltmeler
4. **Onaylandı** / **Engellendi**
