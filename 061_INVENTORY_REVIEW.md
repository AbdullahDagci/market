# 061_INVENTORY_REVIEW

## Kontrol Listesi

### Altın Kural
- [ ] Doğrudan balance UPDATE yok — tüm değişiklikler Movement üzerinden
- [ ] Her Movement'ın DocumentType + DocumentId'si var
- [ ] Varyant bazlı hareket ve bakiye doğru

### Maliyet Hesaplama
- [ ] WeightedAverage formülü doğru uygulanmış
- [ ] FIFO: en eski partiden çıkış doğru
- [ ] LastCost: son alış maliyeti doğru güncelleniyor
- [ ] Maliyet metodu ProductStockPolicy'den okunuyor
- [ ] Her maliyet değişikliği InventoryCostHistory'de
- [ ] Negatif stokta maliyet hesaplama (son bilinen maliyet)
- [ ] Stok değerleme: Quantity × AverageCost doğru

### Negatif Stok
- [ ] NegativeStockAllowed flag ProductStockPolicy'den okunuyor
- [ ] false → validation error (stok yetersiz)
- [ ] true → izin + NegativeStock alarm (Critical)

### SKT Yönetimi
- [ ] ExpiryTrackingRequired → lot ExpiryDate zorunluluğu
- [ ] Arka plan iş: SKT kontrol periyodik çalışıyor
- [ ] ShelfLifeWarningDays → ExpiringLot alarm
- [ ] SKT geçmiş → Expired status + alarm
- [ ] Block: satış/sevk service'lerinde Expired lot kontrolü
- [ ] Warn: uyarılı geçiş izni
- [ ] AutoDiscount: Pricing'e domain event (IPricingService veya event)
- [ ] AutoWaste: WasteRecord + InventoryMovement (ExpiryWriteOff) oluşturuluyor
- [ ] Lot status değişikliği audit logda

### Transit Stok
- [ ] Sevkiyat → InventoryTransit kaydı oluşuyor (InTransit)
- [ ] Teslim alma → InventoryTransit.Status = Received
- [ ] Bakiye sorgusunda ayrı TransitQuantity alanı var
- [ ] Uzun süre transit → alarm (eşik SystemSetting'den)

### Depo İçi Transfer
- [ ] Atomik: çıkış + giriş aynı transaction'da
- [ ] Maliyet korunuyor (değişmiyor)
- [ ] Aynı depo kontrolü (farklı depo → normal transfer kullanılmalı)

### Açılış Fişi
- [ ] Toplu giriş çalışıyor
- [ ] SystemSetting ile açılıp kapatılabiliyor
- [ ] DocumentType = OpeningStock
- [ ] Maliyet bilgisi girilebiliyor

### Konsiye Stok
- [ ] Normal InventoryBalance'dan ayrı
- [ ] ConsignmentStock bakiyesi ayrı endpoint
- [ ] Satış → ConsignmentStockMovement (Sold) + cari hesap borç (Finance event)
- [ ] İade → ConsignmentStockMovement (Returned) + fiziksel çıkış
- [ ] Konsiye stok raporlama (tedarikçi bazlı)

### Alarm Sistemi
- [ ] Arka plan iş periyodik çalışıyor
- [ ] Tüm alarm tipleri oluşuyor (7 tip)
- [ ] Severity doğru atanmış
- [ ] Okundu/çözüldü işaretleme çalışıyor
- [ ] Dashboard summary endpoint doğru

### Yenileme Önerileri
- [ ] ReorderPoint altı → ReorderSuggestion oluşuyor
- [ ] SuggestedQuantity = ReorderQuantity
- [ ] PreferredSupplier doğru çekiliyor
- [ ] Toplu dönüştürme: PR veya SRQ'ya
- [ ] Dönüştürülmüş öneri tekrar oluşmuyor

### Stok Yaşlandırma
- [ ] Yaşlandırma raporu bucket'ları doğru (0-30, 31-60, 61-90, 91-180, 180+)
- [ ] Son hareket tarihine göre hesaplanıyor
- [ ] Lokasyon ve kategori filtre çalışıyor

### Performans
- [ ] Balance: composite index (ProductId, VariantId, LocationType, LocationId, LotId)
- [ ] Movement: index (ProductId), (DocumentType, DocumentId), (MovementDate)
- [ ] Transit: index (DestLocationId, Status)
- [ ] Alert: index (AlertType, IsResolved)
- [ ] Büyük veri setinde bakiye sorgusu <200ms

### Eşzamanlılık
- [ ] Optimistic concurrency xmin kullanılmış
- [ ] Retry mekanizması (DbUpdateConcurrencyException)
- [ ] Redis distributed lock POS senaryosu için

### Test
- [ ] Maliyet hesaplama testleri (3 metod × giriş/çıkış senaryoları)
- [ ] Negatif stok engeli ve izin testi
- [ ] SKT yönetimi testleri (warn, block, auto-waste, auto-discount)
- [ ] Transit stok oluşma/kapanma testi
- [ ] Depo içi transfer testi
- [ ] Açılış fişi testi
- [ ] Konsiye stok akış testi
- [ ] Alarm oluşma testi
- [ ] Yenileme önerisi oluşma ve dönüştürme testi
- [ ] Eşzamanlılık testi
- [ ] Stok değerleme doğruluk testi

## Çıktı
Özet → Sorunlar (Kritik/Yüksek/Orta/Düşük) → Düzeltmeler → **Onaylandı** / **Engellendi**
