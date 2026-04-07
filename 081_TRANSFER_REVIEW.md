# 081_TRANSFER_REVIEW

## Kapsam
Transfer modülü çıktısını üretim kalitesi açısından incele.

## Kontrol Listesi

### Mağaza İç Siparişi
- [ ] PR durum geçişleri doğru ve geçersiz geçişler engellenmiş
- [ ] Scope kontrolü: mağaza müdürü sadece kendi mağazasını görüyor
- [ ] Onay sırasında ApprovedQuantity düzenleme çalışıyor
- [ ] Talepten transfer emri oluşturma: kalem referansı (StoreRequisitionLineId) korunuyor
- [ ] FulfilledQuantity running total doğru güncelleniyor
- [ ] Talep durumu teslim durumuna göre otomatik güncelleniyor (Fulfilled / PartiallyFulfilled)

### Transfer Tipleri
- [ ] TransferType enum tüm senaryoları kapsıyor (W→S, S→S, S→W, W→W)
- [ ] Her tip için kaynak/hedef lokasyon doğrulama (depo mu mağaza mı)
- [ ] S→S transferde: kaynak mağaza stok çıkışı, hedef mağaza stok girişi
- [ ] Filtreleme: TransferType AG Grid set filter ile çalışıyor

### Sevkiyat + Stok
- [ ] Sevkiyat → kaynak InventoryMovement (TransferShipment, çıkış) oluşuyor
- [ ] Transaction atomik: shipment + movement birlikte
- [ ] Stok yetersizliği kontrolü (available quantity)
- [ ] Kısmi sevkiyat: ShippedQuantity running total doğru
- [ ] Birden fazla sevkiyat aynı transfer emrine yapılabiliyor

### İrsaliye
- [ ] Sevkiyat oluşturulduğunda Waybill otomatik oluşuyor
- [ ] WaybillLine'da snapshot alanları doğru (ProductName, UnitName)
- [ ] İrsaliye yazdırılmadan (PrintedAt null) sevkiyat InTransit yapılamıyor
- [ ] İrsaliye numarası benzersiz
- [ ] Yazdırma verisi yasal formata uygun
- [ ] Durum akışı doğru: Created → InTransit → Delivered
- [ ] İptal: sadece Created durumda (InTransit iptal edilemez)
- [ ] Teslim alma sırasında alıcı adı kaydediliyor (ReceivedByName)

### Teslim Alma + Stok
- [ ] Teslim alma → hedef InventoryMovement (TransferReceipt, giriş) oluşuyor
- [ ] Transaction atomik
- [ ] WaybillId referansı teslim almada mevcut
- [ ] Kısmi teslim: ReceivedQuantity running total doğru
- [ ] İrsaliye otomatik Delivered olarak işaretleniyor

### Tutarsızlık Yönetimi
- [ ] Sevk ≠ teslim → otomatik TransferDiscrepancy + DiscrepancyLine oluşuyor
- [ ] HasDiscrepancy flag TransferReceipt'te doğru set ediliyor
- [ ] DiscrepancyType enum: Shortage, Surplus, Damaged, WrongProduct, QualityIssue
- [ ] Fotoğraf ekleme (PhotoUrl) çalışıyor
- [ ] Aksiyon tipleri stok etkisi:
  - [ ] AcceptAsIs → stok etkisi yok, sadece kayıt
  - [ ] RequestReshipment → yeni sevkiyat/transfer talebi oluşturuyor
  - [ ] ReturnToSource → ters yönlü transfer oluşturuyor
  - [ ] WriteOff → WasteRecord oluşturuyor (Waste modülü entegrasyonu)
  - [ ] AdjustInventory → InventoryMovement (ManualAdjustment) oluşturuyor
- [ ] DiscrepancyAction.InventoryMovementId referansı doğru
- [ ] Tüm line'lar aksiyonlanmadan Resolved yapılamıyor (validation)
- [ ] Tüm discrepancy Resolved/Closed olmadan transfer Closed yapılamıyor

### Eşzamanlılık
- [ ] Aynı transfer emrine paralel sevkiyat → running total tutarlı
- [ ] Aynı sevkiyata paralel teslim alma engellenmiş veya tutarlı

### Veri Bütünlüğü
- [ ] Tüm numara alanları benzersiz
- [ ] Foreign key referansları doğru (StoreRequisitionId, WaybillId vb.)
- [ ] Cascade/restrict delete kuralları uygun
- [ ] Nullable referanslar doğru kullanılmış

### Test
- [ ] Talep oluşturma → onay → transfer → sevk → teslim tam akış testi
- [ ] Mağazalar arası transfer testi (S→S)
- [ ] İrsaliye otomatik oluşma testi
- [ ] İrsaliye yazdırma zorunluluğu testi
- [ ] Kısmi sevkiyat + kısmi teslim testi
- [ ] Tutarsızlık otomatik oluşma testi
- [ ] Her aksiyon tipi testi (stok etkisi dahil)
- [ ] Çözülmemiş tutarsızlık → transfer kapatma engeli testi
- [ ] Stok yetersizliği engeli testi
- [ ] Scope filtreleme testi

## Çıktı
1. Özet
2. Kritik / Yüksek / Orta / Düşük sorunlar
3. Gerekli düzeltmeler
4. **Onaylandı** / **Engellendi**
