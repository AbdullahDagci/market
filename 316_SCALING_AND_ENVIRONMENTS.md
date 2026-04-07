# 316 - Ölçeklendirme ve Ortam Yönetimi

> **Proje:** Perakende ERP + POS Sistemi
> **Kapsam:** 1 Merkez Depo, 14 Mağaza (Türkiye)
> **Teknoloji:** ASP.NET Core 8, PostgreSQL, Redis, Docker, React, Nginx

---

## 1. Ortam Tanımları

### 1.1 Ortam Genel Görünümü

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Development   │───>│     Staging      │───>│   Production    │
│   (Yerel)       │    │   (Test)         │    │   (Canlı)       │
│                 │    │                  │    │                 │
│ Geliştirici PC  │    │ Test Sunucusu    │    │ Prod Sunucuları │
│ Docker Compose  │    │ Docker Compose   │    │ Docker Swarm /  │
│ PostgreSQL Dev  │    │ PostgreSQL Test  │    │ Kubernetes      │
│ Redis Dev       │    │ Redis Test       │    │ PostgreSQL HA   │
│ React Dev Server│    │ Nginx + React    │    │ Redis Cluster   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 1.2 Development (Yerel Geliştirme Ortamı)

**Amaç:** Geliştiricilerin yerel makinelerinde hızlı geliştirme ve birim test yapması.

**Yapılandırma:**

```yaml
# docker-compose.dev.yml
version: '3.8'
services:
  api:
    build:
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - "5000:5000"
      - "5001:5001"  # HTTPS
    environment:
      - ASPNETCORE_ENVIRONMENT=Development
      - ConnectionStrings__DefaultConnection=Host=db;Database=market_dev;Username=dev;Password=dev123
      - Redis__ConnectionString=redis:6379
      - Logging__LogLevel__Default=Debug
    volumes:
      - ./src:/app/src  # Hot reload
    depends_on:
      - db
      - redis

  db:
    image: postgres:16
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=market_dev
      - POSTGRES_USER=dev
      - POSTGRES_PASSWORD=dev123
    volumes:
      - pgdata_dev:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  web:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:5000
    volumes:
      - ./frontend/src:/app/src  # Hot reload

volumes:
  pgdata_dev:
```

**Dev ortam özellikleri:**
- Hot reload aktif (hem API hem frontend)
- Detaylı loglama (Debug seviyesi)
- Swagger UI açık
- CORS tüm origin'lere açık
- Seed data otomatik yüklenir
- SSL zorunlu değil
- Rate limiting kapalı

### 1.3 Staging (Test Ortamı)

**Amaç:** Production'a en yakın ortamda entegrasyon testi, UAT ve performans testi yapılması.

**Yapılandırma:**

```yaml
# docker-compose.staging.yml
version: '3.8'
services:
  api:
    image: registry.example.com/market-api:${TAG}
    deploy:
      replicas: 2
    environment:
      - ASPNETCORE_ENVIRONMENT=Staging
      - ConnectionStrings__DefaultConnection=Host=db;Database=market_staging;Username=staging;Password=${DB_PASSWORD}
      - Redis__ConnectionString=redis:6379,password=${REDIS_PASSWORD}
      - Logging__LogLevel__Default=Information
      - Serilog__WriteTo__Seq__ServerUrl=http://seq:5341

  db:
    image: postgres:16
    environment:
      - POSTGRES_DB=market_staging
      - POSTGRES_USER=staging
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - pgdata_staging:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}

  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx/staging.conf:/etc/nginx/conf.d/default.conf
      - ./certs/staging:/etc/nginx/certs

  seq:
    image: datalust/seq:latest
    ports:
      - "5341:5341"
      - "8081:80"

volumes:
  pgdata_staging:
```

**Staging ortam özellikleri:**
- Production ile aynı Docker image'lar
- 2 API replikası (load balancing testi için)
- SSL zorunlu
- Swagger UI açık (IP kısıtlamalı)
- Gerçek boyuta yakın test verileri
- Rate limiting aktif
- Yapısal loglama (Seq)
- Her deploy öncesi otomatik smoke test

### 1.4 Production (Canlı Ortam)

**Amaç:** Gerçek kullanıcıların eriştiği, yüksek erişilebilirlik ve performans gerektiren ortam.

**Yapılandırma:**

```yaml
# docker-compose.prod.yml
version: '3.8'
services:
  api:
    image: registry.example.com/market-api:${TAG}
    deploy:
      replicas: 3
      resources:
        limits:
          cpus: '2.0'
          memory: 4G
        reservations:
          cpus: '1.0'
          memory: 2G
      restart_policy:
        condition: any
        delay: 5s
        max_attempts: 3
      update_config:
        parallelism: 1
        delay: 30s
        order: start-first
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__DefaultConnection=${DB_CONNECTION_STRING}
      - Redis__ConnectionString=${REDIS_CONNECTION_STRING}
      - Logging__LogLevel__Default=Warning
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    deploy:
      replicas: 2
```

**Production ortam özellikleri:**
- Minimum 3 API replikası
- Kaynak limitleri tanımlı (CPU, RAM)
- Health check aktif
- Swagger UI kapalı
- SSL zorunlu (TLS 1.2+)
- Rate limiting aktif ve sıkı
- Loglama: Warning ve üstü
- CORS yalnızca belirli domain'ler
- Otomatik restart politikası
- Rolling update stratejisi

### 1.5 Ortamlar Arası Yapılandırma Farkları Özet Tablosu

| Yapılandırma | Development | Staging | Production |
|-------------|-------------|---------|------------|
| **API Replika** | 1 | 2 | 3+ |
| **DB Replika** | 1 | 1 | 1 primary + 1 read replica |
| **Redis** | Standalone | Standalone + şifre | Sentinel / Cluster |
| **SSL** | Opsiyonel | Zorunlu (self-signed) | Zorunlu (CA sertifika) |
| **Log Seviyesi** | Debug | Information | Warning |
| **Swagger** | Açık | Açık (IP kısıtlı) | Kapalı |
| **CORS** | * (tümü) | Belirli IP'ler | Belirli domain'ler |
| **Rate Limiting** | Kapalı | Aktif (gevşek) | Aktif (sıkı) |
| **Seed Data** | Otomatik | Manuel / Script | Yok |
| **Backup** | Yok | Günlük | Saatlik + günlük + haftalık |
| **Monitoring** | Yok | Temel | Tam (Prometheus + Grafana) |
| **Feature Flags** | Tümü açık | Test senaryolarına göre | Kontrollü açılış |

---

## 2. Deployment Pipeline

### 2.1 Pipeline Genel Akışı

```
Geliştirici
    |
    v
[Feature Branch] ──> [Pull Request] ──> [Code Review]
                           |
                           v
                     [CI Build + Test]
                           |
                      Onay (Approve)
                           |
                           v
                     [Merge to main]
                           |
                           v
                     [CI: Build Docker Image]
                           |
                           v
                     [Push to Registry]
                           |
                     ┌─────┴─────┐
                     v           v
              [Staging Deploy]  (otomatik)
                     |
                     v
              [Smoke Test]  (otomatik)
                     |
                     v
              [UAT / Manuel Test]  (manuel)
                     |
                Onay (Release Manager)
                     |
                     v
              [Production Deploy]  (manuel tetikleme)
                     |
                     v
              [Post-deploy Validation]
                     |
                     v
                   TAMAMLANDI
```

### 2.2 CI/CD Yapılandırması

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'

      - name: Restore dependencies
        run: dotnet restore

      - name: Build
        run: dotnet build --no-restore --configuration Release

      - name: Unit Tests
        run: dotnet test --no-build --configuration Release --filter "Category=Unit"

      - name: Integration Tests
        run: dotnet test --no-build --configuration Release --filter "Category=Integration"
        env:
          ConnectionStrings__DefaultConnection: "Host=localhost;Database=test;..."

      - name: Code Coverage
        run: dotnet test --collect:"XPlat Code Coverage" --results-directory ./coverage

      - name: SonarQube Analysis
        run: dotnet sonarscanner begin /k:"market-erp" && dotnet build && dotnet sonarscanner end

  build-docker:
    needs: build-and-test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Build and Push API Image
        run: |
          docker build -t registry.example.com/market-api:${{ github.sha }} .
          docker push registry.example.com/market-api:${{ github.sha }}
          docker tag registry.example.com/market-api:${{ github.sha }} registry.example.com/market-api:latest
          docker push registry.example.com/market-api:latest

      - name: Build and Push Web Image
        run: |
          docker build -t registry.example.com/market-web:${{ github.sha }} ./frontend
          docker push registry.example.com/market-web:${{ github.sha }}

  deploy-staging:
    needs: build-docker
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - name: Deploy to Staging
        run: |
          ssh staging-server "cd /opt/market && \
            TAG=${{ github.sha }} docker-compose -f docker-compose.staging.yml pull && \
            TAG=${{ github.sha }} docker-compose -f docker-compose.staging.yml up -d"

      - name: Run DB Migrations
        run: |
          ssh staging-server "docker exec market-api dotnet ef database update"

      - name: Smoke Test
        run: |
          sleep 30
          curl -f https://staging.market.example.com/health || exit 1
          curl -f https://staging.market.example.com/api/health/ready || exit 1

      - name: Integration Smoke Tests
        run: |
          cd tests && dotnet test --filter "Category=Smoke" \
            --environment "API_URL=https://staging.market.example.com"

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production  # Manuel onay gerektirir
    steps:
      - name: Deploy to Production (Blue-Green)
        run: |
          # Yeni sürümü "green" ortamına deploy et
          ssh prod-server "TAG=${{ github.sha }} ./scripts/deploy-green.sh"

      - name: Health Check (Green)
        run: |
          curl -f https://green.market.example.com/health || exit 1

      - name: Switch Traffic to Green
        run: |
          ssh prod-server "./scripts/switch-to-green.sh"

      - name: Post-deploy Validation
        run: |
          curl -f https://market.example.com/health || exit 1
          cd tests && dotnet test --filter "Category=Smoke" \
            --environment "API_URL=https://market.example.com"
```

### 2.3 Blue-Green Deployment

```
                     Nginx (Load Balancer)
                            |
                    ┌───────┴───────┐
                    |               |
              ┌─────┴─────┐   ┌─────┴─────┐
              │   BLUE     │   │   GREEN    │
              │  (Aktif)   │   │  (Yeni)    │
              │            │   │            │
              │ API v1.2.0 │   │ API v1.3.0 │
              │ Web v1.2.0 │   │ Web v1.3.0 │
              └────────────┘   └────────────┘
                    |               |
                    └───────┬───────┘
                            |
                     PostgreSQL (ortak)
                     Redis (ortak)
```

**Blue-Green geçiş süreci:**

1. **Hazırlık:** Green ortamına yeni sürüm deploy edilir
2. **Doğrulama:** Green ortamı health check ve smoke test'ten geçer
3. **Geçiş:** Nginx upstream yapılandırması Green'e yönlendirilir
4. **Gözlem:** 15 dakika boyunca metrikler izlenir
5. **Onay:** Sorun yoksa Blue ortamı kapatılır
6. **Rollback:** Sorun varsa Nginx tekrar Blue'ya yönlendirilir (anlık)

```nginx
# /etc/nginx/conf.d/upstream.conf

# Aktif ortam (blue veya green)
upstream api_backend {
    # Blue (mevcut)
    # server blue-api-1:5000;
    # server blue-api-2:5000;
    # server blue-api-3:5000;

    # Green (yeni) - geçiş anında yorumlar değiştirilir
    server green-api-1:5000;
    server green-api-2:5000;
    server green-api-3:5000;
}
```

### 2.4 Canary Release Stratejisi

Büyük veya riskli değişikliklerde canary release kullanılır:

```
               Nginx (Weighted Routing)
                        |
              ┌─────────┴─────────┐
              |                   |
         %90 trafik          %10 trafik
              |                   |
        ┌─────┴─────┐      ┌─────┴─────┐
        │  Stable    │      │  Canary    │
        │  v1.2.0    │      │  v1.3.0    │
        └────────────┘      └────────────┘
```

**Canary aşamaları:**

| Aşama | Trafik Oranı | Süre | Gözlem |
|-------|-------------|------|--------|
| 1 | %5 canary | 30 dk | Hata oranı, yanıt süreleri |
| 2 | %10 canary | 1 saat | Apdex, iş metrikleri |
| 3 | %25 canary | 2 saat | Tüm metrikler |
| 4 | %50 canary | 2 saat | Tüm metrikler |
| 5 | %100 canary | - | Tam geçiş |

**Otomatik rollback koşulları:**
- Hata oranı >%1 (stable'da <%0.1)
- P95 yanıt süresi >2x stable
- Health check başarısız

---

## 3. Rollback Prosedürü

### 3.1 Uygulama Rollback (Önceki Docker Image)

```bash
#!/bin/bash
# scripts/rollback-app.sh

PREVIOUS_TAG=${1:-"latest-stable"}

echo "=== UYGULAMA ROLLBACK BAŞLADI ==="
echo "Hedef versiyon: $PREVIOUS_TAG"

# 1. Mevcut sürümü kaydet
CURRENT_TAG=$(docker inspect market-api --format='{{.Config.Image}}' | cut -d: -f2)
echo "Mevcut versiyon: $CURRENT_TAG"

# 2. Önceki sürüme geçiş
export TAG=$PREVIOUS_TAG
docker-compose -f docker-compose.prod.yml pull api web
docker-compose -f docker-compose.prod.yml up -d --no-deps api web

# 3. Health check
echo "Health check bekleniyor..."
sleep 30
for i in {1..10}; do
  if curl -sf http://localhost:5000/health > /dev/null; then
    echo "Health check başarılı!"
    break
  fi
  echo "Deneme $i/10 başarısız, 10 saniye bekleniyor..."
  sleep 10
done

# 4. Doğrulama
RUNNING_TAG=$(docker inspect market-api --format='{{.Config.Image}}' | cut -d: -f2)
if [ "$RUNNING_TAG" == "$PREVIOUS_TAG" ]; then
  echo "=== ROLLBACK BAŞARILI ==="
  echo "Aktif versiyon: $RUNNING_TAG"
else
  echo "=== ROLLBACK BAŞARISIZ - MANUEL MÜDAHALE GEREKLİ ==="
  exit 1
fi
```

**Rollback süresi hedefi:** <5 dakika

### 3.2 Veritabanı Rollback (Migration Revert)

```bash
#!/bin/bash
# scripts/rollback-db.sh

TARGET_MIGRATION=${1}

echo "=== VERİTABANI ROLLBACK BAŞLADI ==="
echo "Hedef migration: $TARGET_MIGRATION"

# 1. Yedek al
echo "Veritabanı yedeği alınıyor..."
pg_dump -h $DB_HOST -U $DB_USER -d market_erp -F c \
  -f /backup/pre_rollback_$(date +%Y%m%d_%H%M%S).dump

# 2. Uygulamayı durdur (veri tutarlılığı için)
echo "Uygulama durduruluyor..."
docker-compose -f docker-compose.prod.yml stop api

# 3. Migration'ı geri al
echo "Migration geri alınıyor..."
docker run --rm \
  -e ConnectionStrings__DefaultConnection="$DB_CONNECTION_STRING" \
  registry.example.com/market-api:latest \
  dotnet ef database update $TARGET_MIGRATION

# 4. Uygulamayı başlat (uyumlu sürümle)
echo "Uygulama başlatılıyor..."
docker-compose -f docker-compose.prod.yml up -d api

echo "=== VERİTABANI ROLLBACK TAMAMLANDI ==="
```

**Veritabanı rollback kuralları:**
- Her migration'ın `Down()` metodu yazılmış olmalı
- Veri kaybına neden olabilecek migration'lar işaretlenmeli
- Geri alınamaz migration'lar (veri dönüşümü) için yedekten dönüş planı olmalı

### 3.3 Konfigürasyon Rollback

```bash
#!/bin/bash
# scripts/rollback-config.sh

# Konfigürasyonlar Git'te versiyonlanır
PREVIOUS_COMMIT=${1:-"HEAD~1"}

echo "=== KONFİGÜRASYON ROLLBACK ==="

# 1. Mevcut konfigürasyonu yedekle
cp /opt/market/.env /opt/market/.env.backup.$(date +%Y%m%d_%H%M%S)

# 2. Önceki konfigürasyona dön
cd /opt/market/config
git checkout $PREVIOUS_COMMIT -- .

# 3. Uygulama konfigürasyonunu yeniden yükle
docker-compose -f docker-compose.prod.yml restart api

# 4. Nginx konfigürasyonunu yeniden yükle (gerekirse)
docker exec market-nginx nginx -s reload

echo "=== KONFİGÜRASYON ROLLBACK TAMAMLANDI ==="
```

### 3.4 Rollback Karar Kriterleri

```
Otomatik Rollback (anında, insan müdahalesi gerekmez):
├── Health check 3 kez üst üste başarısız
├── Hata oranı >%5 (son 5 dakika)
├── P99 yanıt süresi >10s (son 5 dakika)
└── Container 3 kez üst üste restart

Manuel Rollback Kararı (ekip değerlendirmesi):
├── Hata oranı %1-%5 arası ve artıyor
├── Performans belirgin şekilde kötüleşmiş ama hizmet veriyor
├── Veri tutarsızlığı tespit edilmiş
├── Kritik iş akışı bozulmuş (örn: ödeme alınamıyor)
└── Kullanıcılardan yoğun şikayet

Rollback Yapılmaz (hotfix ile ilerle):
├── Hata oranı <%1 ve stabil
├── Performans etkisi minimal
├── Kozmetik sorunlar
└── Yalnızca belirli bir edge case etkileniyor
```

### 3.5 Rollback Sonrası Kontrol Listesi

- [ ] Sistem sağlık kontrolü başarılı
- [ ] Tüm API endpoint'leri yanıt veriyor
- [ ] POS satış işlemi test edildi
- [ ] Veritabanı tutarlılık kontrolü yapıldı
- [ ] Log'larda yeni hata yok
- [ ] Monitoring dashboard'da metrikler normale döndü
- [ ] İlgili ekipler bilgilendirildi
- [ ] Incident ticket güncellendi
- [ ] Root cause analysis başlatıldı

---

## 4. Ölçeklendirme Planı

### 4.1 Yatay Ölçeklendirme (Uygulama Sunucuları)

**Mevcut mimari (14 mağaza):**

```
                    Nginx (Load Balancer)
                           |
              ┌────────────┼────────────┐
              |            |            |
          API Node 1   API Node 2   API Node 3
              |            |            |
              └────────────┼────────────┘
                           |
                    ┌──────┴──────┐
                    |             |
               PostgreSQL      Redis
               (Primary)     (Sentinel)
```

**Büyüme planı:**

| Mağaza Sayısı | API Replika | Nginx | PostgreSQL | Redis |
|---------------|-------------|-------|------------|-------|
| 1-12 | 3 | 1 | 1 primary | 1 standalone |
| 13-25 | 5 | 2 (HA) | 1 primary + 1 replica | Sentinel (3 node) |
| 26-50 | 8 | 2 (HA) | 1 primary + 2 replica | Cluster (6 node) |
| 50+ | 12+ (auto-scale) | 2 (HA) | 1 primary + 3 replica | Cluster (6+ node) |

**Auto-scaling kuralları:**

```yaml
# Kubernetes HPA (ileri aşama için)
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: market-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: market-api
  minReplicas: 3
  maxReplicas: 12
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 75
    - type: Pods
      pods:
        metric:
          name: http_requests_per_second
        target:
          type: AverageValue
          averageValue: "1000"
```

### 4.2 Veritabanı Ölçeklendirme

#### 4.2.1 Read Replica

```
                    Uygulama
                       |
              ┌────────┴────────┐
              |                 |
         Yazma (INSERT,    Okuma (SELECT)
         UPDATE, DELETE)        |
              |           ┌─────┴─────┐
              v           v           v
         PostgreSQL    Read         Read
         Primary      Replica 1   Replica 2
              |           ^           ^
              |           |           |
              └───────────┴───────────┘
                  Streaming Replication
```

**ASP.NET Core yapılandırması:**

```csharp
// DbContext yapılandırması - Read/Write ayrımı
services.AddDbContext<MarketDbContext>(options =>
{
    options.UseNpgsql(configuration.GetConnectionString("WriteConnection"));
});

services.AddDbContext<MarketReadDbContext>(options =>
{
    options.UseNpgsql(configuration.GetConnectionString("ReadConnection"))
           .UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking);
});
```

**PostgreSQL replikasyon yapılandırması:**

```ini
# Primary - postgresql.conf
wal_level = replica
max_wal_senders = 5
wal_keep_size = 1GB
synchronous_commit = on

# Replica - recovery.conf
primary_conninfo = 'host=primary-db port=5432 user=replicator password=xxx'
restore_command = 'cp /archive/%f %p'
```

#### 4.2.2 Connection Pooling (PgBouncer)

```
        API Node 1    API Node 2    API Node 3
            |              |              |
            └──────────────┼──────────────┘
                           |
                      PgBouncer
                     (Port: 6432)
                           |
                      PostgreSQL
                     (Port: 5432)
```

**PgBouncer yapılandırması:**

```ini
# pgbouncer.ini
[databases]
market_erp = host=postgres-primary port=5432 dbname=market_erp
market_erp_ro = host=postgres-replica port=5432 dbname=market_erp

[pgbouncer]
listen_port = 6432
listen_addr = 0.0.0.0

# Bağlantı havuzu ayarları
pool_mode = transaction          # İşlem bazlı havuzlama
default_pool_size = 50           # Her kullanıcı için varsayılan havuz boyutu
max_client_conn = 500            # Maksimum istemci bağlantısı
min_pool_size = 10               # Minimum hazır bağlantı
reserve_pool_size = 10           # Yedek havuz
reserve_pool_timeout = 3         # Yedek havuz bekleme (saniye)

# Zaman aşımları
server_idle_timeout = 600        # Boş sunucu bağlantısı zaman aşımı
client_idle_timeout = 300        # Boş istemci bağlantısı zaman aşımı
query_timeout = 30               # Sorgu zaman aşımı

# İzleme
stats_period = 60                # İstatistik periyodu (saniye)
log_connections = 1
log_disconnections = 1
```

### 4.3 Redis Ölçeklendirme

#### Aşama 1: Standalone (Başlangıç - 14 Mağaza)

```
API Nodes --> Redis (Standalone)
```

#### Aşama 2: Sentinel (13-25 Mağaza)

```
API Nodes --> Redis Sentinel
                   |
            ┌──────┼──────┐
            |      |      |
         Sentinel Sentinel Sentinel
            |      |      |
         Master  Slave1  Slave2
```

```yaml
# redis-sentinel.conf
sentinel monitor market-redis redis-master 6379 2
sentinel down-after-milliseconds market-redis 5000
sentinel failover-timeout market-redis 10000
sentinel parallel-syncs market-redis 1
```

#### Aşama 3: Cluster (26+ Mağaza)

```
API Nodes --> Redis Cluster
                   |
     ┌─────────────┼─────────────┐
     |             |             |
  Master 1      Master 2      Master 3
  (0-5460)     (5461-10922)  (10923-16383)
     |             |             |
  Slave 1       Slave 2       Slave 3
```

### 4.4 50 Mağazaya Büyüme Senaryosu

```
Yol Haritası:
═══════════════════════════════════════════════════════════════

Faz 1 (Mevcut): 14 Mağaza
├── 3 API node
├── 1 PostgreSQL primary
├── 1 Redis standalone
├── Tahmini TPS: ~350/s
└── Docker Compose

Faz 2 (6-12 ay): 25 Mağaza
├── 5 API node
├── 1 PostgreSQL primary + 1 read replica
├── PgBouncer eklenir
├── Redis Sentinel (3 node)
├── Tahmini TPS: ~750/s
└── Docker Swarm veya Kubernetes başlangıcı

Faz 3 (12-24 ay): 50 Mağaza
├── 8-12 API node (auto-scale)
├── 1 PostgreSQL primary + 2 read replica
├── PgBouncer (2 instance, HA)
├── Redis Cluster (6 node)
├── CDN eklenir (statik dosyalar)
├── Tahmini TPS: ~1500/s
├── Kubernetes (tam geçiş)
└── Partitioning (satış tabloları - tarih bazlı)

Faz 4 (24+ ay): 50+ Mağaza / Çoklu Şehir
├── Kubernetes multi-node cluster
├── PostgreSQL Citus (distributed)
├── Redis Cluster (genişletilmiş)
├── API Gateway (Kong / YARP)
├── Message Queue (RabbitMQ / Kafka)
├── Microservice geçişi başlar
└── Multi-region değerlendirmesi
```

### 4.5 Veritabanı Partitioning Stratejisi

Büyüme ile birlikte en çok büyüyen tablolar partitioning'e alınacaktır:

```sql
-- Satış hareketleri - aylık partition
CREATE TABLE sales (
    id BIGSERIAL,
    sale_date TIMESTAMPTZ NOT NULL,
    store_id INT NOT NULL,
    total_amount DECIMAL(18,2),
    -- diğer alanlar...
    PRIMARY KEY (id, sale_date)
) PARTITION BY RANGE (sale_date);

-- Aylık partition'lar
CREATE TABLE sales_2026_01 PARTITION OF sales
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
CREATE TABLE sales_2026_02 PARTITION OF sales
    FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
-- ...

-- Otomatik partition oluşturma (pg_partman)
SELECT partman.create_parent(
    p_parent_table := 'public.sales',
    p_control := 'sale_date',
    p_type := 'native',
    p_interval := 'monthly',
    p_premake := 3  -- 3 ay önceden oluştur
);

-- Stok hareketleri - benzer şekilde
CREATE TABLE stock_movements (
    id BIGSERIAL,
    movement_date TIMESTAMPTZ NOT NULL,
    warehouse_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity DECIMAL(18,3),
    PRIMARY KEY (id, movement_date)
) PARTITION BY RANGE (movement_date);
```

### 4.6 Modular Monolith'ten Microservice'e Geçiş Yol Haritası

```
Faz 0 (Mevcut): Modular Monolith
═══════════════════════════════════
┌─────────────────────────────────────────────────┐
│                  Market ERP API                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │ Ürün     │ │ Satış    │ │ Stok             │ │
│  │ Modülü   │ │ Modülü   │ │ Modülü           │ │
│  └──────────┘ └──────────┘ └──────────────────┘ │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │ Müşteri  │ │ Tedarikçi│ │ Raporlama        │ │
│  │ Modülü   │ │ Modülü   │ │ Modülü           │ │
│  └──────────┘ └──────────┘ └──────────────────┘ │
│                                                  │
│              Ortak PostgreSQL + Redis             │
└─────────────────────────────────────────────────┘

Faz 1: Modüller arası iletişimi soyutla
══════════════════════════════════════════
- Modüller arası doğrudan referansları kaldır
- Her modüle kendi interface'ini tanımla
- Interface'ler ve domain event'ler ile modüller arası iletişim
- Her modül kendi DbContext'ini kullansın

Faz 2: İlk ayrışma - Raporlama Servisi
══════════════════════════════════════════
┌────────────────────────────┐    ┌──────────────┐
│      Market ERP API        │    │  Raporlama   │
│  (Ürün, Satış, Stok,      │───>│  Servisi     │
│   Müşteri, Tedarikçi)     │    │              │
└────────────────────────────┘    └──────────────┘
         |                              |
    PostgreSQL                    PostgreSQL
    (Primary)                   (Read Replica)

Neden raporlama ilk? -> Ağır sorgular ana sistemi etkilemesin.

Faz 3: POS Servisi ayrışması
══════════════════════════════
┌────────────────────┐  ┌──────────┐  ┌──────────────┐
│    ERP API         │  │  POS     │  │  Raporlama   │
│  (Ürün, Stok,     │  │  Servisi │  │  Servisi     │
│   Müşteri, vb.)   │  │          │  │              │
└────────────────────┘  └──────────┘  └──────────────┘
         |                   |              |
    PostgreSQL           Redis +       PostgreSQL
    (Primary)          PostgreSQL     (Read Replica)

Neden POS ikinci? -> En yoğun trafik, bağımsız ölçeklenmeli.

Faz 4: Tam Microservice (50+ mağaza)
══════════════════════════════════════
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│  Ürün    │ │  Satış/  │ │  Stok    │ │ Müşteri  │
│  Servisi │ │  POS     │ │  Servisi │ │ Servisi  │
└──────────┘ └──────────┘ └──────────┘ └──────────┘
┌──────────┐ ┌──────────┐ ┌──────────┐
│Tedarikçi │ │Raporlama │ │Bildirim  │
│ Servisi  │ │ Servisi  │ │ Servisi  │
└──────────┘ └──────────┘ └──────────┘
      |            |            |
      └────────────┼────────────┘
                   |
            Message Broker
          (RabbitMQ / Kafka)
```

**Geçiş prensipleri:**
- Her adımda iş sürekliliği korunacak (zero-downtime)
- Strangler Fig Pattern uygulanacak
- Geçiş sırasında iki sistem paralel çalışabilmeli
- Her ayrışma öncesi domain boundary net tanımlanmalı
- Paylaşılan veritabanı sorunu öncelikle çözülmeli (Database per Service)

---

## 5. Feature Flag Stratejisi

### 5.1 Feature Flag Yapısı

```csharp
// Feature flag tanımları
public static class FeatureFlags
{
    // Yeni özellikler
    public const string NewCheckoutFlow = "new-checkout-flow";
    public const string LoyaltyPointsV2 = "loyalty-points-v2";
    public const string AdvancedReporting = "advanced-reporting";
    public const string MobileStockCount = "mobile-stock-count";
    public const string AutoReorder = "auto-reorder";
    public const string MultiCurrencySupport = "multi-currency";

    // Operasyonel flagler
    public const string MaintenanceMode = "maintenance-mode";
    public const string ReadOnlyMode = "read-only-mode";
    public const string DetailedLogging = "detailed-logging";
}
```

### 5.2 Feature Flag Veri Modeli

```sql
CREATE TABLE feature_flags (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    flag_type VARCHAR(20) NOT NULL DEFAULT 'BOOLEAN',  -- BOOLEAN, PERCENTAGE, JSON
    percentage INT,  -- A/B test için yüzde
    json_value JSONB,  -- Karmaşık konfigürasyon
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by VARCHAR(100)
);

CREATE TABLE feature_flag_overrides (
    id SERIAL PRIMARY KEY,
    feature_flag_id INT NOT NULL REFERENCES feature_flags(id),
    override_type VARCHAR(20) NOT NULL,  -- STORE, USER, ROLE
    override_value VARCHAR(100) NOT NULL, -- Mağaza kodu, kullanıcı ID, rol adı
    is_enabled BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(feature_flag_id, override_type, override_value)
);

-- Örnek veriler
INSERT INTO feature_flags (key, name, is_enabled, flag_type) VALUES
('new-checkout-flow', 'Yeni Ödeme Akışı', FALSE, 'BOOLEAN'),
('loyalty-points-v2', 'Sadakat Puanı V2', FALSE, 'BOOLEAN'),
('advanced-reporting', 'Gelişmiş Raporlama', FALSE, 'BOOLEAN');

-- Pilot mağaza için özellik açma
INSERT INTO feature_flag_overrides (feature_flag_id, override_type, override_value, is_enabled) VALUES
(1, 'STORE', 'MAG-001', TRUE),  -- Sadece MAG-001'de yeni ödeme akışı aktif
(1, 'STORE', 'MAG-005', TRUE);  -- MAG-005'te de aktif
```

### 5.3 Feature Flag Servisi

```csharp
public interface IFeatureFlagService
{
    Task<bool> IsEnabledAsync(string featureKey);
    Task<bool> IsEnabledForStoreAsync(string featureKey, string storeCode);
    Task<bool> IsEnabledForUserAsync(string featureKey, string userId);
    Task<int> GetPercentageAsync(string featureKey);
    Task<T> GetJsonValueAsync<T>(string featureKey);
}

public class FeatureFlagService : IFeatureFlagService
{
    private readonly IDistributedCache _cache;
    private readonly MarketDbContext _dbContext;
    private const string CachePrefix = "ff:";
    private static readonly TimeSpan CacheTTL = TimeSpan.FromMinutes(5);

    public async Task<bool> IsEnabledAsync(string featureKey)
    {
        var cacheKey = $"{CachePrefix}{featureKey}";
        var cached = await _cache.GetStringAsync(cacheKey);

        if (cached != null)
            return bool.Parse(cached);

        var flag = await _dbContext.FeatureFlags
            .FirstOrDefaultAsync(f => f.Key == featureKey);

        var isEnabled = flag?.IsEnabled ?? false;
        await _cache.SetStringAsync(cacheKey, isEnabled.ToString(),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = CacheTTL });

        return isEnabled;
    }

    public async Task<bool> IsEnabledForStoreAsync(string featureKey, string storeCode)
    {
        var cacheKey = $"{CachePrefix}{featureKey}:store:{storeCode}";
        var cached = await _cache.GetStringAsync(cacheKey);

        if (cached != null)
            return bool.Parse(cached);

        // Önce mağaza bazlı override kontrol et
        var storeOverride = await _dbContext.FeatureFlagOverrides
            .Include(o => o.FeatureFlag)
            .FirstOrDefaultAsync(o =>
                o.FeatureFlag.Key == featureKey &&
                o.OverrideType == "STORE" &&
                o.OverrideValue == storeCode);

        if (storeOverride != null)
        {
            await CacheResult(cacheKey, storeOverride.IsEnabled);
            return storeOverride.IsEnabled;
        }

        // Override yoksa global flag'i kontrol et
        return await IsEnabledAsync(featureKey);
    }
}
```

### 5.4 Kullanım Örnekleri

```csharp
// Controller'da kullanım
[ApiController]
[Route("api/pos")]
public class PosController : ControllerBase
{
    private readonly IFeatureFlagService _featureFlags;

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutRequest request)
    {
        var storeCode = User.GetStoreCode();

        if (await _featureFlags.IsEnabledForStoreAsync(
            FeatureFlags.NewCheckoutFlow, storeCode))
        {
            // Yeni ödeme akışı
            return await ProcessNewCheckout(request);
        }
        else
        {
            // Mevcut ödeme akışı
            return await ProcessLegacyCheckout(request);
        }
    }
}

// Middleware olarak kullanım (bakım modu)
public class MaintenanceModeMiddleware
{
    public async Task InvokeAsync(HttpContext context, IFeatureFlagService featureFlags)
    {
        if (await featureFlags.IsEnabledAsync(FeatureFlags.MaintenanceMode))
        {
            context.Response.StatusCode = 503;
            await context.Response.WriteAsJsonAsync(new
            {
                message = "Sistem bakımda. Lütfen daha sonra tekrar deneyin."
            });
            return;
        }

        await _next(context);
    }
}
```

### 5.5 A/B Test Desteği

```csharp
public async Task<string> GetVariantAsync(string featureKey, string userId)
{
    var flag = await GetFlagAsync(featureKey);

    if (flag.FlagType != "PERCENTAGE")
        return flag.IsEnabled ? "B" : "A";  // B = yeni, A = eski

    // Kullanıcı ID'sine göre tutarlı gruplama (aynı kullanıcı hep aynı grupta)
    var hash = Math.Abs(HashCode.Combine(featureKey, userId)) % 100;

    return hash < flag.Percentage ? "B" : "A";
}
```

**A/B test senaryoları:**

| Test | Özellik | A (Kontrol) | B (Deney) | Ölçüm |
|------|---------|-------------|-----------|-------|
| Ödeme akışı | new-checkout-flow | Mevcut akış | Yeni akış | Tamamlanma süresi |
| Ürün arama | enhanced-search | Basit arama | Fuzzy arama | Arama başarı oranı |
| Sadakat | loyalty-points-v2 | Puan sistemi V1 | Puan sistemi V2 | Tekrar alışveriş oranı |

### 5.6 Mağaza Bazlı Özellik Kontrolü

```
Feature Flag Matrisi:
═══════════════════════════════════════════════════════════════════════

Özellik                  | MAG-001 | MAG-002 | ... | MAG-012 | Varsayılan
─────────────────────────|─────────|─────────|─────|─────────|──────────
new-checkout-flow        |   ON    |   OFF   | ... |   OFF   |   OFF
loyalty-points-v2        |   ON    |   ON    | ... |   OFF   |   OFF
advanced-reporting       |   ON    |   ON    | ... |   ON    |   ON
mobile-stock-count       |   ON    |   OFF   | ... |   OFF   |   OFF
auto-reorder             |   OFF   |   OFF   | ... |   OFF   |   OFF
```

**Dağıtım stratejisi (yeni özellik):**

```
Hafta 1: Pilot mağaza (MAG-001) -> %100 açık
    |-- İzleme: hata oranı, performans, kullanıcı geri bildirimi
    |
Hafta 2: 3 mağaza daha -> MAG-002, MAG-003, MAG-004
    |-- İzleme devam
    |
Hafta 3: Kalan mağazalar -> MAG-005 ... MAG-012
    |-- Tüm mağazalarda aktif
    |
Hafta 4: Flag kaldırma
    |-- Eski kod temizlenir
    |-- Feature flag tablosundan silinir
```

### 5.7 Feature Flag Yönetim Paneli

Admin panelde feature flag yönetimi için özel bir sayfa bulunacaktır:

| İşlev | Açıklama |
|-------|----------|
| **Liste** | Tüm feature flag'lerin durumu |
| **Açma/Kapama** | Tek tıkla global açma/kapama |
| **Mağaza Override** | Mağaza bazlı açma/kapama |
| **A/B Test Yüzdesi** | Yüzde ayarlama slider'ı |
| **Geçmiş** | Flag değişiklik geçmişi (audit) |
| **Etki Analizi** | Flag'in etkilediği kullanıcı/mağaza sayısı |

### 5.8 Feature Flag Yaşam Döngüsü

```
1. OLUŞTURMA
   - Geliştirici yeni flag tanımlar (varsayılan: kapalı)
   - Kod, flag arkasında geliştirilir

2. TEST
   - Staging'de flag açılarak test edilir
   - QA onayı alınır

3. YAYIN
   - Pilot mağazada flag açılır
   - Kademeli olarak tüm mağazalara yayılır

4. KALICI HALE GETIRME
   - Flag %100 açıksa ve sorun yoksa
   - Eski kod kaldırılır
   - Flag tablosundan silinir
   - Teknik borç oluşmaması için max yaşam süresi: 3 ay

5. GERİ ÇEKME (gerekirse)
   - Sorun tespit edilirse flag kapatılır
   - Anlık geri dönüş (kod deploy'u gerekmez)
```
