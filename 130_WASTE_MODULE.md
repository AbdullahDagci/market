# 130_WASTE_MODULE

## Kapsam
Fire modülünü uçtan uca uygula: manuel fire, SKT otomatik fire, onay akışı, maliyet takibi.

## Entity'ler
- **WasteRecord**: RecordNumber (auto, WST-20260001), LocationType, LocationId, RecordDate, Status (Draft, PendingApproval, Approved, Posted, Rejected, Cancelled), WasteSource (enum: Manual, ExpiryAutomatic, DiscrepancyWriteOff), ReasonCode (enum: Expired, Damaged, Spoiled, Theft, QualityIssue, Other), Notes, CreatedBy, ApprovedBy, ApprovedAt, PostedBy, PostedAt, RejectionReason, TotalCost
- **WasteRecordLine**: WasteRecordId, ProductId, ProductVariantId (nullable), LotId (nullable), Quantity, UnitId, UnitCost, LineCost, ExpiryDate (snapshot — lot'tan), Notes, PhotoUrl (nullable — hasar fotoğrafı)

## Durum Akışı
```
Draft → PendingApproval → Approved → Posted
Draft → Cancelled
PendingApproval → Rejected → Draft (düzeltme için geri)
```
- **Manuel fire**: Draft → PendingApproval (belirli tutarın üstünde onay zorunlu)
- **Otomatik SKT fire**: Inventory arka plan işi tarafından oluşturulur → WasteSource=ExpiryAutomatic → otomatik PendingApproval
- **Tutarsızlık fire**: Transfer discrepancy WriteOff aksiyonu → WasteSource=DiscrepancyWriteOff → otomatik Draft

## İş Kuralları
- Fire kaydı bir depo veya mağazaya aittir
- Sebep kodu zorunlu
- **Posted → otomatik InventoryMovement oluşturur**:
  - Manuel/tutarsızlık fire → DocumentType: WastePosting
  - SKT otomatik fire → DocumentType: ExpiryWriteOff
- Posted fire kaydı düzenlenemez/silinemez
- UnitCost: ürünün maliyet metoduna göre hesaplanır (WeightedAverage/FIFO/LastCost)
- Onay eşiği: SystemSetting'den (örn: 500₺ üstü onay gerektirir)
- Eşik altı fire doğrudan Approved olabilir
- Fire fotoğrafı eklenebilir (hasar kanıtı)
- Otomatik SKT fire: ExpiryAction=AutoWaste olan ürünler için Inventory modülü tetikler

## API Endpoint'leri
```
GET    /api/v1/waste-records            → sayfalı, AG Grid (status, source, reason filtre)
GET    /api/v1/waste-records/{id}       → detay (line, fotoğraflar dahil)
POST   /api/v1/waste-records            → 201 (Draft)
PUT    /api/v1/waste-records/{id}       → 200 (sadece Draft)
PUT    /api/v1/waste-records/{id}/submit   → PendingApproval
PUT    /api/v1/waste-records/{id}/approve  → Approved
PUT    /api/v1/waste-records/{id}/reject   → Rejected
PUT    /api/v1/waste-records/{id}/post     → Posted → stok hareketi
PUT    /api/v1/waste-records/{id}/cancel   → Cancelled
DELETE /api/v1/waste-records/{id}       → 204 (sadece Draft)

POST   /api/v1/waste-records/{id}/lines/{lineId}/photo → fotoğraf yükle → 201
```

## Bağımlılıklar
- **Inventory** → stok hareketi oluşturma, SKT otomatik fire tetikleme
- **Catalog** → ürün bilgisi, maliyet metodu
- **Transfer** → DiscrepancyWriteOff kaynağı

## Kabul Kriterleri
- [ ] Manuel fire: Draft → PendingApproval → Approved → Posted çalışıyor
- [ ] Post → stok hareketi oluşuyor (çıkış)
- [ ] Sebep kodu zorunlu
- [ ] Posted kayıt düzenlenemiyor
- [ ] Maliyet hesaplama doğru (ürün maliyet metoduna göre)
- [ ] Onay eşiği çalışıyor (tutar kontrolü)
- [ ] Otomatik SKT fire kaydı oluşuyor (ExpiryAutomatic)
- [ ] Tutarsızlık fire kaydı oluşuyor (DiscrepancyWriteOff)
- [ ] Fotoğraf ekleme çalışıyor
- [ ] TotalCost doğru hesaplanıyor
- [ ] Testler geçiyor
