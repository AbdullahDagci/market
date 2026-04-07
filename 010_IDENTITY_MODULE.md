# 010_IDENTITY_MODULE

## Kapsam
Identity modülünü uçtan uca uygula: kullanıcı yönetimi, kimlik doğrulama, rol/yetki sistemi.

## Entity'ler
- **User**: Email, PasswordHash, FullName, Phone, IsActive, LastLoginAt
- **Role**: Name, Description, IsSystem
- **Permission**: Code, Name, Module, Description
- **UserRole**: UserId, RoleId
- **RolePermission**: RoleId, PermissionId
- **RefreshToken**: Token, ExpiresAt, CreatedByIp, RevokedAt, RevokedByIp, ReplacedByToken
- **UserStoreScope**: UserId, StoreId (kullanıcının erişebildiği mağazalar)
- **UserWarehouseScope**: UserId, WarehouseId (kullanıcının erişebildiği depolar)

## İş Kuralları
- Email benzersiz olmalı (case-insensitive)
- Şifre min 8 karakter, en az 1 büyük, 1 küçük, 1 rakam
- Şifre BCrypt ile hash'lenir
- JWT access token süresi: 15 dakika
- Refresh token süresi: 7 gün, tek kullanımlık (rotation)
- Refresh token çalınma tespiti: revoke edilmiş token tekrar kullanılırsa tüm token ailesi iptal
- Sistem rolleri (Admin, WarehouseManager, StoreManager, Cashier) silinemez
- Kullanıcı deaktive edildiğinde aktif token'ları iptal edilir
- Kullanıcının scope'u yoksa tüm lokasyonlara erişir (sadece Admin için geçerli)
- Store scope'u olan kullanıcı sadece kendi mağazalarının verisini görür

## API Endpoint'leri
```
POST   /api/v1/auth/login          → IAuthService.LoginAsync() → { accessToken, refreshToken, user }
POST   /api/v1/auth/refresh         → IAuthService.RefreshTokenAsync() → { accessToken, refreshToken }
POST   /api/v1/auth/revoke          → IAuthService.RevokeTokenAsync() → 204
POST   /api/v1/auth/change-password → IAuthService.ChangePasswordAsync() → 204

GET    /api/v1/users                → IUserService.GetPagedAsync() (sayfalı, filtrelenebilir)
GET    /api/v1/users/{id}           → IUserService.GetByIdAsync()
POST   /api/v1/users                → IUserService.CreateAsync() → 201
PUT    /api/v1/users/{id}           → IUserService.UpdateAsync() → 200
DELETE /api/v1/users/{id}           → soft delete → 204
PUT    /api/v1/users/{id}/activate  → IUserService.ActivateAsync() → 204
PUT    /api/v1/users/{id}/deactivate→ IUserService.DeactivateAsync() → 204
PUT    /api/v1/users/{id}/scopes    → IUserService.UpdateScopesAsync() → 204

GET    /api/v1/roles                → IRoleService.GetAllAsync()
POST   /api/v1/roles                → IRoleService.CreateAsync() → 201
PUT    /api/v1/roles/{id}           → IRoleService.UpdateAsync() → 200
DELETE /api/v1/roles/{id}           → 204 (sistem rolü silinemez)
PUT    /api/v1/roles/{id}/permissions → IRoleService.AssignPermissionsAsync() → 204

GET    /api/v1/permissions          → IPermissionService.GetGroupedAsync() (modüle göre gruplu)
```

## Vekalet (Delegation) Sistemi

### Entity'ler
- **UserDelegation**: DelegatorUserId (vekalet veren), DelegateUserId (vekil), StartDate, EndDate, Reason, Status (enum: Active, Expired, Revoked), CreatedBy, RevokedAt, RevokedBy
- **UserDelegationRole**: UserDelegationId, RoleId (devredilen roller)

### İş Kuralları
- Vekalet tarih aralıklı tanımlanır (başlangıç-bitiş)
- Vekalet veren kişinin sahip olduğu rollerden seçim yapılır (kendi yetkisinden fazlası verilemez)
- Aynı kullanıcıya aynı anda birden fazla aktif vekalet verilebilir (farklı vekalet verenlerden)
- EndDate geçtiğinde vekalet otomatik Expired olur (arka plan iş ile veya login anında kontrol)
- Vekalet veren veya Sistem Yöneticisi vekalet'i erken sonlandırabilir (Revoke)
- Vekil kullanıcı giriş yaptığında kendi rolleri + vekalet rolleri birleştirilir
- Vekalet işlemleri AuditLog'da kayıt altında tutulur
- Vekalet verilirken vekile bildirim gönderilir (Notification)

### Kullanım Senaryoları
- Şube müdürü izne çıkıyor → müdür yardımcısına 7 günlük vekalet
- Satın alma uzmanı hastalık izni → başka bir uzmana vekalet
- Bölge müdürü tatilde → geçici bölge müdürü ataması

### API Endpoint'leri
```
GET    /api/v1/delegations              → aktif vekaletleri listele (sayfalı, AG Grid)
GET    /api/v1/delegations/{id}         → vekalet detay
POST   /api/v1/delegations              → vekalet oluştur → 201
PUT    /api/v1/delegations/{id}/revoke  → vekaleti iptal et → 204
GET    /api/v1/delegations/my-delegations → bana verilen aktif vekaletler
GET    /api/v1/delegations/my-given     → benim verdiğim vekaletler
```

---

## Bölge Müdürü Rolü

### Tanım
- Birden fazla şubeye atanabilen üst yönetici rolü
- UserStoreScope ile birden fazla şubeye bağlanır
- Atanmış şubelerin tüm verilerini (satış, stok, transfer, rapor) görebilir
- Şubeler arası transfer onaylama yetkisine sahip
- Atanmış şubelerin kullanıcılarını yönetebilir

### Sistem Rolü Güncelleme
- Mevcut sistem rolleri: Admin, WarehouseManager, StoreManager, Cashier
- Eklenen: **RegionalManager** (Bölge Müdürü), **AssistantStoreManager** (Şube Müdür Yardımcısı)
- Bu roller de silinemez (IsSystem=true)

### Yetki Kapsamı
```
RegionalManager:
  - Store.* (atanmış şubeler)
  - Transfer.Approve
  - Transfer.ViewAll (atanmış şubeler arası)
  - Reporting.* (atanmış şubeler)
  - Counting.Approve (atanmış şubeler)
  - Waste.Approve (atanmış şubeler)
  - User.View (atanmış şube kullanıcıları)

AssistantStoreManager:
  - Store.* (kendi şubesi)
  - Transfer.Create, Transfer.View
  - Counting.Create, Counting.Execute
  - Waste.Create
  - Sales.ViewReports
  - Inventory.View
```

---

## Modüller Arası Bağımlılık
- Bağımlılık yok (ilk modül)
- Diğer modüller `ICurrentUserService` üzerinden userId, roller, scope bilgisine erişir
- Vekalet aktifse `ICurrentUserService.GetEffectiveRoles()` vekalet rollerini de içerir

## Kabul Kriterleri
- [ ] Login başarılı → JWT + refresh token dönüyor
- [ ] Geçersiz şifre → 401
- [ ] Refresh token rotation çalışıyor
- [ ] Çalınmış token tespiti → tüm aile iptal
- [ ] RBAC: yetkisiz endpoint → 403
- [ ] Store scope: kullanıcı sadece kendi mağaza verisini görüyor
- [ ] Sistem rolü silinemiyor
- [ ] Kullanıcı deaktive → token'lar iptal
- [ ] Birim ve entegrasyon testleri geçiyor

### Vekalet
- [ ] Vekalet oluşturma (tarih aralığı + rol seçimi)
- [ ] Vekil giriş yaptığında birleşik roller aktif
- [ ] Vekalet süresi dolunca otomatik Expired
- [ ] Vekalet veren kendi yetkisinden fazlasını veremez
- [ ] Vekalet iptal (Revoke) çalışıyor
- [ ] Vekalet bildirimi gönderiliyor

### Bölge Müdürü / Müdür Yardımcısı
- [ ] RegionalManager birden fazla şubeyi görebiliyor
- [ ] AssistantStoreManager kendi şubesinde yetkilendiriliyor
- [ ] Şube değiştirme (scope switching) çalışıyor
