# 160_SYSTEM_AUDIT_MODULE

## Kapsam
Sistem / Denetim modülünü uygula: audit log, bildirim sistemi (SignalR), arka plan iş, sistem ayarları, referans veriler.

## Entity'ler

### Audit
- **AuditLog**: EntityName, EntityId, Action (Create/Update/Delete), OldValues (JSON), NewValues (JSON), UserId, Timestamp, IpAddress, CorrelationId

### Bildirim Sistemi
- **Notification**: UserId, Title, Message, NotificationType (enum: StockAlert, PurchaseApproval, TransferPending, ExpiryWarning, ReorderSuggestion, DiscrepancyOpen, SystemMessage), Severity (enum: Info, Warning, Critical), ReferenceEntity (nullable — örn: "StockAlert"), ReferenceId (nullable), IsRead, ReadAt, CreatedAt
- **NotificationPreference**: UserId, NotificationType, IsEnabled, EmailEnabled, PushEnabled

### Arka Plan İşler
- **BackgroundJob**: JobName, Description, Status (Pending, Running, Completed, Failed), StartedAt, CompletedAt, ErrorMessage, CronExpression, LastRunAt, NextRunAt

### Sistem Ayarları
- **SystemSetting**: Key, Value, Description, DataType (String, Int, Decimal, Bool, Json), IsPublic, Category (enum: General, Inventory, Sales, Procurement, Pricing, Finance)
  - Önemli ayarlar:
    - `Procurement.ReceiptTolerancePercent` = 10
    - `Inventory.NegativeStockDefault` = false
    - `Inventory.DefaultCostingMethod` = WeightedAverage
    - `Inventory.TransitAlertDays` = 7
    - `Inventory.SlowMovingDays` = 90
    - `Sales.LoyaltyPointRate` = 0.01 (satış tutarının %1'i puan)
    - `Sales.LoyaltyPointValue` = 0.10 (1 puan = 0.10₺)
    - `Waste.ApprovalThreshold` = 500
    - `Pricing.ManualDiscountMaxPercent` = 15
    - `System.OpeningStockEnabled` = false

### Referans Veriler
- **Address**: il, ilçe verileri (seed data)
- **Currency**: Code, Name, Symbol (varsayılan: TRY)
- **ExchangeRate**: CurrencyCode, Rate, EffectiveDate

## SignalR Hub
- Hub endpoint: `/hubs/notifications`
- Kullanıcı bağlantısı: JWT token ile authenticate
- Gerçek zamanlı bildirim: yeni notification oluştuğunda ilgili kullanıcıya push
- Tetikleyiciler (domain event → notification):
  - **StockAlert** oluştuğunda → ilgili depo/mağaza yöneticisine
  - **PO onay bekliyor** → onay yetkisi olan kullanıcılara
  - **Transfer teslim bekliyor** → hedef mağaza yöneticisine
  - **SKT uyarısı** → ilgili lokasyon yöneticisine
  - **Tutarsızlık açıldı** → depo yöneticisine
  - **Yenileme önerisi** → satın alma yetkilisine

## İş Kuralları
- AuditLog otomatik: EF SaveChanges interceptor ile entity değişikliklerini yakala
- Hassas alanlar maskelenir (PasswordHash, Token vb.)
- SystemSetting değişikliği de audit logda
- Bildirim tercihi: kullanıcı hangi bildirimleri almak istediğini seçer
- Okunmamış bildirim sayısı: topbar'da badge olarak gösterilir
- Arka plan işler listesi ve manuel tetikleme (admin yetkili)

## API Endpoint'leri
```
# ── Audit Log ──
GET /api/v1/audit-logs                          → sayfalı, AG Grid (entity, user, tarih filtre)
GET /api/v1/audit-logs/{entityName}/{entityId}  → belirli kayıt geçmişi

# ── Bildirimler ──
GET  /api/v1/notifications                      → sayfalı (isRead filtre)
GET  /api/v1/notifications/unread-count         → okunmamış sayı (topbar badge)
PUT  /api/v1/notifications/{id}/read            → okundu işaretle
PUT  /api/v1/notifications/read-all             → tümünü okundu işaretle
GET  /api/v1/notifications/preferences          → kullanıcı tercihleri
PUT  /api/v1/notifications/preferences          → tercihleri güncelle

# ── Sistem Ayarları ──
GET  /api/v1/system-settings                    → tüm ayarlar (category filtre)
PUT  /api/v1/system-settings/{key}              → güncelle (admin yetkili)
GET  /api/v1/system-settings/{key}              → tekil ayar

# ── Arka Plan İşler ──
GET  /api/v1/background-jobs                    → iş listesi
POST /api/v1/background-jobs/{id}/trigger       → manuel tetikle

# ── Referans Veri ──
GET  /api/v1/addresses/cities                   → il listesi
GET  /api/v1/addresses/districts                → ?cityId → ilçe listesi (Select2)
GET  /api/v1/currencies                         → para birimi listesi
GET  /api/v1/exchange-rates                     → güncel kurlar
```

## Kabul Kriterleri
- [ ] Audit log interceptor çalışıyor, hassas alanlar maskelenmiş
- [ ] Bildirim oluşturuluyor (domain event → notification)
- [ ] SignalR hub çalışıyor (gerçek zamanlı push)
- [ ] Okunmamış bildirim sayısı doğru
- [ ] Bildirim tercihleri çalışıyor
- [ ] SystemSetting CRUD çalışıyor, kategori filtreleme
- [ ] Arka plan iş listesi ve manuel tetikleme
- [ ] İl/ilçe Select2 lookup çalışıyor
- [ ] Testler geçiyor
