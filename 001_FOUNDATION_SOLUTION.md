# 001_FOUNDATION_SOLUTION

## Kapsam
Üretim başlangıç çözüm iskeletini oluştur. İş modüllerini henüz uygulama.

## Projeler
- ERP.API — web host, middleware, controller routing
- ERP.Application — Service'ler, DTO'lar, interface'ler
- ERP.Domain — entity'ler, value object'ler, domain event'ler
- ERP.Infrastructure — Redis, email, dış servisler
- ERP.Persistence — EF Core DbContext, migration, repository
- ERP.Shared — ortak helper, extension, sabitler
- ERP.UnitTests
- ERP.IntegrationTests

## Dahil Edilecekler

### Temel Altyapı
- DI registrasyon yapısı (her modül kendi `ServiceCollectionExtensions` dosyası)
- `BaseEntity`: Id (Guid), CreatedAt, CreatedBy, UpdatedAt, UpdatedBy
- `ISoftDeletable`: IsDeleted, DeletedAt, DeletedBy
- `IAuditable` interface
- Global query filter: soft delete otomatik filtreleme

### Middleware Pipeline
- Global exception middleware → ProblemDetails formatında hata yanıtı
- Correlation ID middleware → `X-Correlation-Id` header, Serilog'a bağlama
- Request logging middleware → method, path, status, duration
- Response envelope middleware → `{ success, data, errors, meta }`

### Veritabanı
- PostgreSQL DbContext yapısı
- `SaveChangesInterceptor`: audit alanlarını otomatik doldur
- Concurrency token: `xmin` (PostgreSQL system column)
- Migration klasör yapısı

### Kimlik Doğrulama
- JWT token oluşturma/doğrulama altyapısı (henüz Identity modülü değil)
- `ICurrentUserService` interface

### Loglama
- Serilog: console + file + seq (yapılandırılabilir)
- Enricher: CorrelationId, UserId, MachineName

### Diğer
- Health check endpoint: `/health`
- API versiyonlama: `/api/v1/`
- Swagger/OpenAPI yapılandırması
- Redis bağlantı yapısı (henüz kullanım yok)
- Validation + logging + transaction altyapısı (FluentValidation middleware, action filter)

### Modül Klasör Yapısı
Her modül için boş klasör yapısı oluştur:
```
Features/{ModuleName}/
  ├── Domain/Entities/
  ├── Application/Services/
  ├── Application/DTOs/
  ├── Application/Validators/
  ├── Application/Interfaces/
  ├── Application/Mappings/
  ├── Infrastructure/
  ├── Persistence/Configurations/
  └── API/Controllers/
```
Modüller: Identity, Catalog, Supplier, Warehouse, Store, Inventory, Procurement, Transfer, Sales, Pricing, Reporting, Counting, Waste, Finance, Integration, SystemAudit

## Kabul Kriterleri
- [ ] Solution derlenir (build success)
- [ ] Health endpoint 200 döner
- [ ] Swagger UI açılır
- [ ] DbContext migration oluşturulabilir
- [ ] Exception middleware ProblemDetails döner (test ile kanıtla)
- [ ] Correlation ID response header'da görünür
- [ ] FluentValidation middleware çalışır (geçersiz request → ValidationException)
- [ ] Audit interceptor CreatedAt/UpdatedAt doldurur (test ile kanıtla)
- [ ] Soft delete query filter çalışır (test ile kanıtla)
