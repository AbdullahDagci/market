# 080_TRANSFER_MODULE

## Kapsam
Transfer modülünü uçtan uca uygula: mağaza iç siparişi (depodan talep), mağazalar arası talep, sevkiyat, irsaliye, teslim alma, tutarsızlık yönetimi.

---

## Entity'ler

### Mağaza İç Siparişi (Store Requisition)
- **StoreRequisition**: RequisitionNumber (auto, SRQ-20260001), RequestingStoreId, RequestingBy, RequestDate, Status (Draft, Submitted, Approved, Rejected, Processing, Fulfilled, PartiallyFulfilled, Cancelled), Priority (enum: Low, Normal, High, Urgent), Notes, ApprovedBy, ApprovedAt, RejectionReason
- **StoreRequisitionLine**: StoreRequisitionId, ProductId, ProductVariantId (nullable), UnitId, RequestedQuantity, ApprovedQuantity, FulfilledQuantity (running total), Notes

### Transfer Emri
- **TransferOrder**: OrderNumber (auto, TR-20260001), TransferType (enum: WarehouseToStore, StoreToStore, StoreToWarehouse, WarehouseToWarehouse), SourceLocationType (enum: Warehouse, Store), SourceLocationId, DestLocationType, DestLocationId, Status, StoreRequisitionId (nullable — hangi talepten doğdu), RequestedBy, RequestDate, Notes, ApprovedBy, ApprovedAt, CancelledBy, CancelledAt, CancelReason
- **TransferOrderLine**: TransferOrderId, ProductId, ProductVariantId (nullable), UnitId, RequestedQuantity, ShippedQuantity (running), ReceivedQuantity (running), StoreRequisitionLineId (nullable)

### Sevkiyat
- **TransferShipment**: ShipmentNumber (auto, TS-20260001), TransferOrderId, ShippedBy, ShipmentDate, Notes, VehiclePlate (nullable), DriverName (nullable)
- **TransferShipmentLine**: TransferShipmentId, TransferOrderLineId, ProductId, ProductVariantId (nullable), ShippedQuantity, UnitId, LotId (nullable)

### İrsaliye (Waybill / Dispatch Note)
- **Waybill**: WaybillNumber (auto, WB-20260001), TransferShipmentId, WaybillDate, WaybillType (enum: Outgoing, Incoming, Return), SourceName, SourceAddress, DestName, DestAddress, VehiclePlate, DriverName, DriverTC, CarrierName (nullable), Status (Created, InTransit, Delivered, Cancelled), TotalPackages, TotalWeight (nullable), Notes, PrintedBy, PrintedAt, DeliveredAt, ReceivedByName, ReceivedBySignature (nullable — dijital imza veya imza notu)
- **WaybillLine**: WaybillId, TransferShipmentLineId, ProductId, ProductName (snapshot), UnitName (snapshot), Quantity, PackageCount (nullable), Notes

### Teslim Alma
- **TransferReceipt**: ReceiptNumber (auto, TRC-20260001), TransferShipmentId, WaybillId, ReceivedBy, ReceiptDate, Notes, HasDiscrepancy (bool)
- **TransferReceiptLine**: TransferReceiptId, TransferShipmentLineId, ProductId, ProductVariantId (nullable), ExpectedQuantity, ReceivedQuantity, LotId (nullable)

### Tutarsızlık (Discrepancy)
- **TransferDiscrepancy**: DiscrepancyNumber (auto, TD-20260001), TransferReceiptId, Status (Open, UnderInvestigation, Resolved, Closed), CreatedAt, ResolvedBy, ResolvedAt, ResolutionNotes
- **TransferDiscrepancyLine**: TransferDiscrepancyId, TransferReceiptLineId, ProductId, ExpectedQuantity, ReceivedQuantity, DiscrepancyQuantity (computed: Expected - Received), DiscrepancyType (enum: Shortage, Surplus, Damaged, WrongProduct, QualityIssue), Notes, PhotoUrl (nullable — hasar fotoğrafı)
- **TransferDiscrepancyAction**: TransferDiscrepancyLineId, ActionType (enum: AcceptAsIs, RequestReshipment, ReturnToSource, WriteOff, AdjustInventory), ActionBy, ActionAt, Notes, InventoryMovementId (nullable — stok düzeltme hareketi referansı, DocumentType: DiscrepancyAdjustment)

---

## İş Akışı

### Mağaza → Depo Sipariş Akışı (Ana Akış)
```
┌──────────────────────┐
│ Mağaza İç Siparişi   │  → Mağaza müdürü: "Şu ürünlerden şu kadar lazım"
│ (StoreRequisition)   │
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│ Depo Onay            │  → Depo yöneticisi onaylar, miktarı düzenleyebilir
│ (Approve/Reject)     │
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│ Transfer Emri        │  → Onaylanan talepten otomatik oluşturulur
│ (TransferOrder)      │  → TransferType: WarehouseToStore
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│ Sevkiyat Hazırlama   │  → Depo personeli ürünleri toplar
│ (TransferShipment)   │  → Kaynak envanter AZALIR
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│ İrsaliye Oluşturma   │  → Sevkiyat ile birlikte otomatik veya manuel
│ (Waybill)            │  → Yazdırılır, araçla gönderilir
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│ Mağaza Teslim Alma   │  → Mağaza personeli teslim alır
│ (TransferReceipt)    │  → Hedef envanter ARTAR
└──────────┬───────────┘
           ▼
┌──────────────────────┐
│ Tutarsızlık Yönetimi │  → Sevk ≠ teslim ise otomatik kayıt
│ (Discrepancy)        │  → Soruşturma → Çözüm → Kapatma
└──────────────────────┘
```

### Mağaza → Mağaza Transfer Akışı
```
Talep eden mağaza → StoreRequisition (kaynak: başka mağaza)
→ Kaynak mağaza onaylar
→ TransferOrder (TransferType: StoreToStore)
→ TransferShipment (kaynak mağaza stoğundan çıkış)
→ Waybill
→ TransferReceipt (hedef mağaza stoğuna giriş)
→ Discrepancy (varsa)
```

---

## Durum Akışları

### StoreRequisition.Status
```
Draft → Submitted → Approved → Processing → Fulfilled / PartiallyFulfilled
Draft → Cancelled
Submitted → Rejected
Approved → Cancelled (henüz transfer oluşmamışsa)
```
- **Processing**: transfer emri oluşturulmuş, sevkiyat bekleniyor
- **Fulfilled**: tüm kalemler tam teslim edilmiş
- **PartiallyFulfilled**: bazı kalemler eksik teslim

### TransferOrder.Status
```
Draft → Approved → Shipped → PartiallyReceived → FullyReceived → Closed
Draft → Cancelled
Approved → Cancelled (sevk edilmemişse)
```

### Waybill.Status
```
Created → InTransit → Delivered
Created → Cancelled
```

### TransferDiscrepancy.Status
```
Open → UnderInvestigation → Resolved → Closed
```

---

## İş Kuralları

### Mağaza İç Siparişi
- Mağaza sadece kendi adına talep oluşturabilir (store scope kontrolü)
- Talep onayı: depo yöneticisi (Permission: Transfer.ApproveRequisition)
- Onay sırasında miktar düzenlenebilir (ApprovedQuantity ≤ RequestedQuantity)
- Onaylanan talepten TransferOrder otomatik oluşturulabilir
- Mağazalar arası talep: hedef mağaza müdürü onaylar

### Sevkiyat ve Stok
- **Sevkiyat → kaynak envanter AZALIR** (InventoryMovement: TransferShipment, çıkış)
- **Teslim alma → hedef envanter ARTAR** (InventoryMovement: TransferReceipt, giriş)
- Kaynak stok yetersizse sevkiyat engellenebilir (available quantity kontrolü)
- Kısmi sevkiyat desteklenir (birden fazla sevkiyat aynı transfer emrine)
- Kısmi teslim desteklenir
- Onaylanmamış transfer sevk edilemez
- Sevk edilmemiş transfer teslim alınamaz

### İrsaliye (Waybill)
- Her sevkiyatın bir irsaliyesi olmalı (zorunlu)
- İrsaliye sevkiyat oluşturulduğunda otomatik oluşturulur (draft olarak)
- Yazdırılmadan sevkiyat çıkış yapamaz (PrintedAt zorunlu)
- İrsaliyede gönderen/alıcı adres bilgileri, araç plakası, şoför bilgisi
- İrsaliye numarası yasal gereksinime uygun formatlanır
- WaybillLine'da ürün adı ve birim snapshot olarak saklanır (ürün değişse bile irsaliye doğru kalır)
- İrsaliye iptal edilebilir (henüz InTransit değilse)
- Teslim alındığında Delivered + alıcı adı kaydedilir

### Tutarsızlık Yönetimi
- Teslim alınan ≠ sevk edilen → **otomatik TransferDiscrepancy kaydı**
- Her tutarsız kalem için DiscrepancyType belirlenir (eksik, fazla, hasarlı, yanlış ürün, kalite)
- Hasar durumunda fotoğraf eklenebilir
- **Tutarsızlık çözüm aksiyonları**:
  - **AcceptAsIs**: olduğu gibi kabul, fark kayıt altında kalır
  - **RequestReshipment**: eksikler için yeni sevkiyat talebi
  - **ReturnToSource**: fazla/yanlış ürünler kaynağa iade (ters transfer)
  - **WriteOff**: fire olarak kaydet (WasteRecord oluştur)
  - **AdjustInventory**: stok düzeltme hareketi oluştur
- Her aksiyon kaydedilir (kim, ne zaman, ne yaptı)
- Stok etkisi olan aksiyonlar InventoryMovement referansı taşır
- Tüm tutarsızlıklar çözülmeden transfer Closed yapılamaz

---

## API Endpoint'leri

```
# ── Mağaza İç Siparişi ──
GET    /api/v1/store-requisitions           → sayfalı, AG Grid (storeId, status filtre)
GET    /api/v1/store-requisitions/{id}      → detay (line, transfer bilgisi dahil)
POST   /api/v1/store-requisitions           → 201 (Draft)
PUT    /api/v1/store-requisitions/{id}      → 200 (sadece Draft)
PUT    /api/v1/store-requisitions/{id}/submit  → Submitted
PUT    /api/v1/store-requisitions/{id}/approve → Approved (miktar düzenlemeli)
PUT    /api/v1/store-requisitions/{id}/reject  → Rejected
POST   /api/v1/store-requisitions/{id}/create-transfer → Transfer emri oluştur → 201
PUT    /api/v1/store-requisitions/{id}/cancel  → Cancelled

# ── Transfer Emri ──
GET    /api/v1/transfer-orders              → sayfalı, AG Grid (type, status filtre)
GET    /api/v1/transfer-orders/{id}         → detay (line, shipment, receipt, discrepancy dahil)
POST   /api/v1/transfer-orders              → 201 (Draft — manuel oluşturma)
PUT    /api/v1/transfer-orders/{id}         → 200 (sadece Draft)
PUT    /api/v1/transfer-orders/{id}/approve → Approved
PUT    /api/v1/transfer-orders/{id}/cancel  → Cancelled
GET    /api/v1/transfer-orders/lookup       → Select2: { id, orderNumber, source→dest }

# ── Sevkiyat ──
POST   /api/v1/transfer-orders/{id}/shipments → ITransferShipmentService.CreateAsync() → 201
GET    /api/v1/transfer-shipments/{id}        → detay (waybill dahil)

# ── İrsaliye ──
GET    /api/v1/waybills                     → sayfalı, AG Grid (status, tarih filtre)
GET    /api/v1/waybills/{id}                → detay (line dahil)
PUT    /api/v1/waybills/{id}                → düzenle (Created durumda)
PUT    /api/v1/waybills/{id}/print          → yazdırıldı olarak işaretle
PUT    /api/v1/waybills/{id}/mark-in-transit → InTransit
PUT    /api/v1/waybills/{id}/cancel         → Cancelled (InTransit değilse)
GET    /api/v1/waybills/{id}/print-data     → yazdırma verisi (PDF/termal)

# ── Teslim Alma ──
POST   /api/v1/transfer-shipments/{shipmentId}/receipts → ITransferReceiptService.CreateAsync() → 201
GET    /api/v1/transfer-receipts/{id}       → detay (discrepancy dahil)

# ── Tutarsızlık Yönetimi ──
GET    /api/v1/transfer-discrepancies       → sayfalı, AG Grid (status filtre)
GET    /api/v1/transfer-discrepancies/{id}  → detay (line, action geçmişi dahil)
PUT    /api/v1/transfer-discrepancies/{id}/start-investigation → UnderInvestigation
POST   /api/v1/transfer-discrepancies/{id}/lines/{lineId}/action → aksiyon uygula → 201
PUT    /api/v1/transfer-discrepancies/{id}/resolve → Resolved (tüm line'lar aksiyonlu)
PUT    /api/v1/transfer-discrepancies/{id}/close   → Closed

# ── Dashboard / Rapor ──
GET    /api/v1/transfers/dashboard          → bekleyen talepler, açık sevkiyatlar, çözülmemiş tutarsızlıklar
```

---

## Admin Panel Ekranları

### Mağaza İç Siparişi
- **Talep listesi**: AG Grid (no, mağaza, öncelik badge, durum badge, tarih, kalem sayısı)
  - Mağaza müdürü: sadece kendi mağazasının taleplerini görür
  - Depo yöneticisi: tüm talepleri görür
- **Talep oluşturma**: ürün ekleme (Select2 async + AG Grid inline — ürün, miktar, not)
- **Talep onay ekranı**: kalem bazlı onay miktarı düzenleme (ApprovedQuantity input)

### Transfer Emri
- **Transfer listesi**: AG Grid (no, tip badge (Depo→Mağaza / Mağaza→Mağaza), kaynak→hedef, durum badge, tarih)
  - TransferType filtre: multi-select
- **Transfer detay**:
  - Talep referansı (varsa, link)
  - Durum timeline
  - Kalem tablosu (istenen/sevk edilen/teslim alınan sütunları, progress bar)
  - Sevkiyat geçmişi
  - Teslim alma geçmişi
  - Tutarsızlık durumu (varsa kırmızı uyarı)

### Sevkiyat
- **Sevkiyat formu**: transfer seçimi → kalem bazlı sevk miktarı (AG Grid inline)
  - Stok yetersizliği uyarısı (satır bazlı kırmızı vurgu)
  - Araç plakası, şoför bilgisi girişi
  - Kaydet → irsaliye otomatik oluşur

### İrsaliye
- **İrsaliye listesi**: AG Grid (no, sevkiyat no, gönderen→alıcı, durum badge, tarih)
- **İrsaliye detay/düzenleme**: gönderen/alıcı bilgileri, araç, şoför, kalemler
- **İrsaliye yazdırma**: A4 veya termal format, yasal uyumlu düzen
  - Başlık: firma bilgileri, irsaliye no, tarih
  - Gönderen/alıcı adres blokları
  - Kalem tablosu: sıra, ürün kodu, ürün adı, birim, miktar, paket
  - Alt: araç plakası, şoför, imza alanları
- **İrsaliye durum takibi**: Created → InTransit → Delivered timeline

### Teslim Alma
- **Teslim alma formu**: sevkiyat/irsaliye seçimi → kalem bazlı teslim miktarı (AG Grid inline)
  - Beklenen miktar görünür (readonly)
  - Girilen miktar ≠ beklenen → satır kırmızıya döner
  - Tutarsızlık otomatik hesaplanır ve gösterilir

### Tutarsızlık Yönetimi
- **Tutarsızlık listesi**: AG Grid (no, transfer no, durum badge, kalem sayısı, tarih)
  - Filtre: sadece açık olanlar (varsayılan)
- **Tutarsızlık detay**:
  - Kalem tablosu: ürün, beklenen, teslim alınan, fark, fark tipi badge (eksik🔴, fazla🟡, hasarlı🟠)
  - Her kalem için fotoğraf görüntüleme (varsa)
  - Aksiyon geçmişi timeline
- **Aksiyon uygulama modal**:
  - Aksiyon tipi seçimi (Select2): Olduğu gibi kabul / Yeniden sevkiyat talebi / Kaynağa iade / Fire yaz / Stok düzelt
  - Açıklama metin alanı
  - Onayla butonu
- **Çözüm kontrolü**: tüm kalemler aksiyonlanmadan "Çözüldü" yapılamaz (buton disabled)

### Transfer Dashboard
- KPI kartları: bekleyen talepler, sevkiyat bekleyen, teslim bekleyen, açık tutarsızlık
- Son 7 gün transfer hacmi grafiği

---

## Sipariş Şablonları (Requisition Templates)

### Entity'ler
- **RequisitionTemplate**: Name, StoreId, Description, IsActive, CreatedBy, UsageCount
- **RequisitionTemplateLine**: RequisitionTemplateId, ProductId, ProductVariantId (nullable), UnitId, DefaultQuantity, SortOrder

### İş Kuralları
- Her mağaza kendi şablonlarını oluşturabilir
- Şablon isimleri mağaza bazında benzersiz (aynı mağazada aynı isimde iki şablon olmaz)
- Şablondan sipariş oluşturulduğunda miktarlar varsayılan değerlerle gelir, kullanıcı düzenleyebilir
- Şablon kullanım sayısı otomatik güncellenir (popülerlik takibi)
- Şablonlar: "Haftalık Temel Sipariş", "Bayram Öncesi Stok", "Yaz Dönemi Soğuk İçecek" gibi isimlendirilir
- Pasif ürün içeren şablon satırları sipariş oluştururken uyarı verir
- Mevsimsel şablonlar aktif/pasif yapılabilir

### API Endpoint'leri
```
GET    /api/v1/requisition-templates           → sayfalı (storeId filtre)
GET    /api/v1/requisition-templates/{id}      → detay (line'lar dahil)
POST   /api/v1/requisition-templates           → 201
PUT    /api/v1/requisition-templates/{id}      → 200
DELETE /api/v1/requisition-templates/{id}      → 204
POST   /api/v1/requisition-templates/{id}/create-requisition → şablondan sipariş oluştur → 201
```

### Admin Panel
- **Şablon listesi**: AG Grid (isim, mağaza, kalem sayısı, kullanım sayısı, durum)
- **Şablon oluşturma**: isim + ürün ekleme (Select2 + AG Grid inline — ürün, varsayılan miktar)
- **Siparişte şablon seçimi**: sipariş oluşturma ekranında "Şablondan Yükle" butonu → şablon seç → kalemler otomatik doldurulur

---

## Teslimat Takvimi (Delivery Schedule)

### Entity'ler
- **DeliverySchedule**: StoreId, WarehouseId, DayOfWeek (enum: Monday..Sunday), CutoffTime (sipariş kesim saati, örn: 14:00), DeliveryTime (tahmini teslimat saati, örn: 09:00), IsActive, Notes
- **DeliveryScheduleException**: DeliveryScheduleId, ExceptionDate, ExceptionType (enum: Cancelled, Rescheduled, AdditionalDelivery), NewDeliveryDate (nullable), Reason

### İş Kuralları
- Her mağaza için haftalık teslimat günleri tanımlanır (örn: Pazartesi, Çarşamba, Cuma)
- CutoffTime: Bu saatten önce verilen siparişler o günkü teslimata dahil olur
- CutoffTime geçtikten sonra verilen siparişler bir sonraki teslimat gününe kaydırılır
- İstisna tanımlama: Resmi tatil, özel gün (bayram) gibi durumlarda teslimat iptal/erteleme
- Ek teslimat: Olağandışı durumlarda (acil sipariş) ek teslimat günü tanımlama
- Mağaza sipariş ekranında "Sonraki teslimat: Çarşamba 09:00 (kesim: bugün 14:00)" bilgisi gösterilir
- Sipariş otomatik gruplama: aynı teslim gününe denk gelen siparişler otomatik gruplanabilir

### API Endpoint'leri
```
GET    /api/v1/delivery-schedules              → sayfalı (storeId filtre)
POST   /api/v1/delivery-schedules              → 201
PUT    /api/v1/delivery-schedules/{id}         → 200
DELETE /api/v1/delivery-schedules/{id}         → 204
GET    /api/v1/delivery-schedules/next-delivery → ?storeId → sonraki teslimat tarihi + kesim saati
POST   /api/v1/delivery-schedules/{id}/exceptions → istisna ekle → 201
DELETE /api/v1/delivery-schedule-exceptions/{id}   → istisna sil → 204
```

### Admin Panel
- **Teslimat takvimi listesi**: mağaza bazlı haftalık takvim görünümü (matris: mağaza x gün)
- **Takvim düzenleme**: mağaza seç → hafta günleri toggle + kesim/teslimat saati
- **İstisna yönetimi**: takvimde istisna günleri kırmızı işaretli, ek teslimatlar yeşil

---

## Acil Sipariş Desteği

### İş Kuralları
- StoreRequisition.Priority=Urgent olan siparişler "Acil Sipariş" olarak işaretlenir
- Acil siparişler depo tarafında listenin en üstünde görünür (sıralama: Priority DESC, RequestDate ASC)
- Acil sipariş gerekçesi zorunlu (Notes alanı required when Priority=Urgent)
- Acil sipariş bildirimi: depo müdürü ve görevlilerine anında bildirim (SignalR + Push)
- Teslimat takvimi dışında gönderim yapılabilir (CutoffTime bypass)
- Acil sipariş raporu: aylık acil sipariş sayısı, mağaza bazlı sıklık analizi (tekrarlayan aciliyetler planlama eksikliğine işaret eder)

---

## Toplu Onay

### İş Kuralları
- Depo müdürü birden fazla bekleyen siparişi toplu seçerek onaylayabilir
- Toplu onay: seçilen tüm siparişlerin kalemleri ApprovedQuantity=RequestedQuantity ile onaylanır
- Kalem bazlı düzenleme gerektiren siparişler toplu onaydan çıkarılmalı
- Toplu onay sonrası: seçilen tüm siparişler için TransferOrder otomatik oluşturulabilir

### API Endpoint'leri
```
POST   /api/v1/store-requisitions/bulk-approve → { requisitionIds: [...], autoCreateTransfer: bool } → 200
```

---

## Şubeler Arası Otomatik Transfer Önerisi

### İş Kuralları
- Arka plan iş (haftalık): tüm mağazaların stok seviyelerini analiz eder
- Bir ürünün bir mağazada MaxStock'un %150'si üzerinde stoğu varsa ve başka mağazada MinStock altındaysa → otomatik transfer önerisi oluşturulur
- Öneri: kaynak mağaza, hedef mağaza, ürün, önerilen miktar
- Öneri bildirim olarak ilgili mağaza müdürlerine gönderilir
- Onaylanırsa StoreRequisition otomatik oluşturulur (TransferType: StoreToStore)

### Entity'ler
- **TransferSuggestion**: SourceLocationType, SourceLocationId, DestLocationType, DestLocationId, ProductId, ProductVariantId (nullable), SuggestedQuantity, SourceCurrentStock, DestCurrentStock, Status (Pending, Accepted, Rejected, Expired), CreatedAt, ProcessedBy, ProcessedAt

### API Endpoint'leri
```
GET    /api/v1/transfer-suggestions            → sayfalı (status filtre)
PUT    /api/v1/transfer-suggestions/{id}/accept → onayla → StoreRequisition oluştur
PUT    /api/v1/transfer-suggestions/{id}/reject → reddet
```

---

## Bağımlılıklar
- **Identity** → scope filtreleme (mağaza müdürü kendi mağazası), yetki kontrolü
- **Inventory** → sevkiyat: çıkış hareketi, teslim: giriş hareketi, düzeltme: adjustment hareketi, stok analizi (transfer önerisi)
- **Warehouse** → kaynak/hedef depo, lokasyon
- **Store** → kaynak/hedef mağaza
- **Catalog** → ürün bilgisi
- **Waste** → WriteOff aksiyonunda WasteRecord oluşturma (opsiyonel entegrasyon)

---

## Kabul Kriterleri

### Mağaza İç Siparişi
- [ ] Mağaza talebi oluşturma ve durum akışı çalışıyor
- [ ] Mağaza müdürü sadece kendi mağazasının taleplerini görebiliyor (scope)
- [ ] Depo yöneticisi onaylıyor, miktar düzenleyebiliyor
- [ ] Talepten transfer emri otomatik oluşturulabiliyor
- [ ] Mağazalar arası talep: hedef mağaza seçimi, farklı onay akışı

### Transfer
- [ ] TransferType doğru kaydediliyor (WarehouseToStore, StoreToStore, vb.)
- [ ] Durum akışı çalışıyor, geçersiz geçişler engellenmiş
- [ ] Kısmi sevkiyat/teslim çalışıyor

### Sevkiyat + Stok
- [ ] Sevkiyat → kaynak envanter azalıyor (InventoryMovement: TransferShipment)
- [ ] Stok yetersizliğinde sevkiyat engellenebiliyor
- [ ] Transaction atomik: sevkiyat + stok hareketi birlikte

### İrsaliye
- [ ] Sevkiyat oluşturulduğunda irsaliye otomatik oluşuyor
- [ ] İrsaliye yazdırılmadan sevkiyat çıkış yapamıyor
- [ ] İrsaliye yazdırma verisi doğru (yasal format)
- [ ] Durum takibi: Created → InTransit → Delivered
- [ ] Snapshot alanları doğru (ürün adı, birim)

### Teslim Alma + Stok
- [ ] Teslim alma → hedef envanter artıyor (InventoryMovement: TransferReceipt)
- [ ] İrsaliye referansı teslim almada bağlı
- [ ] Transaction atomik

### Tutarsızlık
- [ ] Sevk ≠ teslim → otomatik discrepancy kaydı (HasDiscrepancy=true)
- [ ] DiscrepancyType doğru belirleniyor
- [ ] Fotoğraf eklenebiliyor (hasar durumu)
- [ ] Aksiyon tipleri çalışıyor:
  - [ ] AcceptAsIs → kayıt, stok etkisi yok
  - [ ] RequestReshipment → yeni sevkiyat talebi
  - [ ] ReturnToSource → ters transfer oluşturma
  - [ ] WriteOff → fire kaydı
  - [ ] AdjustInventory → stok düzeltme hareketi
- [ ] Her aksiyonun stok etkisi doğru (InventoryMovement referanslı)
- [ ] Tüm kalemler aksiyonlanmadan çözüldü yapılamıyor
- [ ] Tüm tutarsızlıklar çözülmeden transfer kapatılamıyor

### Sipariş Şablonları
- [ ] Şablon CRUD çalışıyor
- [ ] Şablondan sipariş oluşturma çalışıyor (miktarlar düzenlenebilir)
- [ ] Pasif ürün uyarısı
- [ ] Şablon kullanım sayısı güncelleniyor

### Teslimat Takvimi
- [ ] Haftalık teslimat günü tanımlama çalışıyor
- [ ] CutoffTime kontrolü: sonraki teslimat bilgisi doğru hesaplanıyor
- [ ] İstisna yönetimi (iptal, erteleme, ek teslimat)
- [ ] Mağaza sipariş ekranında sonraki teslimat bilgisi görünüyor

### Acil Sipariş
- [ ] Urgent öncelikli siparişler üstte listeleniyor
- [ ] Gerekçe zorunlu
- [ ] Depo müdürüne anında bildirim

### Toplu Onay
- [ ] Birden fazla sipariş toplu seçilerek onaylanabiliyor
- [ ] Otomatik TransferOrder oluşturma çalışıyor

### Transfer Önerisi
- [ ] Stok analizi sonrası otomatik öneri oluşuyor
- [ ] Öneri onay/ret çalışıyor
- [ ] Onaylanan öneriden StoreRequisition oluşuyor

### Genel
- [ ] Birim ve entegrasyon testleri geçiyor
- [ ] Select2 lookup endpoint'leri çalışıyor
- [ ] AG Grid server-side pagination çalışıyor
