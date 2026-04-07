# 120_COUNTING_MODULE

## Kapsam
Sayım modülünü uçtan uca uygula.

## Entity'ler
- **InventoryCount**: CountNumber (auto, CNT-20260001), LocationType, LocationId, CountDate, Status (Draft, InProgress, Completed, Approved, Cancelled), CountType (Full, Partial, Cycle), CreatedBy, ApprovedBy, ApprovedAt
- **InventoryCountLine**: InventoryCountId, ProductId, ProductVariantId (nullable), LotId (nullable), UnitId, SystemQuantity (sayım başlangıcındaki stok), CountedQuantity, Difference (computed: CountedQuantity - SystemQuantity), Notes

## Durum Akışı
```
Draft → InProgress → Completed → Approved
Draft → Cancelled
Completed → Cancelled (onaylanmamışsa)
```

## İş Kuralları
- Sayım bir depo veya mağazaya aittir
- InProgress: sayım satırları girilebilir
- Completed: giriş tamamlanmış, onay bekliyor
- **Approved → fark varsa otomatik InventoryMovement oluşturur**
  - Fazla → CountAdjustmentPlus (giriş)
  - Eksik → CountAdjustmentMinus (çıkış)
- SystemQuantity sayım başlangıcında snapshot alınır
- Aynı lokasyonda aynı anda birden fazla aktif sayım olamaz
- Onay yetkisi gerektirir (Permission: Counting.Approve)

## API Endpoint'leri
```
GET    /api/v1/inventory-counts         → sayfalı, AG Grid uyumlu
GET    /api/v1/inventory-counts/{id}    → detay (line'lar dahil, fark bilgisi)
POST   /api/v1/inventory-counts         → 201 (Draft)
PUT    /api/v1/inventory-counts/{id}/start    → InProgress
POST   /api/v1/inventory-counts/{id}/lines    → satır ekle/güncelle (toplu)
PUT    /api/v1/inventory-counts/{id}/complete → Completed
PUT    /api/v1/inventory-counts/{id}/approve  → Approved → stok düzeltme
PUT    /api/v1/inventory-counts/{id}/cancel   → Cancelled
```

## Bağımlılıklar
- **Inventory** → SystemQuantity snapshot + düzeltme hareketi oluşturma

## Kabul Kriterleri
- [ ] Durum akışı doğru
- [ ] SystemQuantity sayım başında doğru çekiliyor
- [ ] Onay → fark olan kalemlerde stok hareketi oluşuyor
- [ ] Aynı lokasyonda eşzamanlı sayım engeli
- [ ] Testler geçiyor
