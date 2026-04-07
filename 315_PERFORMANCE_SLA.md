# 315 - Performans ve SLA Hedefleri

> **Proje:** Perakende ERP + POS Sistemi
> **Kapsam:** 1 Merkez Depo, 14 Mağaza (Türkiye)
> **Teknoloji:** ASP.NET Core 8, PostgreSQL, Redis, Docker, React, Nginx

---

## 1. SLA Hedefleri

### 1.1 Sistem Erişilebilirliği (Uptime)

| Metrik | Hedef | Açıklama |
|--------|-------|----------|
| **Yıllık Uptime** | %99.9 | Yıllık maksimum 8 saat 45 dakika kesinti |
| **Aylık Uptime** | %99.9 | Aylık maksimum 43 dakika kesinti |
| **Planlı Bakım** | Ayda 1 kez, maks 2 saat | Gece 02:00-04:00 arası |
| **POS Offline Modu** | %100 | İnternet kesilse bile satış yapılabilmeli |

**Uptime Hesaplama Formülü:**

```
Uptime % = ((Toplam Dakika - Plansız Kesinti Dakikası) / Toplam Dakika) * 100

Yıllık:  525.600 dakika - 525,6 dakika = %99.9
Aylık:   43.800 dakika  - 43,8 dakika  = %99.9
```

**Planlı bakım kesintileri** uptime hesabına dahil edilmez.

### 1.2 POS Satış İşlemi Yanıt Süreleri

| İşlem | Hedef Süre | Kritiklik |
|-------|-----------|-----------|
| **Barkod okutma -> sepete ekleme** | <100ms | Kritik |
| **Ürün arama (isme göre)** | <200ms | Yüksek |
| **Sepet toplam hesaplama** | <50ms | Kritik |
| **İndirim/kampanya uygulama** | <150ms | Yüksek |
| **Ödeme tamamlama (nakit)** | <300ms | Kritik |
| **Ödeme tamamlama (kredi kartı)** | <500ms (banka süresi hariç) | Kritik |
| **Fiş yazdırma komutu gönderme** | <100ms | Yüksek |
| **Gün sonu kapanış (Z raporu)** | <5s | Orta |
| **Satış iptali/iade** | <500ms | Yüksek |

**Uçtan uca satış senaryosu:**

```
Müşteri kasaya gelir
  |-- Barkod okutma x 10 ürün:  10 x 100ms = ~1s
  |-- Kampanya hesaplama:        150ms
  |-- Müşteri kartı okutma:      200ms
  |-- Ödeme (nakit):             300ms
  |-- Fiş yazdırma:              100ms
  |── Toplam:                    ~1.75s (hedef: <3s)
```

### 1.3 Admin Panel Yanıt Süreleri

| İşlem | Hedef Süre | Açıklama |
|-------|-----------|----------|
| **Sayfa yükleme (ilk)** | <2s | İlk anlamlı içerik (FCP) |
| **Sayfa geçişleri (SPA)** | <500ms | React router geçişleri |
| **Dashboard yükleme** | <3s | Tüm widget'lar dahil |
| **Form kaydetme** | <1s | Ürün/müşteri/tedarikçi CRUD |
| **Tablo listeleme (sayfalı)** | <1s | 50 kayıt/sayfa |
| **Arama (autocomplete)** | <300ms | Her tuş vuruşunda (debounce 300ms) |

### 1.4 API Yanıt Süreleri

| İşlem Tipi | Hedef Süre | Örnek |
|-----------|-----------|-------|
| **Liste sorgulama (GET /list)** | <300ms | Ürün listesi, müşteri listesi |
| **Detay sorgulama (GET /id)** | <200ms | Ürün detayı, sipariş detayı |
| **Yazma işlemi (POST/PUT)** | <500ms | Ürün ekleme, sipariş oluşturma |
| **Silme işlemi (DELETE)** | <300ms | Soft delete |
| **Toplu işlem (batch)** | <2s | Toplu fiyat güncelleme (100 ürün) |
| **Dosya yükleme** | <5s | Ürün resmi (max 5MB) |

### 1.5 Rapor Sorgu Süreleri

| Rapor Tipi | Hedef Süre | Örnek |
|-----------|-----------|-------|
| **Basit raporlar** | <5s | Günlük satış özeti, stok durumu |
| **Orta karmaşık raporlar** | <10s | Haftalık satış analizi, kategori bazlı |
| **Karmaşık raporlar** | <15s | Aylık kar/zarar, trend analizi |
| **Çok karmaşık raporlar** | <30s | Yıllık mali rapor, çapraz analiz |
| **Dışa aktarım (Excel)** | <30s | 100.000 satıra kadar |

**Not:** 15 saniyeyi aşan raporlar arka planda çalıştırılıp kullanıcıya bildirim gönderilecektir.

### 1.6 Eşzamanlı Kullanıcı Kapasitesi

| Kullanıcı Tipi | Eşzamanlı | Açıklama |
|----------------|-----------|----------|
| **Admin panel** | 50 | Merkez ofis + mağaza yöneticileri |
| **POS terminalleri** | 140 | 14 mağaza x 10 kasa (ortalama) |
| **Mobil uygulama** | 30 | Saha personeli, sayım |
| **API entegrasyonları** | 10 | E-fatura, banka, muhasebe |
| **Toplam** | **230** | Pik dönem (kampanya günleri) |

### 1.7 Günlük İşlem Hacmi

| Metrik | Normal Gün | Kampanya Günü (Pik) |
|--------|-----------|-------------------|
| **Satış işlemi** | 30.000 | 50.000 |
| **Satış kalemi** | 120.000 | 200.000 |
| **Stok hareketi** | 300.000 | 500.000 |
| **API çağrısı** | 500.000 | 1.000.000 |
| **Rapor sorgusu** | 1.000 | 2.000 |

---

## 2. Performans Metrikleri ve İzleme

### 2.1 Apdex Skoru Hedefleri

**Apdex (Application Performance Index)** formülü:

```
Apdex = (Memnun + (Toleranslı / 2)) / Toplam İstek

Memnun:    Yanıt süresi <= T (eşik)
Toleranslı: T < Yanıt süresi <= 4T
Memnuniyetsiz: Yanıt süresi > 4T
```

| Servis | T (Eşik) | Hedef Apdex | Minimum Apdex |
|--------|----------|-------------|---------------|
| **POS API** | 200ms | 0.95 | 0.90 |
| **Admin API** | 500ms | 0.90 | 0.85 |
| **Rapor API** | 3s | 0.85 | 0.80 |
| **Web Sayfaları** | 1s | 0.90 | 0.85 |

### 2.2 Yüzdelik Dilim (Percentile) Yanıt Süreleri

| Metrik | POS API | Admin API | Rapor API |
|--------|---------|-----------|-----------|
| **P50 (medyan)** | <100ms | <300ms | <3s |
| **P75** | <150ms | <500ms | <5s |
| **P90** | <200ms | <800ms | <8s |
| **P95** | <300ms | <1s | <12s |
| **P99** | <500ms | <2s | <20s |

### 2.3 Veritabanı Sorgu Süreleri

| Sorgu Tipi | Hedef Süre | Aksiyon Eşiği |
|-----------|-----------|---------------|
| **Basit SELECT (indeksli)** | <10ms | >50ms ise uyarı |
| **JOIN sorgusu (2-3 tablo)** | <50ms | >200ms ise uyarı |
| **Karmaşık sorgu (4+ tablo)** | <200ms | >500ms ise uyarı |
| **Aggregation (GROUP BY)** | <500ms | >2s ise uyarı |
| **INSERT/UPDATE (tekil)** | <20ms | >100ms ise uyarı |
| **Batch INSERT (100 kayıt)** | <200ms | >1s ise uyarı |

**Yavaş sorgu izleme:**

```sql
-- PostgreSQL yavaş sorgu loglama
ALTER SYSTEM SET log_min_duration_statement = 500; -- 500ms üstü logla
ALTER SYSTEM SET log_statement = 'none';
SELECT pg_reload_conf();
```

### 2.4 Redis Önbellek Metrikleri

| Metrik | Hedef | Minimum |
|--------|-------|---------|
| **Hit Rate** | >%95 | >%90 |
| **Miss Rate** | <%5 | <%10 |
| **Ortalama GET süresi** | <1ms | <5ms |
| **Ortalama SET süresi** | <2ms | <10ms |
| **Bellek kullanımı** | <%70 | <%85 |
| **Bağlantı sayısı** | <100 | <200 |

**Önbellek stratejisi:**

```
Önbelleğe alınacak veriler:
├── Ürün bilgileri (TTL: 15 dk)
├── Fiyat listeleri (TTL: 5 dk)
├── Kategori ağacı (TTL: 1 saat)
├── Kampanya kuralları (TTL: 5 dk)
├── Oturum bilgileri (TTL: 8 saat)
├── Mağaza yapılandırmaları (TTL: 30 dk)
└── Dashboard widget verileri (TTL: 1 dk)
```

### 2.5 Sistem Kaynak İzleme

| Metrik | Uyarı Eşiği | Kritik Eşik |
|--------|-------------|-------------|
| **CPU kullanımı** | >%70 | >%85 |
| **RAM kullanımı** | >%75 | >%90 |
| **Disk kullanımı** | >%70 | >%85 |
| **Disk I/O wait** | >%20 | >%40 |
| **Ağ bant genişliği** | >%60 | >%80 |
| **Docker container restart** | >0 (uyarı) | >3/saat (kritik) |

### 2.6 İzleme Araçları ve Yapılandırma

```
Monitoring Stack:
├── Prometheus         -> Metrik toplama
├── Grafana            -> Dashboard ve görselleştirme
├── Loki               -> Log toplama
├── Jaeger / Zipkin    -> Distributed tracing
├── AlertManager       -> Alarm yönetimi
├── Healthchecks.io    -> Uptime izleme
└── Seq / ELK          -> Yapısal log analizi
```

**ASP.NET Core tarafı:**

```csharp
// Program.cs - Metrik ve sağlık kontrolü yapılandırması
builder.Services.AddHealthChecks()
    .AddNpgSql(connectionString, name: "postgresql")
    .AddRedis(redisConnection, name: "redis")
    .AddDiskStorageHealthCheck(opt => opt.AddDrive("/", 1024)) // min 1GB boş alan
    .AddProcessAllocatedMemoryHealthCheck(512); // max 512MB

builder.Services.AddOpenTelemetry()
    .WithMetrics(metrics =>
    {
        metrics.AddAspNetCoreInstrumentation();
        metrics.AddHttpClientInstrumentation();
        metrics.AddRuntimeInstrumentation();
        metrics.AddPrometheusExporter();
    })
    .WithTracing(tracing =>
    {
        tracing.AddAspNetCoreInstrumentation();
        tracing.AddNpgsql();
        tracing.AddRedisInstrumentation();
    });
```

---

## 3. Kapasite Planlama

### 3.1 Sunucu Gereksinimleri

#### Uygulama Sunucusu (API + Web)

| Kaynak | Başlangıç | 1 Yıl Sonra | 3 Yıl Sonra |
|--------|-----------|-------------|-------------|
| **CPU** | 4 vCPU | 8 vCPU | 16 vCPU |
| **RAM** | 8 GB | 16 GB | 32 GB |
| **Disk (SSD)** | 50 GB | 100 GB | 200 GB |
| **Ağ** | 100 Mbps | 200 Mbps | 500 Mbps |

#### Veritabanı Sunucusu (PostgreSQL)

| Kaynak | Başlangıç | 1 Yıl Sonra | 3 Yıl Sonra |
|--------|-----------|-------------|-------------|
| **CPU** | 4 vCPU | 8 vCPU | 16 vCPU |
| **RAM** | 16 GB | 32 GB | 64 GB |
| **Disk (NVMe SSD)** | 100 GB | 300 GB | 1 TB |
| **IOPS** | 3.000 | 6.000 | 10.000 |

#### Redis Sunucusu

| Kaynak | Başlangıç | 1 Yıl Sonra | 3 Yıl Sonra |
|--------|-----------|-------------|-------------|
| **CPU** | 2 vCPU | 2 vCPU | 4 vCPU |
| **RAM** | 4 GB | 8 GB | 16 GB |
| **Disk** | 20 GB | 40 GB | 80 GB |

### 3.2 Veritabanı Büyüme Tahmini

| Tablo Grubu | Günlük Artış | Aylık Artış | Yıllık Artış |
|------------|-------------|-------------|-------------|
| **Satış hareketleri** | ~50.000 satır / ~10 MB | ~1.5M / ~300 MB | ~18M / ~3.5 GB |
| **Satış kalemleri** | ~200.000 satır / ~40 MB | ~6M / ~1.2 GB | ~72M / ~14 GB |
| **Stok hareketleri** | ~500.000 satır / ~80 MB | ~15M / ~2.4 GB | ~180M / ~29 GB |
| **Log kayıtları** | ~100.000 satır / ~20 MB | ~3M / ~600 MB | ~36M / ~7 GB |
| **Diğer** | ~10 MB | ~300 MB | ~3.5 GB |
| **Toplam** | **~160 MB** | **~4.8 GB** | **~57 GB** |

**3 yıllık tahmini veritabanı boyutu:** ~170 GB (indeksler dahil ~250 GB)

### 3.3 Veri Saklama ve Arşivleme Politikası

| Veri Tipi | Aktif Saklama | Arşiv | Toplam Saklama |
|-----------|--------------|-------|---------------|
| **Satış hareketleri** | 2 yıl | 8 yıl (yasal zorunluluk) | 10 yıl |
| **Stok hareketleri** | 1 yıl | 4 yıl | 5 yıl |
| **Log kayıtları** | 3 ay | 9 ay | 1 yıl |
| **Audit trail** | 2 yıl | 8 yıl | 10 yıl |
| **Yedekler** | 30 gün (günlük) | 12 ay (aylık) | - |

### 3.4 Ağ Bant Genişliği

| Bağlantı | Gereksinim | Açıklama |
|----------|-----------|----------|
| **Merkez ofis -> Sunucu** | 50 Mbps | Admin panel, raporlama |
| **Mağaza -> Sunucu** | 10 Mbps / mağaza | POS işlemleri, stok senkronizasyonu |
| **Sunucular arası** | 1 Gbps | DB replikasyon, Redis senkronizasyonu |
| **Toplam (pik)** | ~250 Mbps | Tüm mağazalar + merkez + API |

---

## 4. Performans Test Planı

### 4.1 Load Test (Yük Testi)

**Amaç:** Normal ve beklenen pik yük altında sistem davranışını doğrulamak.

**Senaryolar:**

```javascript
// k6 load test senaryosu - POS Satış Akışı
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '5m', target: 50 },   // Kademeli artış
    { duration: '10m', target: 120 },  // Normal yük
    { duration: '10m', target: 200 },  // Pik yük
    { duration: '5m', target: 200 },   // Pik'te sabit
    { duration: '5m', target: 0 },     // Kademeli azalma
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],  // <%1 hata oranı
  },
};

export default function () {
  // 1. Barkod okutma
  const barcodeRes = http.get(`${BASE_URL}/api/pos/barcode/8691234567890`);
  check(barcodeRes, { 'barkod <100ms': (r) => r.timings.duration < 100 });

  // 2. Sepete ekleme
  const cartRes = http.post(`${BASE_URL}/api/pos/cart/add`, JSON.stringify({
    productId: 1234,
    quantity: 1,
  }));
  check(cartRes, { 'sepet ekleme <200ms': (r) => r.timings.duration < 200 });

  // 3. Ödeme tamamlama
  const payRes = http.post(`${BASE_URL}/api/pos/payment`, JSON.stringify({
    cartId: cartRes.json().cartId,
    paymentType: 'CASH',
    amount: 150.00,
  }));
  check(payRes, { 'ödeme <500ms': (r) => r.timings.duration < 500 });

  sleep(1);
}
```

**Test senaryoları tablosu:**

| Senaryo | Eşzamanlı Kullanıcı | Süre | Beklenen Sonuç |
|---------|---------------------|------|----------------|
| POS satış akışı | 120 | 30 dk | P95 <500ms |
| Admin panel navigasyon | 50 | 30 dk | P95 <2s |
| Rapor sorguları | 20 | 15 dk | P95 <15s |
| Karma senaryo | 200 | 30 dk | Hata oranı <%1 |

### 4.2 Stress Test

**Amaç:** Sistemin kırılma noktasını bulmak ve bu noktada nasıl davrandığını gözlemlemek.

```javascript
export const options = {
  stages: [
    { duration: '5m', target: 200 },   // Normal pik
    { duration: '5m', target: 400 },   // 2x pik
    { duration: '5m', target: 600 },   // 3x pik
    { duration: '5m', target: 800 },   // 4x pik (kırılma noktası?)
    { duration: '10m', target: 0 },    // Toparlanma
  ],
};
```

**Gözlemlenecek metrikler:**
- Yanıt süresi degradasyonu başlangıç noktası
- İlk hataların oluştuğu kullanıcı sayısı
- Sistem toparlanma süresi (yük azaldıktan sonra)
- Bellek sızıntısı belirtileri
- Veritabanı bağlantı havuzu tükenmesi

### 4.3 Soak Test (Dayanıklılık Testi)

**Amaç:** Uzun süreli yük altında bellek sızıntısı, kaynak tükenmesi gibi sorunları tespit etmek.

```javascript
export const options = {
  stages: [
    { duration: '10m', target: 150 },
    { duration: '8h', target: 150 },   // 8 saat sabit yük
    { duration: '10m', target: 0 },
  ],
};
```

**Kontrol noktaları:**
- Her saat başı bellek kullanımı trendi
- Veritabanı bağlantı sayısı trendi
- Redis bellek kullanımı trendi
- Yanıt süresi trendi (kötüleşme var mı?)
- Disk kullanımı (log dosyaları)

### 4.4 Spike Test

**Amaç:** Ani yük artışlarına karşı sistem tepkisini ölçmek (kampanya başlangıcı gibi).

```javascript
export const options = {
  stages: [
    { duration: '5m', target: 50 },    // Normal yük
    { duration: '30s', target: 500 },   // Ani 10x artış
    { duration: '5m', target: 500 },    // Pik'te sabit
    { duration: '30s', target: 50 },    // Ani düşüş
    { duration: '5m', target: 50 },     // Normal'e dönüş
  ],
};
```

### 4.5 Test Araçları

| Araç | Kullanım Alanı | Lisans |
|------|---------------|--------|
| **k6** | Load, stress, soak test | Açık kaynak |
| **JMeter** | Karmaşık senaryolar, GUI | Açık kaynak |
| **Grafana** | Test sonuçları görselleştirme | Açık kaynak |
| **pgbench** | PostgreSQL benchmark | Dahili |
| **redis-benchmark** | Redis benchmark | Dahili |
| **Lighthouse** | Frontend performans | Ücretsiz |
| **dotnet-counters** | .NET runtime metrikleri | Dahili |

### 4.6 Test Takvimi

| Test Tipi | Sıklık | Ortam | Sorumlu |
|-----------|--------|-------|---------|
| Load test | Her sprint sonu | Staging | QA Ekibi |
| Stress test | Aylık | Staging | DevOps |
| Soak test | 3 ayda bir | Staging | DevOps |
| Spike test | Go-live öncesi, kampanya öncesi | Staging | DevOps + QA |
| Frontend performans | Her sprint sonu | Staging | Frontend Ekibi |

---

## 5. Eskalasyon Prosedürü (SLA İhlali Durumunda)

### 5.1 Önem Seviyeleri

| Seviye | Tanım | Örnek | İlk Yanıt | Çözüm |
|--------|-------|-------|-----------|-------|
| **P1 - Kritik** | Sistem kullanılamaz, satış yapılamıyor | POS çökmesi, DB erişilemiyor | 15 dk | 1 saat |
| **P2 - Yüksek** | Önemli özellik çalışmıyor | Ödeme modülü hatası, rapor çalışmıyor | 30 dk | 4 saat |
| **P3 - Orta** | Performans düşüklüğü, geçici çözüm var | Yavaş yanıt, ara sıra timeout | 2 saat | 1 iş günü |
| **P4 - Düşük** | Kozmetik sorun, iş akışını etkilemiyor | UI hatası, minor bug | 1 iş günü | 1 hafta |

### 5.2 Eskalasyon Zinciri

```
P1 - Kritik:
  0 dk    -> Otomatik alarm (PagerDuty/OpsGenie)
  5 dk    -> Nöbetçi DevOps mühendisi bilgilendirilir
  15 dk   -> Nöbetçi müdahale başlar
  30 dk   -> Takım lideri bilgilendirilir
  1 saat  -> IT Müdürü bilgilendirilir
  2 saat  -> Genel Müdür bilgilendirilir (iş etkisi varsa)

P2 - Yüksek:
  0 dk    -> Otomatik alarm
  15 dk   -> İlgili geliştirici bilgilendirilir
  30 dk   -> Müdahale başlar
  2 saat  -> Takım lideri bilgilendirilir
  4 saat  -> IT Müdürü bilgilendirilir

P3 - Orta:
  0 dk    -> Monitoring dashboard'da uyarı
  2 saat  -> Jira ticket oluşturulur
  1 gün   -> Geliştirici atanır

P4 - Düşük:
  0 dk    -> Jira ticket oluşturulur
  Sonraki sprint'te değerlendirilir
```

### 5.3 İletişim Kanalları

| Kanal | Kullanım |
|-------|----------|
| **PagerDuty / OpsGenie** | P1 alarm, nöbetçi çağırma |
| **Slack #incidents** | Tüm seviyeler, anlık iletişim |
| **Slack #monitoring** | Otomatik alarm bildirimleri |
| **E-posta** | P2-P4 bilgilendirme, haftalık rapor |
| **Telefon** | Yalnızca P1, nöbetçiye ulaşılamadığında |

### 5.4 Olay Sonrası İnceleme (Post-Mortem)

Her P1 ve P2 olaydan sonra **48 saat içinde** post-mortem toplantısı yapılır:

```
Post-Mortem Rapor Şablonu:
──────────────────────────
1. Olay Özeti
   - Ne oldu?
   - Ne zaman başladı / bitti?
   - Etki alanı (kaç mağaza, kaç kullanıcı)

2. Zaman Çizelgesi
   - İlk tespit zamanı
   - Müdahale başlangıcı
   - Geçici çözüm zamanı
   - Kalıcı çözüm zamanı

3. Kök Neden Analizi
   - 5 Neden (5 Whys) analizi
   - Teknik detaylar

4. Etki Analizi
   - İş etkisi (kaçırılan satış, vb.)
   - Müşteri etkisi
   - SLA etkisi

5. Aksiyonlar
   - Kısa vadeli (hemen)
   - Orta vadeli (sprint içinde)
   - Uzun vadeli (roadmap)

6. Dersler
   - Ne iyi gitti?
   - Ne kötü gitti?
   - Şanslıydık çünkü...
```

### 5.5 SLA Raporlama

| Rapor | Sıklık | İçerik | Hedef Kitle |
|-------|--------|--------|-------------|
| **Günlük Dashboard** | Günlük | Uptime, yanıt süreleri, hata oranı | DevOps |
| **Haftalık SLA Raporu** | Haftalık | SLA uyumu, trend analizi | IT Yönetimi |
| **Aylık Performans Raporu** | Aylık | Detaylı metrikler, kapasite | Üst Yönetim |
| **Çeyreklik Kapasite Raporu** | 3 aylık | Büyüme trendi, tahminler | IT + Üst Yönetim |
