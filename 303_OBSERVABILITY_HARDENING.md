# 303_OBSERVABILITY_HARDENING

## Kapsam
Gözlemlenebilirlik iyileştirmesi.

## Uygulama Alanları

### Yapılandırılmış Loglama (Serilog)
- [ ] JSON formatında log çıktısı
- [ ] Log seviyeleri: Debug (geliştirme), Information (üretim), Warning (dikkat), Error (hata)
- [ ] Enricher: CorrelationId, UserId, MachineName, Environment
- [ ] Kritik operasyonlarda business log: satış tamamlama, PO onay, stok düzeltme, fiyat değişikliği
- [ ] Hassas veri maskeleme: şifre, token, kart numarası

### Correlation ID
- [ ] Gelen request → X-Correlation-Id header (yoksa UUID üret)
- [ ] Tüm log'larda, response header'da, outbox mesajlarında
- [ ] Frontend → backend arası propagation

### Health Check
- [ ] `/health/live` → uygulama çalışıyor mu (liveness)
- [ ] `/health/ready` → bağımlılıklar hazır mı (readiness): PostgreSQL, Redis
- [ ] Health check UI dashboard

### Metrikler
- [ ] Request duration histogram
- [ ] Aktif kasa oturumu sayısı
- [ ] Günlük satış adedi / tutarı
- [ ] Hatalı request oranı
- [ ] Queue derinliği (outbox pending count)

### Alerting Stratejisi
- [ ] Error rate > %1 → alert
- [ ] Response time > 2sn → alert
- [ ] Health check fail → alert
- [ ] Disk/memory threshold → alert

## Kabul Kriterleri
- [ ] Structured logging tüm endpoint'lerde
- [ ] Correlation ID uçtan uca propagation
- [ ] Health check endpoint'leri çalışıyor
- [ ] Kritik operasyonlar loglanıyor
