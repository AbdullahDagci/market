# 060_INVENTORY_MODULE

## Kapsam
Envanter modülünü uçtan uca uygula. Bu modül tüm ERP'nin stok doğruluk kaynağıdır: hareket bazlı stok, maliyet hesaplama, transit stok, depo içi transfer, stok değerleme, SKT yönetimi, stok alarmları, otomatik yenileme önerileri.

---

## Entity'ler

### Stok Hareketi (Altın Kural)
- **InventoryMovement**: DocumentType (enum), DocumentId, DocumentNumber, MovementDate, LocationType (Warehouse/Store), LocationId, Notes, CreatedBy
- **InventoryMovementLine**: MovementId, ProductId, ProductVariantId (nullable), LotId (nullable), Quantity (+ giriş, - çıkış), UnitId, UnitCost, TotalCost

### Stok Bakiyesi
- **InventoryBalance**: ProductId, ProductVariantId (nullable), LocationType, LocationId, WarehouseLocationId (nullable), LotId (nullable), Quantity, ReservedQuantity, AvailableQuantity (computed), AverageCost, LastCost, TotalValue (computed: Quantity × AverageCost)

### Maliyet Takibi
- **InventoryCostHistory**: ProductId, ProductVariantId (nullable), LocationType, LocationId, TransactionDate, MovementLineId, CostingMethod (enum: WeightedAverage, FIFO, LastCost), QuantityBefore, QuantityAfter, CostBefore, CostAfter, UnitCost, Notes
- **InventoryFIFOLayer**: ProductId, ProductVariantId (nullable), LocationType, LocationId, LotId (nullable), ReceivedDate, MovementLineId (giriş hareketi referansı), OriginalQuantity, RemainingQuantity, UnitCost
  - FIFO metodundaki ürünler için her giriş bir "layer" oluşturur
  - Çıkışlarda en eski layer'dan (ReceivedDate ASC) düşülür
  - RemainingQuantity = 0 olunca layer tükenir

### Lot ve Son Kullanma Tarihi
- **InventoryLot**: ProductId, LotNumber (benzersiz per product), ExpiryDate, ManufactureDate, SupplierId (nullable), Status (enum: Active, Quarantine, Expired, Blocked), Notes
  - **Quarantine**: inceleme altında, satılamaz/sevk edilemez
  - **Expired**: süresi dolmuş, otomatik blokaj
  - **Blocked**: manuel blokaj

### Rezervasyon
- **InventoryReservation**: ProductId, ProductVariantId (nullable), LocationType, LocationId, LotId (nullable), Quantity, ReservationType (enum: SaleOrder, TransferOrder, CustomerOrder), ReferenceDocumentId, ExpiresAt, Status (Active, Released, Expired)

### Stok Snapshot
- **InventorySnapshot**: ProductId, ProductVariantId (nullable), LocationType, LocationId, SnapshotDate, Quantity, AverageCost, TotalValue, CreatedAt

### Transit Stok
- **InventoryTransit**: ProductId, ProductVariantId (nullable), LotId (nullable), Quantity, UnitId, SourceLocationType, SourceLocationId, DestLocationType, DestLocationId, ShipmentDocumentId, ShipmentDate, ExpectedArrivalDate, Status (enum: InTransit, Received, Lost)
  - Sevk edilmiş ama teslim alınmamış mallar burada takip edilir
  - Teslim alındığında → status=Received, satır kapatılır
  - Kayıp durumunda → status=Lost, soruşturma başlatılır

### Depo İçi Transfer
- **InternalTransfer**: TransferNumber (auto, IT-20260001), WarehouseId, FromLocationId, ToLocationId, Status (Draft, Completed, Cancelled), TransferDate, TransferredBy, Notes
- **InternalTransferLine**: InternalTransferId, ProductId, ProductVariantId (nullable), LotId (nullable), Quantity, UnitId

### Stok Alarmları
- **StockAlert**: ProductId, ProductVariantId (nullable), LocationType, LocationId, AlertType (enum: BelowMinStock, BelowReorderPoint, ExpiringLot, ExpiredLot, SlowMoving, Overstock, NegativeStock), Severity (enum: Info, Warning, Critical), Message, IsRead, IsResolved, CreatedAt, ResolvedAt, ResolvedBy
  - Arka plan iş tarafından periyodik olarak oluşturulur

### Otomatik Yenileme Önerisi
- **ReorderSuggestion**: ProductId, ProductVariantId (nullable), LocationType, LocationId, CurrentQuantity, ReorderPoint, SuggestedQuantity (ReorderQuantity from ProductStockPolicy), PreferredSupplierId (nullable), EstimatedLeadTimeDays, Status (enum: Pending, Converted, Dismissed), ConvertedToDocumentType (PurchaseRequest veya StoreRequisition), ConvertedToDocumentId, CreatedAt
  - Arka plan iş: her gece kontrol → ReorderPoint altındaki ürünler için öneri oluştur

### Konsiye Stok
- **ConsignmentStock**: SupplierId, ProductId, LocationType, LocationId, Quantity, AgreedPrice, ReceivedDate, ExpiryDate (nullable), Status (enum: InStock, PartiallySold, FullySold, Returned), Notes
- **ConsignmentStockMovement**: ConsignmentStockId, MovementType (enum: Received, Sold, Returned, Adjusted), Quantity, MovementDate, ReferenceDocumentId, Notes
  - Tedarikçiye ait, bizim depomuzda/mağazamızda
  - Satıldıkça tedarikçiye borç yazılır
  - Satılmayanlar iade edilebilir

---

## DocumentType Enum (Genişletilmiş)
```
GoodsReceipt            → mal kabul (satın alma)
TransferShipment        → transfer sevkiyat (kaynak çıkış)
TransferReceipt         → transfer teslim alma (hedef giriş)
InternalTransfer        → depo içi lokasyon transferi (çıkış + giriş aynı anda)
SaleComplete            → satış tamamlama (çıkış)
SaleReturn              → satış iadesi (giriş)
CountAdjustmentPlus     → sayım fazlası (giriş)
CountAdjustmentMinus    → sayım eksiği (çıkış)
WastePosting            → fire (çıkış)
ManualAdjustment        → manuel düzeltme (admin)
OpeningStock            → stok açılış fişi (ilk kurulum)
ConsignmentReceive      → konsiye mal kabul (giriş)
ConsignmentReturn       → konsiye mal iade (çıkış)
ConsignmentSale         → konsiye mal satış (çıkış — normal satış gibi ama maliyet farklı)
ExpiryWriteOff          → SKT bazlı otomatik fire (çıkış)
DiscrepancyAdjustment   → tutarsızlık düzeltme (giriş veya çıkış)
```

---

## Kritik İş Kuralları

### Altın Kural
- **Stok asla doğrudan güncellenmez**
- Tüm değişiklikler InventoryMovement + InventoryMovementLine üzerinden
- InventoryBalance sadece hareket sonucu güncellenen projeksiyondur
- Her hareketin belge referansı zorunlu (DocumentType + DocumentId)

### Maliyet Hesaplama
```
WeightedAverage (varsayılan):
  YeniOrtalama = ((MevcutMiktar × MevcutOrtalama) + (GelenMiktar × GelenBirimMaliyet)) / (MevcutMiktar + GelenMiktar)
  Çıkışlarda ortalama maliyet kullanılır

FIFO:
  İlk giren ilk çıkar
  Her lot/giriş partisi kendi maliyetini taşır
  Çıkışta en eski partiden düşülür

LastCost:
  Son alış maliyeti tüm stoka uygulanır
  Basit, küçük işletmeler için
```
- Maliyet metodu ürün bazlı (ProductStockPolicy.CostingMethod)
- Maliyet değişikliği her harekette InventoryCostHistory'ye kaydedilir
- Stok değeri = Quantity × AverageCost (veya FIFO değerleme)

### Negatif Stok Kontrolü
- Varsayılan: negatif stok engeli (ProductStockPolicy.NegativeStockAllowed=false)
- NegativeStockAllowed=true ise: stok 0'ın altına düşebilir, ama StockAlert oluşur (NegativeStock, Critical)
- Negatif stok durumunda maliyet hesaplama: son bilinen maliyet kullanılır

### SKT (Son Kullanma Tarihi) Yönetimi
- ProductStockPolicy.ExpiryTrackingRequired=true ise lot'ta ExpiryDate zorunlu
- Arka plan iş (günlük çalışır):
  - SKT'ye ShelfLifeWarningDays kala → StockAlert (ExpiringLot, Warning)
  - SKT geçmiş → InventoryLot.Status = Expired + StockAlert (ExpiredLot, Critical)
  - ExpiryAction'a göre otomatik aksiyon:
    - **Block**: lot Expired olarak işaretlenir, satış/sevk engeli
    - **Warn**: uyarı oluşur, satış/sevk izinli ama uyarılı
    - **AutoDiscount**: Pricing modülüne indirim tetikler (entegrasyon event)
    - **AutoWaste**: otomatik fire kaydı oluşturur (DocumentType: ExpiryWriteOff)

### Transit Stok
- Sevkiyat oluşturulduğunda → kaynak balance azalır + InventoryTransit kaydı oluşur
- Teslim alındığında → hedef balance artar + InventoryTransit.Status=Received
- Transit stok bakiye sorgusunda ayrı gösterilir (Quantity, TransitQuantity, AvailableQuantity)
- Uzun süre transit kalan mal → StockAlert (belirlenebilir gün eşiği)

### Depo İçi Transfer
- Aynı depo içinde lokasyon değişikliği
- Tek hareket: çıkış (FromLocation) + giriş (ToLocation) atomik
- DocumentType = InternalTransfer
- Maliyet değişmez, sadece lokasyon değişir

### Stok Açılış Fişi
- Sistem ilk kurulumunda mevcut stokları girmek için
- DocumentType = OpeningStock
- Özel endpoint: toplu stok girişi (AG Grid inline edit)
- Sadece sistem kurulumunda kullanılır (SystemSetting ile açılıp kapatılabilir)

### Konsiye Stok
- Tedarikçiye ait ürünler — bizim lokasyonumuzda ama bizim mülkümüz değil
- Normal stoktan ayrı takip (ConsignmentStock tablosu)
- Normal InventoryBalance'a dahil edilmez (ayrı sorgu)
- Satıldığında: ConsignmentStockMovement + tedarikçi cari hesabına borç
- İade edildiğinde: ConsignmentStockMovement + fiziksel çıkış

### Stok Alarmları
Arka plan iş (her saat çalışır):
- Min stok altı → BelowMinStock (Warning)
- Reorder point altı → BelowReorderPoint (Info) + ReorderSuggestion oluştur
- SKT yaklaşan → ExpiringLot (Warning)
- SKT geçmiş → ExpiredLot (Critical)
- 90 gün hareketsiz → SlowMoving (Info)
- Max stok üzeri → Overstock (Info)
- Negatif stok → NegativeStock (Critical)

### Otomatik Yenileme Önerisi
- Stok ReorderPoint altına düştüğünde → ReorderSuggestion oluşur
- SuggestedQuantity = ProductStockPolicy.ReorderQuantity
- PreferredSupplier = ProductSupplier.IsPreferred olan tedarikçi
- Admin panel'de "Yenileme Önerileri" ekranı → toplu PurchaseRequest veya StoreRequisition'a dönüştürme
- Dönüştürülen öneri: Status=Converted + referans

### Eşzamanlılık
- Balance güncelleme optimistic concurrency (xmin)
- Aynı ürün/lokasyon → retry mekanizması (max 3 deneme)
- Distributed lock (Redis): yüksek trafikli senaryolarda (POS satış)

---

## API Endpoint'leri
```
# ── Bakiye Sorguları ──
GET /api/v1/inventory/balances                    → sayfalı, AG Grid uyumlu
    ?locationType=Warehouse|Store
    &locationId={id}
    &productId={id}
    &productVariantId={id}
    &hasStock=true|false
    &includeTransit=true (transit miktar dahil)
GET /api/v1/inventory/balances/by-product/{productId}   → tüm lokasyonlardaki stok
GET /api/v1/inventory/balances/by-location/{type}/{id}  → lokasyondaki tüm ürünler
GET /api/v1/inventory/balances/valuation                → stok değerleme raporu
    ?locationType&locationId&categoryId&snapshotDate

# ── Hareket Geçmişi ──
GET /api/v1/inventory/movements                   → sayfalı, AG Grid uyumlu
    ?productId&locationId&documentType&dateFrom&dateTo
GET /api/v1/inventory/movements/{id}              → detay (line'lar dahil)

# ── Maliyet Geçmişi ──
GET /api/v1/inventory/cost-history                → sayfalı
    ?productId&dateFrom&dateTo

# ── Lot / SKT ──
GET /api/v1/inventory/lots                        → sayfalı
    ?productId&status&expiringBefore={date}
PUT /api/v1/inventory/lots/{id}/status            → lot durumu değiştir (Quarantine, Block)
GET /api/v1/inventory/lots/expiring               → SKT yaklaşan (AG Grid)
    ?daysUntilExpiry=30

# ── Transit Stok ──
GET /api/v1/inventory/transit                     → sayfalı, AG Grid uyumlu
    ?destLocationId&status
GET /api/v1/inventory/transit/summary             → lokasyon bazlı transit özeti

# ── Depo İçi Transfer ──
GET    /api/v1/inventory/internal-transfers       → sayfalı
POST   /api/v1/inventory/internal-transfers       → 201
GET    /api/v1/inventory/internal-transfers/{id}  → detay
PUT    /api/v1/inventory/internal-transfers/{id}/complete → tamamla → stok hareketi

# ── Stok Açılış Fişi ──
POST /api/v1/inventory/opening-stock              → toplu stok girişi → 201
GET  /api/v1/inventory/opening-stock/status       → açılış fişi aktif mi (SystemSetting)

# ── Konsiye Stok ──
GET    /api/v1/inventory/consignment              → sayfalı, AG Grid (supplier, product, status filtre)
POST   /api/v1/inventory/consignment              → konsiye mal kabul → 201
POST   /api/v1/inventory/consignment/{id}/return  → tedarikçiye iade → 200
GET    /api/v1/inventory/consignment/{id}/movements → hareket geçmişi

# ── Rezervasyonlar ──
GET /api/v1/inventory/reservations                → aktif
POST /api/v1/inventory/reservations/{id}/release  → serbest bırak

# ── Stok Alarmları ──
GET  /api/v1/inventory/alerts                     → sayfalı, AG Grid (type, severity filtre)
PUT  /api/v1/inventory/alerts/{id}/read           → okundu işaretle
PUT  /api/v1/inventory/alerts/{id}/resolve        → çözüldü işaretle
GET  /api/v1/inventory/alerts/summary             → tip bazlı sayılar (dashboard için)

# ── Yenileme Önerileri ──
GET  /api/v1/inventory/reorder-suggestions        → sayfalı, AG Grid
POST /api/v1/inventory/reorder-suggestions/convert → toplu dönüştür (PR veya SRQ'ya) → 201
PUT  /api/v1/inventory/reorder-suggestions/{id}/dismiss → reddet

# ── Stok Yaşlandırma ──
GET /api/v1/inventory/aging                       → sayfalı, AG Grid
    ?locationId&categoryId&agingBuckets=30,60,90,180,365

# ── Dahili Servisler (diğer modüller için) ──
IInventoryService.CreateMovementAsync(command)
IInventoryService.ReserveStockAsync(command)
IInventoryService.ReleaseReservationAsync(id)
IInventoryService.GetAvailableQuantityAsync(productId, variantId, locationId)
IInventoryService.GetTransitQuantityAsync(productId, destLocationId)
IInventoryService.CheckBundleAvailabilityAsync(bundleProductId, locationId, quantity)
IInventoryService.DeductBundleStockAsync(bundleProductId, locationId, quantity) → bileşen bazlı çıkış
IInventoryService.CalculateCostAsync(productId, locationId) → güncel maliyet
```

---

## Bağımlılıklar
- **Identity** → ICurrentUserService, scope
- **Catalog** → Product, ProductVariant, ProductStockPolicy, ProductBundle bilgileri
- **Warehouse** → lokasyon doğrulama
- **Store** → lokasyon doğrulama
- **Pricing** → SKT AutoDiscount tetikleme (domain event)
- **Finance** → konsiye satış → tedarikçi cari hesabına borç
- Bu modül: **Procurement, Transfer, Sales, Counting, Waste** tarafından kullanılır

---

## Kabul Kriterleri

### Temel
- [ ] Hareket oluşturma → bakiye otomatik güncelleniyor
- [ ] DocumentType + DocumentId zorunlu
- [ ] Varyant bazlı stok takibi çalışıyor

### Maliyet
- [ ] WeightedAverage hesaplama doğru (giriş + çıkış senaryoları)
- [ ] FIFO hesaplama doğru
- [ ] LastCost hesaplama doğru
- [ ] Maliyet değişikliği InventoryCostHistory'ye kaydediliyor
- [ ] Stok değerleme raporu doğru (Quantity × Cost)

### Negatif Stok
- [ ] NegativeStockAllowed=false → stok 0 altına düşemiyor
- [ ] NegativeStockAllowed=true → düşebiliyor ama alarm oluşuyor

### SKT
- [ ] ExpiryTrackingRequired=true → lot'ta ExpiryDate zorunlu
- [ ] SKT yaklaşan → alarm oluşuyor
- [ ] SKT geçmiş → lot Expired, alarm (Critical)
- [ ] ExpiryAction=Block → satış/sevk engeli
- [ ] ExpiryAction=AutoWaste → otomatik fire kaydı

### Transit
- [ ] Sevkiyat → InventoryTransit kaydı oluşuyor
- [ ] Teslim → transit kapanıyor
- [ ] Bakiye sorgusunda transit ayrı gösteriliyor

### Depo İçi Transfer
- [ ] Aynı depo, farklı lokasyon → atomik çıkış+giriş
- [ ] Maliyet değişmiyor

### Açılış Fişi
- [ ] Toplu stok girişi çalışıyor
- [ ] DocumentType=OpeningStock

### Konsiye
- [ ] Konsiye stok normal bakiyeden ayrı
- [ ] Satıldıkça tedarikçi cari hesabına borç
- [ ] İade çalışıyor

### Alarm / Yenileme
- [ ] Min stok altı → alarm
- [ ] Reorder point altı → alarm + ReorderSuggestion
- [ ] Öneri → PurchaseRequest/StoreRequisition'a dönüştürme
- [ ] Yaşlandırma raporu (30/60/90/180/365 gün)

### Eşzamanlılık
- [ ] Paralel hareket → veri tutarlı
- [ ] Retry mekanizması çalışıyor

### Genel
- [ ] Snapshot oluşturma (günlük)
- [ ] Birim ve entegrasyon testleri (concurrency dahil) geçiyor
