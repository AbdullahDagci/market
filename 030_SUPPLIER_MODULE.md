# 030_SUPPLIER_MODULE

## Kapsam
Tedarikçi modülünü uçtan uca uygula.

## Entity'ler
- **Supplier**: Code (auto, SUP-000001), Name, TaxNumber, TaxOffice, IsActive
- **SupplierContact**: SupplierId, FullName, Phone, Email, IsPrimary
- **SupplierAddress**: SupplierId, Title, AddressLine, City, District, PostalCode, IsPrimary
- **SupplierPaymentTerm**: SupplierId, DayCount, Description (örn: 30 gün vadeli)

## İş Kuralları
- Vergi numarası benzersiz
- Her tedarikçinin en az 1 birincil iletişim ve 1 birincil adres olmalı
- Aktif satın alma siparişi olan tedarikçi deaktive edilemez
- Tedarikçi kodu otomatik, değiştirilemez

## API Endpoint'leri
```
GET    /api/v1/suppliers             → sayfalı, AG Grid uyumlu
GET    /api/v1/suppliers/{id}        → detay (contact, address, payment term dahil)
POST   /api/v1/suppliers             → 201
PUT    /api/v1/suppliers/{id}        → 200
DELETE /api/v1/suppliers/{id}        → soft delete → 204

GET    /api/v1/suppliers/lookup      → Select2: { id, code, name }
POST   /api/v1/suppliers/{id}/contacts    → 201
PUT    /api/v1/suppliers/{id}/contacts/{contactId} → 200
DELETE /api/v1/suppliers/{id}/contacts/{contactId} → 204
POST   /api/v1/suppliers/{id}/addresses   → 201
POST   /api/v1/suppliers/{id}/payment-terms → 201
```

## Tedarikçi Performans Puanlaması

### Entity'ler
- **SupplierPerformanceScore**: SupplierId, Period (YYYY-MM), DeliveryOnTimeRate (%), QuantityAccuracyRate (%), QualityScore (1-5), PriceCompetitivenessScore (1-5), OverallScore (hesaplanan, 0-100), EvaluatedAt, EvaluatedBy
- **SupplierPerformanceLog**: SupplierId, EventType (enum: LateDelivery, EarlyDelivery, OnTimeDelivery, ShortDelivery, OverDelivery, QualityIssue, PriceIncrease, PriceDecrease, ReturnProcessed), ReferenceDocumentType, ReferenceDocumentId, Notes, CreatedAt

### İş Kuralları
- Performans skoru aylık olarak otomatik hesaplanır (arka plan iş, her ayın 1'inde)
- **Hesaplama formülü:**
  - DeliveryOnTimeRate: (Zamanında teslimat / Toplam teslimat) × 100
  - QuantityAccuracyRate: (Doğru miktarlı teslimat / Toplam teslimat) × 100
  - QualityScore: İade/fire oranına göre (1-5)
  - PriceCompetitivenessScore: Aynı ürünler için diğer tedarikçilere kıyasla (1-5)
  - **OverallScore**: (DeliveryOnTimeRate × 0.30) + (QuantityAccuracy × 0.25) + (Quality × 10 × 0.25) + (PriceCompetitiveness × 10 × 0.20)
- Performans logları otomatik oluşturulur:
  - Mal kabul (GoodsReceipt) tamamlandığında → teslimat süresi + miktar doğruluğu
  - Fire/iade kaydı tedarikçiye bağlıysa → kalite olayı
  - Fiyat değişikliği olduğunda → fiyat olayı
- Teklif değerlendirmesinde (QuotationEvaluation) performans skoru görüntülenir
- Score < 40: Uyarı (düşük performanslı tedarikçi)
- Score < 20: Tedarikçi ilişkisi gözden geçirme önerisi

### API Endpoint'leri
```
GET    /api/v1/suppliers/{id}/performance         → son 12 aylık performans skoru
GET    /api/v1/suppliers/{id}/performance-logs     → sayfalı, AG Grid (event type filtre)
GET    /api/v1/suppliers/performance-ranking       → tüm tedarikçiler skor sıralaması
POST   /api/v1/suppliers/{id}/performance/recalculate → manuel yeniden hesaplama
```

### Admin Panel
- **Tedarikçi detay**: yeni sekme "Performans"
  - Son 12 aylık skor grafiği (çizgi grafik, Recharts)
  - Mevcut dönem skor kart (4 metrik + genel skor)
  - Performans log tablosu (AG Grid)
- **Tedarikçi sıralaması**: AG Grid (sıralama: OverallScore DESC, tedarikçi adı, son skor)
- **Teklif değerlendirme ekranı**: tedarikçi adının yanında performans skoru badge

---

## Sözleşme Hatırlatma Sistemi

### İş Kuralları
- PurchaseContract'ın EndDate'ine 30/60/90 gün kala otomatik bildirim (SystemSetting'den ayarlanabilir)
- Bildirim alıcıları: sözleşmeyi oluşturan kullanıcı + Satın Alma Müdürü rolü
- Hatırlatma seviyeleri:
  - 90 gün: Bilgilendirme (mavi) — "Sözleşme yenileme planlaması yapılmalı"
  - 60 gün: Uyarı (sarı) — "Sözleşme 60 gün sonra sona erecek"
  - 30 gün: Kritik (kırmızı) — "Sözleşme 30 gün sonra sona erecek, acil aksiyon gerekli"
  - Süresi dolmuş: Acil (kırmızı + kalıcı) — "Sözleşme süresi doldu"
- Arka plan iş: günlük kontrol (ContractExpiryJob)
- Sözleşme yenilendiğinde eski sözleşme "Expired" durumuna alınır, yeni sözleşme oluşturulur
- Sözleşme fiyat geçmişi: eski sözleşmelerdeki fiyatlar karşılaştırma için saklanır

---

## Alternatif Tedarikçi Önerisi

### İş Kuralları
- Bir ürünün stoğu MinStock'un altına düştüğünde sistem en uygun tedarikçiyi önerir
- Öneri kriterleri (ağırlıklı):
  1. Aktif sözleşme fiyatı (en düşük)
  2. Son teklif fiyatı (sözleşme yoksa)
  3. Performans skoru
  4. Teslimat süresi (son 5 teslimatın ortalaması)
- Satın alma talebi (PR) oluşturulduğunda önerilen tedarikçi otomatik gösterilir
- RFQ oluşturulurken öncelikli tedarikçi listesi bu sıralamaya göre önerilir

### API Endpoint'leri
```
GET    /api/v1/suppliers/suggest → ?productId → en uygun tedarikçi önerisi (sıralı liste)
```

---

## Bağımlılıklar
- **Identity** → ICurrentUserService
- **Catalog** ← ProductSupplier ilişkisi (Catalog tarafında yönetilir)
- **Procurement** → sözleşme yönetimi, mal kabul performans verisi
- **Inventory** → stok seviyesi (alternatif tedarikçi önerisi)
- **Waste** → tedarikçi kalite skoru (fire/iade verisi)

## Kabul Kriterleri
- [ ] Vergi numarası benzersizliği (duplicate → 409)
- [ ] Birincil iletişim/adres zorunluluğu
- [ ] Lookup endpoint Select2 uyumlu

### Performans Puanlaması
- [ ] Aylık otomatik skor hesaplama çalışıyor
- [ ] Performans logları otomatik oluşuyor (mal kabul, kalite, fiyat)
- [ ] Skor grafiği (son 12 ay) doğru gösteriliyor
- [ ] Tedarikçi sıralaması çalışıyor
- [ ] Teklif değerlendirmede skor badge görünüyor

### Sözleşme Hatırlatma
- [ ] 30/60/90 gün otomatik bildirim çalışıyor
- [ ] Bildirim seviyeleri doğru (bilgi → uyarı → kritik → acil)
- [ ] Sözleşme yenileme akışı çalışıyor

### Alternatif Tedarikçi
- [ ] Ürün bazlı tedarikçi önerisi doğru sıralanıyor
- [ ] PR oluşturmada önerilen tedarikçi gösteriliyor

### Genel
- [ ] Testler geçiyor
