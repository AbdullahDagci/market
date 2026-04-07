# 070_PROCUREMENT_MODULE

## Kapsam
Satın alma modülünü uçtan uca uygula: talep, teklif toplama (RFQ), teklif değerlendirme, sözleşme, sipariş, mal kabul, stok hareketi entegrasyonu.

---

## Entity'ler

### Satın Alma Talebi
- **PurchaseRequest**: RequestNumber (auto, PR-20260001), RequestedBy, DepartmentOrStore, RequestDate, Status (Draft, Submitted, Approved, Rejected, Converted), Priority (enum: Low, Normal, High, Urgent), Notes, ApprovedBy, ApprovedAt, RejectionReason
- **PurchaseRequestLine**: PurchaseRequestId, ProductId, ProductVariantId (nullable), UnitId, RequestedQuantity, Notes

### Teklif Talebi ve Tedarikçi Teklifleri
- **RequestForQuotation**: RFQNumber (auto, RFQ-20260001), PurchaseRequestId (nullable), Title, Description, SubmissionDeadline, Status (Draft, Sent, Closed, Evaluated, Cancelled), CreatedBy, CreatedAt
- **RFQLine**: RequestForQuotationId, ProductId, ProductVariantId (nullable), UnitId, Quantity, Specifications
- **RFQSupplier**: RequestForQuotationId, SupplierId, SentAt, ResponseStatus (Pending, Responded, Declined, NoResponse)
- **QuotationResponse**: RFQSupplierId, ResponseDate, ValidUntil, DeliveryDays, PaymentTermDays, Currency, Notes, TotalAmount
- **QuotationResponseLine**: QuotationResponseId, RFQLineId, ProductId, UnitPrice, Quantity, LineTotal, Notes

### Teklif Değerlendirme
- **QuotationEvaluation**: RequestForQuotationId, EvaluatedBy, EvaluatedAt, Notes
- **QuotationEvaluationLine**: QuotationEvaluationId, RFQLineId, SelectedQuotationResponseLineId, SelectionReason (enum: BestPrice, BestDelivery, BestQuality, ExistingRelationship, ContractObligation, Other), SelectionNotes

### Sözleşme
- **PurchaseContract**: ContractNumber (auto, SC-20260001), SupplierId, Title, StartDate, EndDate, Status (Draft, Active, Expired, Terminated), PaymentTermDays, Notes, SignedBy, SignedAt, AutoRenew (bool), RenewalTermMonths
- **PurchaseContractLine**: PurchaseContractId, ProductId, ProductVariantId (nullable), UnitId, AgreedPrice, MinQuantity, MaxQuantity, Notes

### Satın Alma Siparişi
- **PurchaseOrder**: OrderNumber (auto, PO-20260001), SupplierId, WarehouseId, Status, OrderDate, ExpectedDeliveryDate, Notes, TotalAmount, PriceSource (enum: Quotation, Contract, Manual), QuotationResponseId (nullable), PurchaseContractId (nullable), PurchaseRequestId (nullable), ApprovedBy, ApprovedAt, CancelledBy, CancelledAt, CancelReason
- **PurchaseOrderLine**: PurchaseOrderId, ProductId, ProductVariantId (nullable), UnitId, OrderedQuantity, UnitPrice, ReceivedQuantity (running total), LineTotal, QuotationResponseLineId (nullable), PurchaseContractLineId (nullable)

### Mal Kabul
- **GoodsReceipt**: GRNumber (auto, GR-20260001), PurchaseOrderId, WarehouseId, WarehouseLocationId, ReceiptDate, ReceivedBy, Notes
- **GoodsReceiptLine**: GoodsReceiptId, PurchaseOrderLineId, ProductId, ProductVariantId (nullable), ReceivedQuantity, UnitId, UnitPrice (PO satırından alınır — maliyet kaynağı), LotNumber (nullable), ExpiryDate (nullable)
- **SupplierInvoiceReference**: GoodsReceiptId, InvoiceNumber, InvoiceDate, InvoiceAmount

---

## İş Akışı (Tam Süreç)

```
┌─────────────────┐
│ Satın Alma Talebi│  → Kim, ne, ne kadar, neden istiyor
│  (PR)           │
└───────┬─────────┘
        ▼
┌─────────────────┐
│ Teklif Talebi   │  → Birden fazla tedarikçiye gönderilir
│  (RFQ)          │
└───────┬─────────┘
        ▼
┌─────────────────┐
│ Tedarikçi       │  → Her tedarikçi fiyat, vade, teslim süresi bildirir
│ Teklifleri      │
└───────┬─────────┘
        ▼
┌─────────────────┐
│ Teklif           │  → Yan yana karşılaştırma, tercih sebebi kayıt
│ Değerlendirme   │
└───────┬─────────┘
        ▼
┌──────────────────────────────────────────┐
│  Sözleşme (opsiyonel)  VEYA  Nihai Teklif │
└───────┬──────────────────────────────────┘
        ▼
┌─────────────────┐
│ Satın Alma      │  → Fiyat kaynağı: Teklif / Sözleşme / Manuel
│ Siparişi (PO)   │  → Kaynak referansı açıkça görünür
└───────┬─────────┘
        ▼
┌─────────────────┐
│ Mal Kabul (GR)  │  → Kısmi/tam teslim, lot/SKT
└───────┬─────────┘
        ▼
┌─────────────────┐
│ Stok Hareketi   │  → InventoryMovement (GoodsReceipt)
└─────────────────┘
```

---

## Durum Akışları

### PurchaseRequest.Status
```
Draft → Submitted → Approved → Converted (RFQ veya PO'ya dönüştü)
Draft → Cancelled
Submitted → Rejected
```

### RFQ.Status
```
Draft → Sent → Closed (deadline geçti/tüm yanıtlar geldi) → Evaluated
Draft → Cancelled
```

### PurchaseContract.Status
```
Draft → Active → Expired (bitiş tarihi geçti)
Active → Terminated (erken sonlandırma)
```

### PurchaseOrder.Status
```
Draft → Approved → PartiallyReceived → FullyReceived → Closed
Draft → Cancelled
Approved → Cancelled (teslim alınmamışsa)
```

---

## İş Kuralları

### Talep
- Talep oluşturulduğunda Draft, gönderildiğinde Submitted
- Onay yetkisi: Permission `Procurement.ApproveRequest`
- Onaylanan talep RFQ'ya veya doğrudan PO'ya dönüştürülebilir

### Teklif Toplama (RFQ)
- RFQ en az 1 tedarikçiye gönderilmeli (önerilir: min 3)
- Kapanış tarihi zorunlu
- Tedarikçi yanıt vermezse NoResponse olarak işaretlenir
- Tüm yanıtlar geldiğinde veya deadline geçtiğinde RFQ kapatılır

### Teklif Değerlendirme
- Kalem bazlı değerlendirme: aynı RFQ'da farklı kalemler farklı tedarikçilerden seçilebilir
- **Tercih sebebi zorunlu** (enum + serbest metin açıklama)
- Değerlendirme sonrası PO oluşturulabilir (seçilen tedarikçi bazında otomatik gruplama)

### Sözleşme
- Çerçeve sözleşme: belirli süre için geçerli fiyat/koşul anlaşması
- Sözleşme kapsamındaki ürünler için PO oluşturulurken sözleşme fiyatı otomatik uygulanır
- Sözleşme miktarları aşılırsa uyarı (engel değil)
- Süresi dolan sözleşme otomatik Expired (arka plan iş)
- Otomatik yenileme opsiyonu

### Satın Alma Siparişi
- PO'nun fiyat kaynağı açıkça belirtilir: `PriceSource` enum
  - **Quotation**: kazanan tekliften fiyat alınır, `QuotationResponseId` dolu
  - **Contract**: sözleşmeden fiyat alınır, `PurchaseContractId` dolu
  - **Manual**: fiyat manuel girilir (uyarı gösterilir: "Teklif/sözleşme referansı yok")
- PO satır fiyatı, ilgili kaynak (teklif satırı veya sözleşme satırı) ile eşleştirilir
- PO detayında fiyat kaynağı badge olarak görünür
- Onay yetkisi: Permission `Procurement.ApprovePO`
- Draft PO düzenlenebilir, onaylanan düzenlenemez
- İptal edilmiş PO'ya mal kabul yapılamaz

### Mal Kabul
- Onaylanmamış PO'ya mal kabul yapılamaz
- Kısmi teslim desteklenir
- Teslim miktarı sipariş miktarını aşamaz (%10 tolerans, SystemSetting'den)
- **Mal kabul otomatik InventoryMovement oluşturur** (DocumentType: GoodsReceipt)
- Lot / son kullanma tarihi mal kabul sırasında kaydedilir

---

## API Endpoint'leri

```
# ── Satın Alma Talebi ──
GET    /api/v1/purchase-requests           → sayfalı, AG Grid uyumlu
GET    /api/v1/purchase-requests/{id}      → detay
POST   /api/v1/purchase-requests           → 201 (Draft)
PUT    /api/v1/purchase-requests/{id}      → 200 (sadece Draft)
PUT    /api/v1/purchase-requests/{id}/submit  → Submitted
PUT    /api/v1/purchase-requests/{id}/approve → Approved
PUT    /api/v1/purchase-requests/{id}/reject  → Rejected
POST   /api/v1/purchase-requests/{id}/convert-to-rfq → RFQ oluştur → 201
POST   /api/v1/purchase-requests/{id}/convert-to-po  → direkt PO oluştur → 201

# ── Teklif Talebi (RFQ) ──
GET    /api/v1/rfqs                        → sayfalı, AG Grid uyumlu
GET    /api/v1/rfqs/{id}                   → detay (line, supplier, response dahil)
POST   /api/v1/rfqs                        → 201 (Draft)
PUT    /api/v1/rfqs/{id}                   → 200 (sadece Draft)
PUT    /api/v1/rfqs/{id}/send              → tedarikçilere gönder → Sent
PUT    /api/v1/rfqs/{id}/close             → Closed

# ── Tedarikçi Teklifleri ──
POST   /api/v1/rfqs/{id}/suppliers/{supplierId}/response → teklif yanıtı kaydet → 201
PUT    /api/v1/quotation-responses/{id}    → teklif güncelle → 200
GET    /api/v1/rfqs/{id}/comparison        → yan yana karşılaştırma verisi (tüm teklifler)

# ── Teklif Değerlendirme ──
POST   /api/v1/rfqs/{id}/evaluate          → değerlendirme kaydet → 201
GET    /api/v1/rfqs/{id}/evaluation        → değerlendirme detayı
POST   /api/v1/rfqs/{id}/create-po-from-evaluation → kazanan tekliflerden PO oluştur → 201

# ── Sözleşme ──
GET    /api/v1/purchase-contracts          → sayfalı, AG Grid uyumlu
GET    /api/v1/purchase-contracts/{id}     → detay (line dahil)
POST   /api/v1/purchase-contracts          → 201 (Draft)
PUT    /api/v1/purchase-contracts/{id}     → 200
PUT    /api/v1/purchase-contracts/{id}/activate  → Active
PUT    /api/v1/purchase-contracts/{id}/terminate → Terminated
GET    /api/v1/purchase-contracts/lookup   → Select2: { id, contractNumber, supplierName }
GET    /api/v1/purchase-contracts/{id}/lines/lookup → Select2: { id, productName, agreedPrice }

# ── Satın Alma Siparişi ──
GET    /api/v1/purchase-orders             → sayfalı, AG Grid uyumlu (status, priceSource filtre)
GET    /api/v1/purchase-orders/{id}        → detay (line, receipt geçmişi, fiyat kaynağı bilgisi)
POST   /api/v1/purchase-orders             → 201 (Draft)
PUT    /api/v1/purchase-orders/{id}        → 200 (sadece Draft)
DELETE /api/v1/purchase-orders/{id}        → soft delete → 204 (sadece Draft)
PUT    /api/v1/purchase-orders/{id}/approve → Approved
PUT    /api/v1/purchase-orders/{id}/cancel  → Cancelled
GET    /api/v1/purchase-orders/lookup      → Select2: { id, orderNumber, supplierName, status }

# ── Mal Kabul ──
GET    /api/v1/purchase-orders/{id}/receipts    → PO'ya ait mal kabuller
POST   /api/v1/purchase-orders/{id}/receipts    → IGoodsReceiptService.CreateAsync() → 201
GET    /api/v1/goods-receipts/{id}              → detay
```

---

## Admin Panel Ekranları

### Satın Alma Talebi
- **Talep listesi**: AG Grid (no, talep eden, öncelik badge, durum badge, tarih)
- **Talep formu**: ürün ekleme (Select2 async + AG Grid inline), öncelik seçimi, notlar

### Teklif Talebi (RFQ)
- **RFQ listesi**: AG Grid (no, başlık, tedarikçi sayısı, yanıt durumu, deadline)
- **RFQ oluşturma**: talepten otomatik doldurma, tedarikçi seçimi (Select2 multi), kalem düzenleme
- **Teklif karşılaştırma ekranı**:
  - Üstte kalem listesi
  - Her kalem için tedarikçi teklifleri yan yana (AG Grid pivot/karşılaştırma görünümü)
  - Sütunlar: Tedarikçi Adı | Birim Fiyat | Teslim Süresi | Vade | Toplam
  - **En düşük fiyat yeşil vurgu**, en yüksek kırmızı vurgu
  - Tercih seçimi: radio button + sebep dropdown (Select2) + açıklama metin alanı

### Sözleşme
- **Sözleşme listesi**: AG Grid (no, tedarikçi, başlangıç-bitiş, durum badge)
- **Sözleşme formu**: tedarikçi (Select2), tarih aralığı, kalem ekleme (ürün Select2 + fiyat + miktar)

### Satın Alma Siparişi
- **PO listesi**: AG Grid (no, tedarikçi, depo, durum badge, **fiyat kaynağı badge**, tarih, tutar)
  - Fiyat kaynağı badge: 🟢 Teklif Bazlı | 🔵 Sözleşme Bazlı | 🟡 Manuel
- **PO oluşturma**: çok adımlı wizard
  - Adım 1: Kaynak seçimi → "Tekliften Oluştur" / "Sözleşmeden Oluştur" / "Manuel"
  - Adım 2: Tedarikçi (Select2 async) + hedef depo (Select2)
  - Adım 3: Kalemler (AG Grid inline: ürün, miktar, fiyat — kaynak varsa fiyat otomatik, readonly)
  - Adım 4: Özet + fiyat kaynağı gösterimi + onaya gönder
- **PO detay**:
  - Durum akışı timeline
  - **Fiyat kaynağı bilgi kartı**: "Bu sipariş RFQ-20260005 numaralı teklife dayalıdır" veya "SC-20260003 numaralı sözleşmeye bağlıdır"
  - Teklif karşılaştırmasına link (varsa)
  - Kalem tablosu + fiyat kaynağı referansı (satır bazlı)
  - Mal kabul geçmişi

### Mal Kabul
- **Mal kabul formu**: PO seçimi → kalem bazlı miktar girişi + lot/SKT (AG Grid inline)

---

## Bağımlılıklar
- **Identity** → yetki kontrolü (Procurement.ApproveRequest, Procurement.ApprovePO)
- **Catalog** → ürün bilgisi, varyant, birim
- **Supplier** → tedarikçi bilgisi
- **Warehouse** → hedef depo/lokasyon
- **Inventory** → `IInventoryService.CreateMovementAsync()` — mal kabul stok hareketi
- **Finance** → `IFinanceService.CreateCurrentAccountTransactionAsync()` — fatura → tedarikçi cari borç
- **SystemAudit** → SystemSetting (tolerans % vb.)

---

## Kabul Kriterleri

### Talep
- [ ] PR oluşturma ve durum akışı çalışıyor (Draft→Submitted→Approved→Converted)
- [ ] Onay yetkisi permission kontrolü

### Teklif
- [ ] RFQ oluşturma, tedarikçilere gönderme çalışıyor
- [ ] Tedarikçi teklif yanıtı kaydedilebiliyor
- [ ] Teklif karşılaştırma endpoint'i tüm teklifleri yan yana dönüyor
- [ ] Kalem bazlı tercih + sebep kaydedilebiliyor
- [ ] Değerlendirmeden PO otomatik oluşturulabiliyor

### Sözleşme
- [ ] Sözleşme CRUD çalışıyor
- [ ] Sözleşme fiyatı PO'ya otomatik uygulanıyor
- [ ] Süresi dolan sözleşme Expired oluyor
- [ ] Sözleşme miktarı aşım uyarısı

### Sipariş
- [ ] PO'da PriceSource doğru kaydediliyor (Quotation/Contract/Manual)
- [ ] PO satırlarında fiyat kaynağı referansı (teklif satırı veya sözleşme satırı)
- [ ] Draft olmayan PO düzenlenemiyor
- [ ] İptal edilmiş PO teslim alınamıyor

### Mal Kabul
- [ ] Kısmi teslim → PartiallyReceived, tam → FullyReceived
- [ ] Mal kabul → InventoryMovement otomatik oluşuyor
- [ ] Teslim miktarı tolerans dahil kontrol ediliyor
- [ ] Lot/SKT kaydediliyor

### Genel
- [ ] Birim ve entegrasyon testleri geçiyor
- [ ] Select2 lookup endpoint'leri çalışıyor
- [ ] AG Grid tablo'lar server-side pagination ile çalışıyor
