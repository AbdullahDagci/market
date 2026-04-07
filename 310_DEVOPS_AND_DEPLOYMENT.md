# 310_DEVOPS_AND_DEPLOYMENT

## Kapsam
Dağıtım / DevOps varlıklarını oluştur.

## Dahil Edilecekler

### Docker
- **Backend Dockerfile**: multi-stage build (restore → build → publish → runtime)
- **Admin Frontend Dockerfile**: build stage (npm ci → build) + nginx runtime
- **POS Frontend Dockerfile**: ayrı build + nginx
- **docker-compose.yml** (geliştirme):
  - api (backend)
  - admin (frontend)
  - pos (frontend)
  - postgres (veritabanı + volume)
  - redis (cache)
  - seq (log viewer, opsiyonel)

### CI/CD Pipeline (GitHub Actions)
```
1. Build + Test
   - dotnet restore → build → test
   - npm ci → lint → test → build (admin + pos)
2. Docker Build + Push
3. Deploy (staging → production)
```

### Veritabanı Migration
- EF Core migration: `dotnet ef migrations add` → `dotnet ef database update`
- CI'da otomatik migration (staging)
- Production: migration script review + manual approve
- Rollback stratejisi: down migration hazır

### Ortam Yönetimi
- `appsettings.json` → base
- `appsettings.Development.json` → geliştirme
- `appsettings.Staging.json` → staging
- `appsettings.Production.json` → üretim
- Hassas değerler: environment variable veya secret manager

### Secrets
- JWT secret, DB connection string, Redis connection → environment variable
- Hiçbir secret Git'e commit'lenmez
- `.env.example` dosyası şablon olarak

### Rollback
- Docker image tag'leme: `v1.0.0`, `latest`
- Önceki image'a dönüş stratejisi
- DB migration down stratejisi

## Kabul Kriterleri
- [ ] `docker-compose up` ile tüm sistem ayağa kalkıyor
- [ ] CI pipeline: build + test + docker build çalışıyor
- [ ] Migration stratejisi belgelenmiş
- [ ] Secret'lar environment variable'dan okunuyor
- [ ] Rollback prosedürü tanımlı
