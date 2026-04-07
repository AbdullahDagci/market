# 312 - Felaket Kurtarma (Disaster Recovery) Planı

> **Proje:** Market Zinciri ERP + POS Sistemi
> **Kapsam:** 1 Merkez Depo + 14 Mağaza
> **Teknoloji:** ASP.NET Core 8, PostgreSQL, Redis, Docker, Nginx
> **Son Güncelleme:** 2026-03-25

---

## 1. RPO / RTO Hedefleri

### 1.1 Gereksinim

Sistemin her bileşeni için kabul edilebilir veri kaybı süresi (RPO - Recovery Point Objective) ve hizmete dönüş süresi (RTO - Recovery Time Objective) belirlenmeli; SLA'lar bu hedeflere göre tanımlanmalıdır.

### 1.2 Hedef Tablosu

| Bileşen | RPO | RTO | Açıklama |
|---------|-----|-----|----------|
| **PostgreSQL (Ana Veritabanı)** | < 1 dakika | < 15 dakika | WAL archiving ile sürekli yedekleme; streaming replication ile sıcak yedek |
| **PostgreSQL (Raporlama)** | < 1 saat | < 30 dakika | Raporlama veritabanı, read-replica üzerinden |
| **Redis (Oturum/Önbellek)** | < 5 dakika | < 5 dakika | Sentinel ile otomatik failover; kayıp durumunda oturum yenilenir |
| **Redis (POS Kuyruk)** | 0 (sıfır kayıp) | < 5 dakika | AOF always modu; satış işlemleri kritik |
| **Dosya Sistemi (Upload'lar)** | < 24 saat | < 1 saat | Günlük yedekleme; ürün görselleri, raporlar |
| **Uygulama Sunucusu** | N/A | < 10 dakika | Docker imajları registry'de hazır; yeniden başlatma |
| **Nginx / Load Balancer** | N/A | < 5 dakika | Konfigürasyon versiyonlanmış; hızlı deploy |

### 1.3 Uygulama Detayı

- Her bileşen için RPO/RTO değerleri **üç ayda bir** gözden geçirilir.
- Gerçek failover testlerinde ölçülen süreler bu hedeflerle karşılaştırılır.
- Hedef aşımları **Kök Neden Analizi (RCA)** ile değerlendirilir.

### 1.4 Kontrol Listesi

- [ ] Tüm bileşenler için RPO/RTO hedefleri onaylandı
- [ ] İş birimleri ile SLA mutabakatı yapıldı
- [ ] İzleme araçları (Prometheus/Grafana) RPO/RTO metriklerini ölçüyor
- [ ] Üç aylık gözden geçirme takvimi oluşturuldu

---

## 2. Backup Stratejisi

### 2.1 PostgreSQL: pg_basebackup + WAL Archiving + PITR

#### 2.1.1 Gereksinim

Veritabanının herhangi bir zaman noktasına geri döndürülebilmesi (Point-in-Time Recovery) ve günlük tam yedeklerin tutulması gereklidir.

#### 2.1.2 Uygulama Detayı

**WAL Archiving Konfigürasyonu (`postgresql.conf`):**

```ini
wal_level = replica
archive_mode = on
archive_command = 'test ! -f /backup/wal_archive/%f && cp %p /backup/wal_archive/%f'
archive_timeout = 60
max_wal_senders = 5
wal_keep_size = 1GB
```

**Günlük Tam Yedekleme (pg_basebackup):**

```bash
#!/bin/bash
# /scripts/daily_backup.sh
BACKUP_DIR="/backup/pg_basebackup/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

pg_basebackup \
  -h localhost \
  -U replication_user \
  -D "$BACKUP_DIR" \
  -Ft \          # tar formatı
  -z \           # gzip sıkıştırma
  -Xs \          # WAL streaming
  -P             # ilerleme göster

# 30 günden eski yedekleri sil
find /backup/pg_basebackup -maxdepth 1 -type d -mtime +30 -exec rm -rf {} +
```

**PITR İçin Kurtarma Yapılandırması:**

```ini
# recovery.conf (veya PostgreSQL 12+ için postgresql.conf)
restore_command = 'cp /backup/wal_archive/%f %p'
recovery_target_time = '2026-03-25 14:30:00+03'
recovery_target_action = 'promote'
```

**Yedekleme Takvimi:**

| Yedek Türü | Sıklık | Saklama Süresi | Konum |
|------------|--------|----------------|-------|
| WAL Archiving | Sürekli (her 60 sn) | 7 gün | Yerel + Uzak |
| pg_basebackup (tam) | Günlük 02:00 | 30 gün | Yerel + S3/MinIO |
| pg_dump (mantıksal) | Haftalık Pazar 03:00 | 90 gün | S3/MinIO |

#### 2.1.3 API / Entegrasyon Notları

- Yedekleme durumu **Prometheus** `pg_stat_archiver` metriği ile izlenir.
- Yedekleme tamamlanma bildirimi **webhook** ile DevOps kanalına gönderilir.
- S3-uyumlu depolama (MinIO veya bulut S3) için `aws s3 sync` kullanılır.

#### 2.1.4 Kontrol Listesi

- [ ] WAL archiving aktif ve çalışıyor
- [ ] Günlük pg_basebackup cron job'ı kurulu
- [ ] Yedekler uzak konuma replike ediliyor
- [ ] pg_stat_archiver izleniyor; last_failed_time alarm tanımlı
- [ ] Yedekleme tamamlanma bildirimleri aktif

---

### 2.2 Redis: RDB Snapshot + AOF

#### 2.2.1 Gereksinim

Redis'teki oturum verileri, POS kuyrukları ve önbellek verilerinin korunması; POS satış kuyruğunda sıfır veri kaybı hedefi.

#### 2.2.2 Uygulama Detayı

**Redis Konfigürasyonu (`redis.conf`):**

```ini
# RDB Snapshot
save 900 1        # 900 sn içinde en az 1 değişiklik
save 300 10       # 300 sn içinde en az 10 değişiklik
save 60 10000     # 60 sn içinde en az 10000 değişiklik
dbfilename dump.rdb
dir /data/redis

# AOF (Append Only File)
appendonly yes
appendfilename "appendonly.aof"
appendfsync always    # POS kuyrukları için sıfır kayıp
auto-aof-rewrite-percentage 100
auto-aof-rewrite-min-size 64mb
```

**Yedekleme Scripti:**

```bash
#!/bin/bash
# /scripts/redis_backup.sh
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/redis/$TIMESTAMP"
mkdir -p "$BACKUP_DIR"

# BGSAVE tetikle ve bekle
redis-cli BGSAVE
sleep 5

cp /data/redis/dump.rdb "$BACKUP_DIR/dump.rdb"
cp /data/redis/appendonly.aof "$BACKUP_DIR/appendonly.aof"

# 7 günden eski yedekleri sil
find /backup/redis -maxdepth 1 -type d -mtime +7 -exec rm -rf {} +
```

#### 2.2.3 Kontrol Listesi

- [ ] AOF `always` modu POS Redis instance'ında aktif
- [ ] RDB snapshot'lar saatlik alınıyor
- [ ] Yedekler uzak depoya kopyalanıyor
- [ ] `redis-check-aof` ile AOF bütünlüğü doğrulanıyor

---

### 2.3 Dosya Yedekleme (Upload'lar)

#### 2.3.1 Gereksinim

Ürün görselleri, fatura PDF'leri, rapor çıktıları ve diğer kullanıcı yüklemelerinin yedeklenmesi.

#### 2.3.2 Uygulama Detayı

```bash
#!/bin/bash
# /scripts/file_backup.sh
TIMESTAMP=$(date +%Y%m%d)
SOURCE="/app/uploads"
DEST="s3://market-backups/uploads/$TIMESTAMP"

# Artımlı (incremental) senkronizasyon
aws s3 sync "$SOURCE" "$DEST" \
  --storage-class STANDARD_IA \
  --exclude "*.tmp" \
  --delete

# Yerel arşiv (haftalık)
if [ "$(date +%u)" -eq 7 ]; then
  tar czf "/backup/uploads/uploads_$TIMESTAMP.tar.gz" "$SOURCE"
fi
```

**Dizin Yapısı:**

```
/app/uploads/
├── products/          # Ürün görselleri
├── invoices/          # e-Fatura PDF'leri
├── reports/           # Rapor çıktıları
├── imports/           # Toplu içe aktarma dosyaları
└── temp/              # Geçici dosyalar (yedeklenmez)
```

#### 2.3.3 Kontrol Listesi

- [ ] Günlük S3 sync cron job'ı aktif
- [ ] temp dizini yedekleme dışında bırakılmış
- [ ] Dosya sayısı ve boyut izleme metrikleri tanımlı
- [ ] Eski dosyaların lifecycle policy ile arşivlenmesi ayarlandı

---

### 2.4 Backup Doğrulama Prosedürü (Haftalık Restore Testi)

#### 2.4.1 Gereksinim

Yedeklerin gerçekten kurtarılabilir olduğunun düzenli olarak doğrulanması; "yedeklenmiş ama restore edilemez" senaryosunun önlenmesi.

#### 2.4.2 Uygulama Detayı

**Haftalık Test Prosedürü (Her Cumartesi 04:00):**

```bash
#!/bin/bash
# /scripts/backup_verify.sh

echo "=== YEDEK DOĞRULAMA TESTİ ==="
REPORT="/var/log/backup_verify_$(date +%Y%m%d).log"

# 1. PostgreSQL Restore Testi
echo "[1/4] PostgreSQL restore testi..." | tee -a $REPORT
LATEST_BACKUP=$(ls -td /backup/pg_basebackup/*/ | head -1)
docker run --rm \
  -v "$LATEST_BACKUP:/backup" \
  -v "/tmp/pg_restore_test:/var/lib/postgresql/data" \
  postgres:16 \
  bash -c "
    tar xzf /backup/base.tar.gz -C /var/lib/postgresql/data &&
    pg_ctl start -D /var/lib/postgresql/data -l /tmp/pg.log &&
    psql -c 'SELECT count(*) FROM sales;' &&
    pg_ctl stop -D /var/lib/postgresql/data
  " >> $REPORT 2>&1
PG_RESULT=$?

# 2. Redis Restore Testi
echo "[2/4] Redis restore testi..." | tee -a $REPORT
LATEST_REDIS=$(ls -td /backup/redis/*/ | head -1)
docker run --rm \
  -v "$LATEST_REDIS:/data" \
  redis:7 \
  redis-check-rdb /data/dump.rdb >> $REPORT 2>&1
REDIS_RDB_RESULT=$?

docker run --rm \
  -v "$LATEST_REDIS:/data" \
  redis:7 \
  redis-check-aof /data/appendonly.aof >> $REPORT 2>&1
REDIS_AOF_RESULT=$?

# 3. Dosya Yedek Kontrolü
echo "[3/4] Dosya yedek kontrolü..." | tee -a $REPORT
aws s3 ls s3://market-backups/uploads/$(date -d yesterday +%Y%m%d)/ \
  --summarize >> $REPORT 2>&1
FILE_RESULT=$?

# 4. Sonuç Raporu
echo "[4/4] Sonuç raporu oluşturuluyor..." | tee -a $REPORT
if [ $PG_RESULT -eq 0 ] && [ $REDIS_RDB_RESULT -eq 0 ] && [ $FILE_RESULT -eq 0 ]; then
  echo "DURUM: BASARILI" >> $REPORT
  # Başarı bildirimi
  curl -X POST "$WEBHOOK_URL" -d '{"text":"Haftalik yedek dogrulama: BASARILI"}'
else
  echo "DURUM: BASARISIZ" >> $REPORT
  # Acil alarm
  curl -X POST "$WEBHOOK_URL" -d '{"text":"ALARM: Haftalik yedek dogrulama BASARISIZ!"}'
fi

# Temizlik
rm -rf /tmp/pg_restore_test
```

#### 2.4.3 Kontrol Listesi

- [ ] Haftalık restore test cron job'ı kurulu
- [ ] Test sonuçları loglanıyor ve raporlanıyor
- [ ] Başarısız test durumunda alarm mekanizması aktif
- [ ] Test sonuçları aylık DR raporuna dahil ediliyor

---

## 3. Yüksek Erişilebilirlik (HA)

### 3.1 PostgreSQL Streaming Replication (Primary + Standby)

#### 3.1.1 Gereksinim

Veritabanının tek nokta arızasına (SPOF) karşı korunması; primary sunucu kaybında saniyeler içinde standby'a geçiş yapılabilmesi.

#### 3.1.2 Uygulama Detayı

**Mimari:**

```
                    ┌─────────────────┐
                    │   Uygulama      │
                    │   Sunucuları    │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  PgBouncer      │
                    │  (Connection    │
                    │   Pooling)      │
                    └───┬─────────┬───┘
                        │         │
               ┌────────▼───┐ ┌──▼──────────┐
               │ PostgreSQL  │ │ PostgreSQL   │
               │ PRIMARY     │ │ STANDBY      │
               │ (Read/Write)│ │ (Read-Only)  │
               └─────────────┘ └──────────────┘
                     │  Streaming Replication  │
                     └─────────────────────────┘
```

**Primary Konfigürasyonu (`postgresql.conf`):**

```ini
listen_addresses = '*'
wal_level = replica
max_wal_senders = 5
wal_keep_size = 1GB
synchronous_commit = on
synchronous_standby_names = 'standby1'
hot_standby = on
```

**Primary `pg_hba.conf`:**

```
host replication replication_user 10.0.0.0/24 scram-sha-256
```

**Standby Konfigürasyonu:**

```ini
primary_conninfo = 'host=10.0.0.1 port=5432 user=replication_user password=xxx application_name=standby1'
hot_standby = on
```

**PgBouncer Konfigürasyonu (`pgbouncer.ini`):**

```ini
[databases]
market_write = host=10.0.0.1 port=5432 dbname=market_db
market_read = host=10.0.0.2 port=5432 dbname=market_db

[pgbouncer]
pool_mode = transaction
max_client_conn = 500
default_pool_size = 50
```

#### 3.1.3 API / Entegrasyon Notları

- ASP.NET Core `DbContext` yapılandırmasında okuma/yazma ayrımı:
  - Yazma işlemleri: `market_write` connection string
  - Okuma işlemleri: `market_read` connection string (read replica pattern)
- Replication lag izleme: `pg_stat_replication` görünümü
- Patroni veya repmgr ile otomatik failover yönetimi değerlendirilebilir

#### 3.1.4 Kontrol Listesi

- [ ] Streaming replication aktif ve senkron çalışıyor
- [ ] PgBouncer connection pooling yapılandırıldı
- [ ] Replication lag izleme ve alarm eşikleri tanımlandı (>5 sn: uyarı, >30 sn: kritik)
- [ ] Read/Write ayrımı uygulama katmanında yapıldı
- [ ] Standby sunucu read-only sorguları karşılıyor

---

### 3.2 Redis Sentinel

#### 3.2.1 Gereksinim

Redis'in yüksek erişilebilirlik ile çalışması; master arızasında otomatik olarak slave'in master'a terfi etmesi.

#### 3.2.2 Uygulama Detayı

**Mimari:**

```
    ┌──────────┐  ┌──────────┐  ┌──────────┐
    │ Sentinel │  │ Sentinel │  │ Sentinel │
    │    #1    │  │    #2    │  │    #3    │
    └────┬─────┘  └────┬─────┘  └────┬─────┘
         │              │              │
         └──────────────┼──────────────┘
                        │ İzleme
              ┌─────────▼──────────┐
              │   Redis MASTER     │
              │   (10.0.0.10:6379) │
              └────────┬───────────┘
                       │ Replication
              ┌────────▼───────────┐
              │   Redis SLAVE      │
              │   (10.0.0.11:6379) │
              └────────────────────┘
```

**Sentinel Konfigürasyonu (`sentinel.conf`):**

```ini
port 26379
sentinel monitor market-master 10.0.0.10 6379 2
sentinel down-after-milliseconds market-master 5000
sentinel failover-timeout market-master 30000
sentinel parallel-syncs market-master 1
sentinel auth-pass market-master StrongRedisPassword
```

**Docker Compose (Sentinel Cluster):**

```yaml
services:
  redis-master:
    image: redis:7
    command: redis-server /etc/redis/redis.conf
    volumes:
      - redis-master-data:/data
      - ./redis-master.conf:/etc/redis/redis.conf
    ports:
      - "6379:6379"

  redis-slave:
    image: redis:7
    command: redis-server /etc/redis/redis.conf --replicaof redis-master 6379
    volumes:
      - redis-slave-data:/data
    depends_on:
      - redis-master

  sentinel-1:
    image: redis:7
    command: redis-sentinel /etc/redis/sentinel.conf
    volumes:
      - ./sentinel.conf:/etc/redis/sentinel.conf
    depends_on:
      - redis-master
      - redis-slave

  sentinel-2:
    image: redis:7
    command: redis-sentinel /etc/redis/sentinel.conf
    volumes:
      - ./sentinel.conf:/etc/redis/sentinel.conf
    depends_on:
      - redis-master
      - redis-slave

  sentinel-3:
    image: redis:7
    command: redis-sentinel /etc/redis/sentinel.conf
    volumes:
      - ./sentinel.conf:/etc/redis/sentinel.conf
    depends_on:
      - redis-master
      - redis-slave
```

#### 3.2.3 API / Entegrasyon Notları

- ASP.NET Core Redis bağlantısı Sentinel üzerinden yapılır:
  ```csharp
  services.AddStackExchangeRedisCache(options =>
  {
      options.ConfigurationOptions = new ConfigurationOptions
      {
          ServiceName = "market-master",
          EndPoints = { "sentinel-1:26379", "sentinel-2:26379", "sentinel-3:26379" },
          Password = "StrongRedisPassword",
          AbortOnConnectFail = false
      };
  });
  ```
- Sentinel, master değişikliğini otomatik olarak client'lara bildirir.

#### 3.2.4 Kontrol Listesi

- [ ] En az 3 Sentinel instance çalışıyor
- [ ] Quorum değeri doğru ayarlanmış (2/3)
- [ ] Uygulama Sentinel endpoint üzerinden bağlanıyor
- [ ] Failover test edildi ve süresi ölçüldü (<30 sn)
- [ ] Sentinel logları izleniyor

---

### 3.3 Nginx Load Balancer (Health Check)

#### 3.3.1 Gereksinim

Birden fazla uygulama sunucusu arasında yük dengeleme; sağlıksız sunucuların otomatik olarak devre dışı bırakılması.

#### 3.3.2 Uygulama Detayı

**Nginx Konfigürasyonu (`/etc/nginx/nginx.conf`):**

```nginx
upstream market_api {
    least_conn;

    server 10.0.0.20:5000 max_fails=3 fail_timeout=30s;
    server 10.0.0.21:5000 max_fails=3 fail_timeout=30s;
    server 10.0.0.22:5000 max_fails=3 fail_timeout=30s backup;

    keepalive 32;
}

server {
    listen 443 ssl http2;
    server_name market-api.example.com;

    ssl_certificate /etc/ssl/market.crt;
    ssl_certificate_key /etc/ssl/market.key;

    # Health Check endpoint
    location /health {
        proxy_pass http://market_api/api/health;
        proxy_connect_timeout 5s;
        proxy_read_timeout 5s;
        access_log off;
    }

    location / {
        proxy_pass http://market_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 10s;
        proxy_read_timeout 60s;
        proxy_send_timeout 30s;

        proxy_next_upstream error timeout http_502 http_503;
        proxy_next_upstream_tries 2;
    }
}
```

**ASP.NET Core Health Check Endpoint:**

```csharp
// Program.cs
builder.Services.AddHealthChecks()
    .AddNpgSql(connectionString, name: "postgresql")
    .AddRedis(redisConnection, name: "redis")
    .AddCheck("disk_space", new DiskSpaceHealthCheck());

app.MapHealthChecks("/api/health", new HealthCheckOptions
{
    ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse
});
```

#### 3.3.3 Kontrol Listesi

- [ ] Nginx upstream tanımları yapıldı
- [ ] Health check endpoint uygulamada tanımlı
- [ ] Backup sunucu konfigüre edildi
- [ ] SSL/TLS sertifikaları güncel
- [ ] `proxy_next_upstream` ile otomatik retry aktif

---

### 3.4 Uygulama Sunucusu Çoklama

#### 3.4.1 Gereksinim

Uygulama katmanının tek nokta arızasına karşı korunması; en az 2 aktif instance ile çalışması.

#### 3.4.2 Uygulama Detayı

**Docker Compose (Uygulama Çoklama):**

```yaml
services:
  market-api-1:
    image: market-api:latest
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__Write=Host=pgbouncer;Database=market_db;...
      - ConnectionStrings__Read=Host=pgbouncer;Database=market_db;...
      - Redis__Sentinels=sentinel-1:26379,sentinel-2:26379,sentinel-3:26379
      - INSTANCE_ID=api-1
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
      interval: 15s
      timeout: 5s
      retries: 3

  market-api-2:
    image: market-api:latest
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ConnectionStrings__Write=Host=pgbouncer;Database=market_db;...
      - ConnectionStrings__Read=Host=pgbouncer;Database=market_db;...
      - Redis__Sentinels=sentinel-1:26379,sentinel-2:26379,sentinel-3:26379
      - INSTANCE_ID=api-2
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
      interval: 15s
      timeout: 5s
      retries: 3
```

**Oturum Yönetimi:**

- Oturumlar Redis'te saklanır; sunucu bağımsızlığı (stateless) sağlanır.
- Sticky session **kullanılmaz**; herhangi bir instance herhangi bir isteği karşılayabilir.
- Dağıtık kilit (distributed lock) için RedLock pattern kullanılır.

#### 3.4.3 Kontrol Listesi

- [ ] En az 2 uygulama instance'ı çalışıyor
- [ ] Oturumlar Redis'te saklanıyor (sunucu bağımsız)
- [ ] Health check tanımlı ve Nginx ile entegre
- [ ] Zero-downtime deployment (rolling update) yapılandırıldı
- [ ] Resource limit'ler tanımlı

---

## 4. Failover Prosedürü

### 4.1 Otomatik Failover Adımları

#### 4.1.1 Gereksinim

Kritik bileşenlerde arıza tespit edildiğinde insan müdahalesi gerekmeden hizmetin devam etmesi.

#### 4.1.2 Uygulama Detayı

**PostgreSQL Otomatik Failover (Patroni ile):**

```
Arıza Tespiti (Patroni watchdog)
    │
    ▼
Primary erişilemiyor mu?  ─── Hayır ──► İzlemeye devam
    │
    Evet
    ▼
Diğer Patroni node'ları ile konsensüs
    │
    ▼
Standby sunucuyu PROMOTE et
    │
    ▼
PgBouncer / HAProxy konfigürasyonunu güncelle
    │
    ▼
Eski primary'ı standby olarak yeniden yapılandır
    │
    ▼
Alarm gönder (DevOps ekibine bildirim)
```

**Redis Otomatik Failover (Sentinel):**

```
Sentinel SDOWN tespiti (5 sn timeout)
    │
    ▼
Sentinel'ler arası ODOWN konsensüsü (quorum: 2/3)
    │
    ▼
Leader Sentinel seçimi
    │
    ▼
En güncel slave'i master olarak terfi ettir
    │
    ▼
Diğer slave'leri yeni master'a yönlendir
    │
    ▼
Client'lara yeni master bilgisini bildir
```

**Nginx Otomatik Failover:**

```
max_fails=3 eşiğine ulaşıldı
    │
    ▼
Sunucu fail_timeout (30 sn) boyunca devre dışı
    │
    ▼
Trafik diğer sağlıklı sunuculara yönlendirilir
    │
    ▼
fail_timeout sonrası sunucu tekrar denenir
```

#### 4.1.3 Kontrol Listesi

- [ ] Patroni veya repmgr kurulu ve yapılandırılmış
- [ ] Redis Sentinel quorum doğru ayarlanmış
- [ ] Nginx health check parametreleri optimize edilmiş
- [ ] Otomatik failover test edildi ve süresi belgelendi

---

### 4.2 Manuel Failover Checklist

#### 4.2.1 Gereksinim

Otomatik failover'ın çalışmadığı veya planlı bakım durumlarında izlenecek adımlar.

#### 4.2.2 PostgreSQL Manuel Failover

```
[ ] 1. Mevcut durumu değerlendir
      $ pg_isready -h primary-host
      $ psql -c "SELECT pg_is_in_recovery();"

[ ] 2. Primary'ı durdur (erişilebiliyorsa)
      $ pg_ctl stop -D /var/lib/postgresql/data -m fast

[ ] 3. Standby'ın güncel olduğunu doğrula
      $ psql -h standby-host -c "SELECT pg_last_wal_receive_lsn(), pg_last_wal_replay_lsn();"

[ ] 4. Standby'ı promote et
      $ pg_ctl promote -D /var/lib/postgresql/data
      VEYA
      $ psql -c "SELECT pg_promote();"

[ ] 5. Yeni primary'ı doğrula
      $ psql -h standby-host -c "SELECT pg_is_in_recovery();"  -- false dönmeli

[ ] 6. PgBouncer'ı güncelle
      - market_write host'unu yeni primary IP'ye yönlendir
      $ pgbouncer -R  # reload

[ ] 7. Uygulama bağlantılarını doğrula
      $ curl -s http://localhost:5000/api/health | jq .

[ ] 8. Eski primary'ı standby olarak yapılandır
      $ pg_basebackup -h new-primary -D /var/lib/postgresql/data -R -P

[ ] 9. Bildirimleri gönder
      - DevOps ekibine durum raporu
      - Yönetim özet bilgi
```

#### 4.2.3 Redis Manuel Failover

```
[ ] 1. Mevcut master durumunu kontrol et
      $ redis-cli -h master-host PING
      $ redis-cli -h sentinel-1 -p 26379 SENTINEL get-master-addr-by-name market-master

[ ] 2. Manuel failover başlat
      $ redis-cli -h sentinel-1 -p 26379 SENTINEL failover market-master

[ ] 3. Yeni master'ı doğrula
      $ redis-cli -h sentinel-1 -p 26379 SENTINEL get-master-addr-by-name market-master

[ ] 4. Uygulama bağlantılarını doğrula
```

#### 4.2.4 Kontrol Listesi

- [ ] Manuel failover checklist basılı kopyası mevcut
- [ ] İlgili tüm şifreler güvenli kasada (vault) saklanıyor
- [ ] En az 2 kişi manuel failover yapabilecek bilgi düzeyinde

---

### 4.3 DNS Güncelleme

#### 4.3.1 Gereksinim

Failover sonrası DNS kayıtlarının hızlıca güncellenerek trafiğin yeni sunuculara yönlendirilmesi.

#### 4.3.2 Uygulama Detayı

**DNS Yapısı:**

| Kayıt | Tür | TTL | Değer | Açıklama |
|-------|-----|-----|-------|----------|
| `api.market.com.tr` | A | 60 sn | 10.0.0.100 | API Load Balancer (düşük TTL) |
| `pos.market.com.tr` | A | 60 sn | 10.0.0.100 | POS Gateway |
| `db-primary.internal` | A | 30 sn | 10.0.0.1 | İç ağ DB primary |
| `db-standby.internal` | A | 30 sn | 10.0.0.2 | İç ağ DB standby |

**Failover DNS Güncelleme Scripti:**

```bash
#!/bin/bash
# /scripts/dns_failover.sh
NEW_PRIMARY_IP="$1"

# Cloudflare API örneği
curl -X PUT "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/dns_records/$RECORD_ID" \
  -H "Authorization: Bearer $CF_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{
    "type": "A",
    "name": "api.market.com.tr",
    "content": "'$NEW_PRIMARY_IP'",
    "ttl": 60,
    "proxied": false
  }'

echo "DNS güncellendi: api.market.com.tr -> $NEW_PRIMARY_IP"
```

- **Önemli:** DNS TTL değerleri düşük (60 sn) tutularak failover sonrası hızlı geçiş sağlanır.
- İç ağ için `/etc/hosts` veya iç DNS sunucusu (CoreDNS) kullanılır.

#### 4.3.3 Kontrol Listesi

- [ ] Dış DNS TTL değerleri 60 sn veya altında
- [ ] DNS güncelleme API erişim bilgileri güvenli kasada
- [ ] DNS güncelleme scripti test edildi
- [ ] İç ağ DNS yapılandırması belgelendi

---

## 5. Kurtarma Prosedürleri

### 5.1 Veritabanı Restore (Full + PITR)

#### 5.1.1 Gereksinim

Veritabanının tam yedekten veya belirli bir zaman noktasına (PITR) geri yüklenebilmesi.

#### 5.1.2 Full Restore Prosedürü

```bash
#!/bin/bash
# /scripts/pg_full_restore.sh
BACKUP_DIR="$1"  # Örn: /backup/pg_basebackup/20260325_020000

echo "=== PostgreSQL Full Restore ==="

# 1. Mevcut veriyi yedekle (güvenlik için)
pg_ctl stop -D /var/lib/postgresql/data -m fast
mv /var/lib/postgresql/data /var/lib/postgresql/data_old_$(date +%s)

# 2. Yedekten restore et
mkdir -p /var/lib/postgresql/data
tar xzf "$BACKUP_DIR/base.tar.gz" -C /var/lib/postgresql/data

# 3. Yetkileri düzenle
chown -R postgres:postgres /var/lib/postgresql/data
chmod 700 /var/lib/postgresql/data

# 4. PostgreSQL'i başlat
pg_ctl start -D /var/lib/postgresql/data -l /var/log/postgresql/restore.log

# 5. Doğrulama
psql -c "SELECT count(*) as tablo_sayisi FROM information_schema.tables WHERE table_schema='public';"
psql -c "SELECT max(created_at) as son_islem FROM sales;"
```

#### 5.1.3 PITR (Point-in-Time Recovery) Prosedürü

```bash
#!/bin/bash
# /scripts/pg_pitr_restore.sh
TARGET_TIME="$1"  # Örn: "2026-03-25 14:30:00+03"

echo "=== PostgreSQL PITR: $TARGET_TIME ==="

# 1. PostgreSQL'i durdur
pg_ctl stop -D /var/lib/postgresql/data -m fast

# 2. Son tam yedekten restore et
LATEST_BACKUP=$(ls -td /backup/pg_basebackup/*/ | head -1)
rm -rf /var/lib/postgresql/data/*
tar xzf "$LATEST_BACKUP/base.tar.gz" -C /var/lib/postgresql/data

# 3. Recovery konfigürasyonu oluştur
cat > /var/lib/postgresql/data/postgresql.auto.conf << EOF
restore_command = 'cp /backup/wal_archive/%f %p'
recovery_target_time = '$TARGET_TIME'
recovery_target_action = 'promote'
EOF

# 4. Recovery signal dosyası oluştur
touch /var/lib/postgresql/data/recovery.signal

# 5. PostgreSQL'i başlat (recovery modunda açılır)
pg_ctl start -D /var/lib/postgresql/data -l /var/log/postgresql/pitr.log

# 6. Recovery tamamlanana kadar bekle
while psql -c "SELECT pg_is_in_recovery();" | grep -q 't'; do
  echo "Recovery devam ediyor..."
  sleep 5
done

echo "PITR tamamlandı: $TARGET_TIME"

# 7. Doğrulama
psql -c "SELECT max(created_at) FROM sales;"
```

#### 5.1.4 Kontrol Listesi

- [ ] Full restore prosedürü belgelenmiş ve test edilmiş
- [ ] PITR prosedürü belgelenmiş ve test edilmiş
- [ ] WAL arşivlerinin bütünlüğü doğrulanıyor
- [ ] Restore sonrası veri doğrulama sorguları hazır

---

### 5.2 Redis Restore

#### 5.2.1 Gereksinim

Redis verilerinin yedekten geri yüklenmesi; özellikle POS satış kuyruğu verilerinin korunması.

#### 5.2.2 Uygulama Detayı

```bash
#!/bin/bash
# /scripts/redis_restore.sh
BACKUP_DIR="$1"  # Örn: /backup/redis/20260325_020000

echo "=== Redis Restore ==="

# 1. Redis'i durdur
redis-cli SHUTDOWN NOSAVE

# 2. AOF restore (öncelikli - daha güncel veri)
if [ -f "$BACKUP_DIR/appendonly.aof" ]; then
  echo "AOF'tan restore ediliyor..."
  redis-check-aof --fix "$BACKUP_DIR/appendonly.aof"
  cp "$BACKUP_DIR/appendonly.aof" /data/redis/appendonly.aof
fi

# 3. RDB restore (AOF yoksa)
if [ ! -f "$BACKUP_DIR/appendonly.aof" ] && [ -f "$BACKUP_DIR/dump.rdb" ]; then
  echo "RDB'den restore ediliyor..."
  redis-check-rdb "$BACKUP_DIR/dump.rdb"
  cp "$BACKUP_DIR/dump.rdb" /data/redis/dump.rdb
fi

# 4. Yetkileri düzenle
chown redis:redis /data/redis/*

# 5. Redis'i başlat
redis-server /etc/redis/redis.conf

# 6. Doğrulama
sleep 3
redis-cli DBSIZE
redis-cli INFO keyspace
```

#### 5.2.3 Kontrol Listesi

- [ ] AOF ve RDB restore prosedürleri belgelenmiş
- [ ] `redis-check-aof` ve `redis-check-rdb` araçları mevcut
- [ ] Restore sonrası keyspace doğrulama yapılıyor
- [ ] Sentinel cluster restore sonrası yeniden yapılandırılıyor

---

### 5.3 Uygulama Yeniden Başlatma

#### 5.3.1 Gereksinim

Felaket sonrası tüm uygulama bileşenlerinin doğru sırada ve doğru konfigürasyonla başlatılması.

#### 5.3.2 Başlatma Sırası

```
1. PostgreSQL (Primary)
   │   └─ Doğrulama: pg_isready
   ▼
2. PostgreSQL (Standby) + Replication doğrulama
   │   └─ Doğrulama: pg_stat_replication
   ▼
3. Redis Master
   │   └─ Doğrulama: redis-cli PING
   ▼
4. Redis Slave + Sentinel
   │   └─ Doğrulama: SENTINEL get-master-addr-by-name
   ▼
5. Uygulama Sunucuları (API)
   │   └─ Doğrulama: /api/health endpoint
   ▼
6. Nginx Load Balancer
   │   └─ Doğrulama: curl -I https://api.market.com.tr
   ▼
7. POS Terminal Bağlantıları
   │   └─ Doğrulama: POS test satışı
   ▼
8. Arka Plan Servisleri (job scheduler, sync)
      └─ Doğrulama: Hangfire dashboard
```

**Başlatma Scripti:**

```bash
#!/bin/bash
# /scripts/full_startup.sh

echo "=== SİSTEM BAŞLATMA PROSEDÜRÜ ==="

# 1. PostgreSQL
echo "[1/8] PostgreSQL başlatılıyor..."
docker compose up -d postgres-primary
sleep 10
until pg_isready -h localhost -p 5432; do sleep 2; done
echo "PostgreSQL Primary: OK"

docker compose up -d postgres-standby
sleep 5

# 2. Redis
echo "[3/8] Redis başlatılıyor..."
docker compose up -d redis-master redis-slave sentinel-1 sentinel-2 sentinel-3
sleep 5
redis-cli -h localhost PING

# 3. Uygulama
echo "[5/8] Uygulama sunucuları başlatılıyor..."
docker compose up -d market-api-1 market-api-2
sleep 10

# 4. Nginx
echo "[6/8] Nginx başlatılıyor..."
docker compose up -d nginx
sleep 3

# 5. Health check
echo "[7/8] Sistem sağlık kontrolü..."
curl -sf http://localhost/api/health | jq .

# 6. Sonuç
echo "[8/8] Başlatma tamamlandı."
```

#### 5.3.3 Kontrol Listesi

- [ ] Başlatma sırası belgelenmiş
- [ ] Her bileşen için health check doğrulaması mevcut
- [ ] Başlatma scripti test edilmiş
- [ ] POS terminal test satışı prosedürü hazır

---

### 5.4 Veri Tutarlılık Kontrolü

#### 5.4.1 Gereksinim

Kurtarma sonrası verilerin tutarlılığının doğrulanması; satış, stok ve muhasebe verilerinin uyumlu olması.

#### 5.4.2 Uygulama Detayı

**Tutarlılık Kontrol Sorguları:**

```sql
-- 1. Satış - Ödeme Tutarlılığı
SELECT
  'Satis-Odeme Uyumsuzlugu' AS kontrol,
  count(*) AS sorunlu_kayit
FROM sales s
LEFT JOIN payments p ON s.id = p.sale_id
WHERE p.id IS NULL AND s.status = 'completed';

-- 2. Stok Tutarlılığı
SELECT
  'Stok Uyumsuzlugu' AS kontrol,
  p.id, p.name,
  p.current_stock,
  COALESCE(calc.calculated_stock, 0) AS hesaplanan_stok
FROM products p
LEFT JOIN (
  SELECT product_id,
    SUM(CASE WHEN type = 'in' THEN quantity ELSE -quantity END) AS calculated_stock
  FROM stock_movements
  GROUP BY product_id
) calc ON p.id = calc.product_id
WHERE p.current_stock != COALESCE(calc.calculated_stock, 0);

-- 3. Kasa Tutarlılığı
SELECT
  'Kasa Uyumsuzlugu' AS kontrol,
  r.id AS register_id,
  r.current_balance,
  COALESCE(SUM(t.amount), 0) AS hesaplanan_bakiye
FROM registers r
LEFT JOIN register_transactions t ON r.id = t.register_id
GROUP BY r.id, r.current_balance
HAVING r.current_balance != COALESCE(SUM(t.amount), 0);

-- 4. Fatura Numarası Sürekliliği
SELECT
  'Eksik Fatura Numarasi' AS kontrol,
  generate_series AS eksik_numara
FROM generate_series(
  (SELECT MIN(invoice_number) FROM invoices),
  (SELECT MAX(invoice_number) FROM invoices)
)
LEFT JOIN invoices ON generate_series = invoice_number
WHERE invoice_number IS NULL;

-- 5. Son İşlem Zamanı Kontrolü
SELECT
  'Son Islem Zamani' AS kontrol,
  MAX(created_at) AS son_islem,
  NOW() - MAX(created_at) AS gecen_sure
FROM sales;
```

**Otomatik Tutarlılık Kontrol Scripti:**

```bash
#!/bin/bash
# /scripts/data_consistency_check.sh

REPORT="/var/log/consistency_$(date +%Y%m%d_%H%M%S).log"
ERRORS=0

echo "=== VERİ TUTARLILIK KONTROLÜ ===" | tee $REPORT

# Her sorguyu çalıştır ve sonucu kontrol et
for CHECK in "satis_odeme" "stok" "kasa" "fatura"; do
  RESULT=$(psql -t -A -f "/scripts/checks/${CHECK}.sql" market_db)
  if [ "$RESULT" != "0" ] && [ -n "$RESULT" ]; then
    echo "HATA: $CHECK kontrolü - $RESULT sorunlu kayıt" | tee -a $REPORT
    ERRORS=$((ERRORS + 1))
  else
    echo "OK: $CHECK kontrolü" | tee -a $REPORT
  fi
done

if [ $ERRORS -gt 0 ]; then
  echo "SONUC: $ERRORS HATA BULUNDU" | tee -a $REPORT
  # Alarm gönder
  curl -X POST "$WEBHOOK_URL" -d "{\"text\":\"ALARM: Veri tutarlılık kontrolünde $ERRORS hata!\"}"
  exit 1
fi

echo "SONUC: TUM KONTROLLER BASARILI" | tee -a $REPORT
```

#### 5.4.3 Kontrol Listesi

- [ ] Tutarlılık kontrol sorguları hazır ve test edilmiş
- [ ] Kurtarma sonrası otomatik çalışacak script kurulu
- [ ] Uyumsuzluk durumunda düzeltme prosedürü belgelenmiş
- [ ] Sonuçlar raporlanıyor ve arşivleniyor

---

## 6. Felaket Senaryoları

### 6.1 Tek Sunucu Arızası

#### 6.1.1 Senaryo Tanımı

Tek bir sunucu (uygulama, veritabanı veya Redis) donanım arızası, işletim sistemi çökmesi veya ağ kesintisi nedeniyle erişilemez hale gelir.

#### 6.1.2 Etki Analizi ve Müdahale

| Arızalanan Sunucu | Etki | Otomatik Kurtarma | RTO |
|-------------------|------|-------------------|-----|
| Uygulama Sunucusu #1 | Düşük - Diğer instance'lar trafik alır | Nginx otomatik yönlendirir | < 30 sn |
| Uygulama Sunucusu (tümü) | Yüksek - API erişilemez | Docker restart policy | < 5 dk |
| PostgreSQL Primary | Yüksek - Yazma durur | Patroni/repmgr failover | < 1 dk |
| PostgreSQL Standby | Düşük - Okuma performansı düşer | Uyarı, yeniden kurulum | < 30 dk |
| Redis Master | Orta - Oturumlar kaybolabilir | Sentinel failover | < 30 sn |
| Nginx LB | Kritik - Tüm trafik durur | Keepalived ile VIP failover | < 10 sn |

#### 6.1.3 Müdahale Prosedürü

```
1. Alarm değerlendir (hangi sunucu, hangi bileşen)
2. Otomatik failover çalıştı mı kontrol et
3. Çalışmadıysa → Manuel failover checklist (Bölüm 4.2)
4. Arızalı sunucuyu incele (donanım, disk, ağ)
5. Sunucuyu onar veya yeniden kur
6. Cluster'a yeniden dahil et
7. Olay raporu oluştur
```

#### 6.1.4 Kontrol Listesi

- [ ] Her bileşen için failover mekanizması tanımlı
- [ ] İzleme araçları 7/24 aktif
- [ ] Yedek donanım veya bulut kaynakları hazır
- [ ] Müdahale süresi SLA ile uyumlu

---

### 6.2 Veri Merkezi Kaybı

#### 6.2.1 Senaryo Tanımı

Doğal afet, yangın, uzun süreli elektrik kesintisi veya ağ altyapısı arızası nedeniyle ana veri merkezi tamamen erişilemez hale gelir.

#### 6.2.2 Uygulama Detayı

**DR Site Mimarisi:**

```
    ┌──────────────────────────┐         ┌──────────────────────────┐
    │     ANA VERİ MERKEZİ     │         │     DR SITE (Uzak)       │
    │                          │         │                          │
    │  ┌──────┐  ┌──────────┐ │   WAL   │ ┌──────────┐  ┌──────┐ │
    │  │ App  │  │ PG       │ │ ──────► │ │ PG       │  │ App  │ │
    │  │ x2   │  │ Primary  │ │ Archive │ │ Standby  │  │ x1   │ │
    │  └──────┘  └──────────┘ │         │ └──────────┘  └──────┘ │
    │  ┌──────┐  ┌──────────┐ │  Redis  │ ┌──────────┐  ┌──────┐ │
    │  │Redis │  │  Nginx   │ │ ──────► │ │ Redis    │  │Nginx │ │
    │  │Master│  │   LB     │ │  Repli  │ │ Slave    │  │  LB  │ │
    │  └──────┘  └──────────┘ │         │ └──────────┘  └──────┘ │
    └──────────────────────────┘         └──────────────────────────┘
```

**DR Aktivasyon Prosedürü:**

```
[ ] 1. Ana veri merkezi kaybı teyit edildi (en az 2 iletişim kanalı denenmiş)
[ ] 2. DR aktivasyon kararı alındı (CTO / IT Müdürü onayı)
[ ] 3. DR site'ta PostgreSQL promote edildi
[ ] 4. DR site'ta Redis master yapılandırıldı
[ ] 5. DR site'ta uygulama sunucuları başlatıldı
[ ] 6. DNS kayıtları DR site IP'lerine güncellendi
[ ] 7. POS terminalleri yeni endpoint'e yönlendirildi
[ ] 8. Test satışı yapıldı ve doğrulandı
[ ] 9. Tüm mağazalar bilgilendirildi
[ ] 10. İzleme araçları DR site'ı gösteriyor
```

#### 6.2.3 Kontrol Listesi

- [ ] DR site altyapısı hazır ve güncel
- [ ] WAL arşivleri DR site'a sürekli aktarılıyor
- [ ] DR site aktivasyon prosedürü yılda 2 kez tatbikat edilmiş
- [ ] POS terminalleri DR endpoint'e geçiş yapabiliyor
- [ ] DNS güncelleme otomatize edilmiş

---

### 6.3 Veri Bozulması

#### 6.3.1 Senaryo Tanımı

Yazılım hatası, disk arızası veya insan hatası nedeniyle veritabanında veri bozulması veya yanlış veri girişi oluşur.

#### 6.3.2 Uygulama Detayı

**Tespit Mekanizmaları:**

- PostgreSQL `data_checksums` aktif (`initdb --data-checksums`)
- Uygulama katmanında veri doğrulama kuralları
- Düzenli tutarlılık kontrol sorguları (Bölüm 5.4)
- Anomali tespiti (beklenmedik stok hareketleri, anormal satış tutarları)

**Kurtarma Senaryoları:**

| Bozulma Türü | Kurtarma Yöntemi | Tahmini Süre |
|--------------|------------------|--------------|
| Tek tablo bozulması | pg_dump ile tablo restore | 15-30 dk |
| Yanlış toplu güncelleme | PITR (hata anından öncesine) | 30-60 dk |
| Disk seviyesi bozulma | Full restore + WAL replay | 1-2 saat |
| İndeks bozulması | REINDEX | 5-15 dk |

**PITR ile Kurtarma Akışı:**

```
1. Bozulma zamanını tespit et (loglar, audit trail)
2. Yeni bir sunucuda PITR çalıştır (bozulmadan 1 dk öncesine)
3. Bozuk tabloları karşılaştır (production vs PITR)
4. Yalnızca etkilenen verileri geri yükle (pg_dump --table)
5. Tutarlılık kontrolü çalıştır
6. Bozulma kök nedenini analiz et ve düzelt
```

#### 6.3.3 Kontrol Listesi

- [ ] `data_checksums` aktif
- [ ] Audit trail tüm kritik tablolarda aktif
- [ ] PITR prosedürü test edilmiş
- [ ] Veri bozulması tespit alarm kuralları tanımlı

---

### 6.4 Ransomware

#### 6.4.1 Senaryo Tanımı

Fidye yazılımı saldırısı ile sunucuların şifrelenmesi veya verilerin erişilemez hale gelmesi.

#### 6.4.2 Uygulama Detayı

**Önleme Katmanları:**

```
Katman 1: Ağ Güvenliği
├── Güvenlik duvarı kuralları (minimum erişim prensibi)
├── Ağ segmentasyonu (VLAN: sunucular, POS, ofis)
├── VPN ile uzak erişim
└── IDS/IPS aktif

Katman 2: Sunucu Güvenliği
├── Güncel işletim sistemi ve yamalar
├── Antivirüs/EDR yazılımı
├── Yalnızca gerekli portlar açık
├── Root/Admin erişimi kısıtlı (sudo loglaması)
└── Docker imajları güvenilir kaynaklardan

Katman 3: Yedekleme Güvenliği
├── 3-2-1 kuralı (3 kopya, 2 farklı ortam, 1 offsite)
├── Yedekler immutable (değiştirilemez) depolamada
├── Air-gapped yedek (ağdan izole)
├── Yedek şifreleme (AES-256)
└── Yedeklere erişim ayrı kimlik doğrulama ile
```

**Ransomware Müdahale Planı:**

```
[ ] 1. HEMEN: Etkilenen sunucuları ağdan izole et
[ ] 2. Yayılma kapsamını belirle (hangi sunucular etkilendi?)
[ ] 3. Etkilenmemiş yedekleri tespit et ve koru
[ ] 4. Güvenlik ekibini ve yönetimi bilgilendir
[ ] 5. Gerekirse kolluk kuvvetlerini bilgilendir
[ ] 6. FİDYE ÖDEME (kesinlikle ödemeyin)
[ ] 7. Temiz ortamda sistemleri yeniden kur
[ ] 8. Doğrulanmış yedeklerden restore et
[ ] 9. Güvenlik açığını belirle ve kapat
[ ] 10. Tüm şifreleri değiştir
[ ] 11. Sistemleri kademeli olarak devreye al
[ ] 12. Olay sonrası rapor hazırla
```

**Immutable Yedekleme Stratejisi:**

```bash
# S3 Object Lock ile değiştirilemez yedek
aws s3api put-object \
  --bucket market-backups-immutable \
  --key "pg_backup_$(date +%Y%m%d).tar.gz" \
  --body /backup/pg_basebackup/latest.tar.gz \
  --object-lock-mode COMPLIANCE \
  --object-lock-retain-until-date "$(date -d '+90 days' --iso-8601=seconds)"
```

#### 6.4.3 Kontrol Listesi

- [ ] Ağ segmentasyonu uygulanmış
- [ ] 3-2-1 yedekleme kuralına uyuluyor
- [ ] Immutable yedekleme aktif (S3 Object Lock veya benzeri)
- [ ] Air-gapped yedek mevcut (aylık)
- [ ] EDR/antivirüs tüm sunucularda aktif
- [ ] Ransomware müdahale planı tüm IT ekibine dağıtılmış
- [ ] Yılda 1 kez ransomware tatbikatı yapılıyor

---

## 7. İletişim Planı

### 7.1 Gereksinim

Felaket durumunda doğru kişilerin, doğru zamanda, doğru kanallardan bilgilendirilmesi; panik ve bilgi kirliliğinin önlenmesi.

### 7.2 Uygulama Detayı

**Eskalasyon Seviyeleri:**

| Seviye | Durum | Bilgilendirilecekler | Süre | Kanal |
|--------|-------|---------------------|------|-------|
| **S1 - Bilgi** | Tek bileşen uyarısı, otomatik kurtarma çalıştı | DevOps ekibi | Anında | Slack #ops-alerts |
| **S2 - Uyarı** | Bileşen arızası, manuel müdahale gerekli | DevOps + IT Müdürü | 5 dk içinde | Slack + Telefon |
| **S3 - Kritik** | Hizmet kesintisi, müşteri etkileniyor | IT Müdürü + Genel Müdür + Mağaza Müdürleri | 15 dk içinde | Telefon + SMS |
| **S4 - Felaket** | Veri merkezi kaybı, DR aktivasyon | Tüm yönetim + Hukuk + Tedarikçiler | 30 dk içinde | Telefon + SMS + E-posta |

**İletişim Zinciri:**

```
Alarm Tetiklendi
    │
    ▼
DevOps Nöbetçi (7/24)
    │
    ├─► S1: Slack bildirimi, self-service çözüm
    │
    ├─► S2: IT Müdürü aranır
    │       └─► Çözüm 30 dk içinde → S1'e düşür
    │       └─► Çözüm yok → S3'e yükselt
    │
    ├─► S3: Genel Müdür bilgilendirilir
    │       ├─► Mağaza müdürlerine SMS
    │       ├─► Müşteri hizmetleri bilgilendirilir
    │       └─► Çözüm 2 saat içinde → S2'ye düşür
    │
    └─► S4: Kriz masası toplanır
            ├─► DR aktivasyon kararı
            ├─► Hukuk danışman bilgilendirilir
            ├─► Tedarikçiler bilgilendirilir
            └─► Düzenli durum güncellemeleri (her 30 dk)
```

**İletişim Listesi:**

| Rol | İsim | Telefon | E-posta | Yedek Kişi |
|-----|------|---------|---------|------------|
| DevOps Nöbetçi | (Nöbet listesi) | +90 5XX XXX XX XX | devops@market.com.tr | Nöbet yedek |
| IT Müdürü | [Ad Soyad] | +90 5XX XXX XX XX | it-mudur@market.com.tr | [Yedek Ad Soyad] |
| Genel Müdür | [Ad Soyad] | +90 5XX XXX XX XX | gm@market.com.tr | [Yedek Ad Soyad] |
| Hukuk Danışman | [Ad Soyad] | +90 5XX XXX XX XX | hukuk@market.com.tr | - |
| DB Yöneticisi | [Ad Soyad] | +90 5XX XXX XX XX | dba@market.com.tr | [Yedek Ad Soyad] |

**Bildirim Şablonları:**

```
--- S3 Bildirim Şablonu (SMS) ---
[MARKET-IT] KRİTİK ARIZA
Zaman: {tarih_saat}
Etkilenen: {bileşen}
Durum: {açıklama}
Tahmini Çözüm: {süre}
İletişim: {nöbetçi_tel}

--- S4 Bildirim Şablonu (E-posta) ---
Konu: [FELAKET] DR Aktivasyonu - {tarih}
Durum: {detaylı_açıklama}
Etkilenen Sistemler: {liste}
Alınan Aksiyonlar: {aksiyonlar}
Tahmini Kurtarma: {süre}
Bir sonraki güncelleme: {zaman}
```

### 7.3 Kontrol Listesi

- [ ] İletişim listesi güncel (aylık güncelleme)
- [ ] Tüm ekip üyeleri eskalasyon prosedürünü biliyor
- [ ] Nöbet çizelgesi oluşturulmuş
- [ ] Bildirim şablonları hazır
- [ ] Alternatif iletişim kanalları tanımlı (ana kanal çöktüğünde)
- [ ] KVKK kapsamında veri ihlali bildirimi süreci entegre (72 saat)

---

## 8. Tatbikat Takvimi

### 8.1 Gereksinim

DR planının kağıt üzerinde kalmaması; gerçek senaryolarla test edilmesi ve eksiklerin belirlenmesi.

### 8.2 Uygulama Detayı

**Yıllık Tatbikat Planı:**

| Tatbikat | Dönem | Kapsam | Süre | Katılımcılar |
|----------|-------|--------|------|-------------|
| **DR Tatbikatı #1** | Haziran (H1 sonu) | Tek sunucu arızası + Failover | 4 saat | DevOps + DBA |
| **DR Tatbikatı #2** | Aralık (H2 sonu) | Tam DR aktivasyonu (veri merkezi kaybı simülasyonu) | 8 saat | Tüm IT + Mağaza temsilcileri |
| Backup Restore Testi | Her hafta (otomatik) | Yedek doğrulama | 1 saat | Otomatik (DevOps izler) |
| Failover Testi | Üç ayda bir | PostgreSQL + Redis failover | 2 saat | DevOps + DBA |
| İletişim Testi | Üç ayda bir | Eskalasyon zinciri testi | 30 dk | Tüm ekip |
| Güvenlik Tatbikatı | Yılda 1 | Ransomware senaryosu | 4 saat | IT + Güvenlik + Yönetim |

**Tatbikat Prosedürü:**

```
1. HAZIRLIK (Tatbikat öncesi 1 hafta)
   [ ] Tatbikat senaryosu hazırlandı
   [ ] Katılımcılar bilgilendirildi
   [ ] Gerekli izinler alındı
   [ ] İzleme araçları hazır
   [ ] Geri dönüş planı hazır (tatbikat başarısız olursa)

2. UYGULAMA (Tatbikat günü)
   [ ] Tatbikat başlangıç saati kayıt edildi
   [ ] Senaryo tetiklendi
   [ ] Her adım zaman damgası ile loglandı
   [ ] RPO/RTO ölçümleri yapıldı
   [ ] Veri tutarlılık kontrolü yapıldı
   [ ] Tatbikat bitiş saati kayıt edildi

3. DEĞERLENDİRME (Tatbikat sonrası 1 hafta içinde)
   [ ] Tatbikat raporu hazırlandı
   [ ] Gerçekleşen vs hedef RPO/RTO karşılaştırıldı
   [ ] Tespit edilen eksikler listelendi
   [ ] İyileştirme aksiyonları belirlendi
   [ ] Aksiyonlar sorumlu ve tarihleri ile atandı
   [ ] Rapor yönetimle paylaşıldı
```

**Tatbikat Rapor Şablonu:**

```
=== DR TATBİKAT RAPORU ===
Tarih: {tarih}
Senaryo: {senaryo_açıklaması}
Katılımcılar: {isim_listesi}

SONUÇLAR:
| Metrik          | Hedef    | Gerçekleşen | Durum |
|-----------------|----------|-------------|-------|
| RPO (DB)        | < 1 dk   | {x} dk      | OK/NOK|
| RTO (DB)        | < 15 dk  | {x} dk      | OK/NOK|
| RTO (Redis)     | < 5 dk   | {x} dk      | OK/NOK|
| RTO (Uygulama)  | < 10 dk  | {x} dk      | OK/NOK|
| Veri Tutarlılığı| %100     | {x}%        | OK/NOK|

TESPİT EDİLEN EKSİKLER:
1. {eksik_1} - Öncelik: {yüksek/orta/düşük}
2. {eksik_2} - Öncelik: {yüksek/orta/düşük}

İYİLEŞTİRME AKSİYONLARI:
| Aksiyon | Sorumlu | Termin | Durum |
|---------|---------|--------|-------|
| {aksiyon_1} | {isim} | {tarih} | Açık |
| {aksiyon_2} | {isim} | {tarih} | Açık |
```

### 8.3 Kontrol Listesi

- [ ] Yıllık tatbikat takvimi onaylandı
- [ ] Her tatbikat için senaryo hazırlanmış
- [ ] Tatbikat raporları arşivleniyor
- [ ] Önceki tatbikat aksiyonları kapanmış
- [ ] Yönetim tatbikat sonuçlarından haberdar
- [ ] Tatbikat sonuçlarına göre DR planı güncelleniyor
