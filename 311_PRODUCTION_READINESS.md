# 311_PRODUCTION_READINESS

## Kapsam
Tam sistem üretime hazırlık nihai incelemesi.

## Kontrol Listesi

### Backend
- [ ] Tüm modüller implement ve review'den geçmiş
- [ ] Tüm API endpoint'leri çalışıyor
- [ ] Global exception handling → ProblemDetails
- [ ] Rate limiting uygulanmış
- [ ] CORS yapılandırılmış
- [ ] Health check çalışıyor
- [ ] Structured logging aktif
- [ ] Correlation ID propagation çalışıyor

### Veritabanı
- [ ] Migration'lar temiz ve sıralı
- [ ] Gerekli indeksler mevcut
- [ ] Seed data hazır (roller, yetkiler, varsayılan ayarlar)
- [ ] Backup stratejisi tanımlı

### Frontend — Admin
- [ ] Tüm modül ekranları çalışıyor
- [ ] AG Grid server-side pagination çalışıyor
- [ ] Select2 async arama çalışıyor
- [ ] Form validasyonları çalışıyor
- [ ] Yetki kontrolü çalışıyor
- [ ] Dark/light tema çalışıyor
- [ ] Responsive tasarım

### Frontend — POS
- [ ] Barkod okutma → sepet <100ms
- [ ] Klavye kısayolları çalışıyor
- [ ] Kasa oturumu açma/kapama çalışıyor
- [ ] Satış + ödeme + fiş akışı çalışıyor
- [ ] İade akışı çalışıyor
- [ ] Tam ekran modu

### Güvenlik
- [ ] OWASP Top 10 kontrol edilmiş
- [ ] JWT yapılandırması güvenli
- [ ] Rate limiting aktif
- [ ] HTTPS zorunlu

### Performans
- [ ] API response süreleri kabul edilebilir
- [ ] N+1 sorgu yok
- [ ] Cache stratejisi uygulanmış
- [ ] Frontend bundle optimize

### Test
- [ ] Birim testleri geçiyor
- [ ] Entegrasyon testleri geçiyor
- [ ] E2E kritik akış testleri geçiyor
- [ ] Eşzamanlılık testleri geçiyor

### DevOps
- [ ] Docker build çalışıyor
- [ ] CI pipeline çalışıyor
- [ ] Migration stratejisi tanımlı
- [ ] Rollback prosedürü hazır
- [ ] Monitoring / alerting tanımlı

### Yasal Uyumluluk
- [ ] e-Fatura entegratör bağlantısı çalışıyor
- [ ] e-Arşiv fatura oluşturuluyor (B2C satışlar)
- [ ] ÖKC entegrasyonu tüm mağazalarda test edildi
- [ ] Z-Raporu gün sonu otomatik alınıyor
- [ ] KVKK aydınlatma metni ve açık rıza mekanizması aktif
- [ ] VERBİS kaydı yapıldı
- [ ] BA/BS raporu oluşturulabiliyor
- [ ] KDV beyanname raporu hazır
- [ ] Fatura düzenleme limiti kontrolü aktif

### Felaket Kurtarma
- [ ] PostgreSQL WAL archiving aktif
- [ ] Backup restore testi başarılı
- [ ] Failover prosedürü dokümante ve test edilmiş
- [ ] RPO/RTO hedefleri belirlenmiş

### Veri Migrasyon
- [ ] Migrasyon script'leri hazır ve test edilmiş
- [ ] Kaynak-hedef veri doğrulaması başarılı
- [ ] Rollback planı hazır
- [ ] Paralel çalışma dönemi planlanmış

### SLA ve Performans
- [ ] SLA hedefleri tanımlanmış ve ölçülebilir
- [ ] Load test çalıştırılmış (200 eşzamanlı kullanıcı)
- [ ] POS barkod → sepet <100ms doğrulanmış
- [ ] API P95 yanıt süreleri kabul edilebilir

### Kullanıcı Hazırlığı
- [ ] Admin kullanım kılavuzu hazır
- [ ] POS kasiyer eğitim dokümanı hazır
- [ ] Mobil depo personeli rehberi hazır
- [ ] Eğitim planı oluşturulmuş

## Çıktı
1. Yönetici özeti
2. Kapsanan akışlar
3. Kapsanmayan / ertelenen akışlar
4. Açık riskler
5. Üretim güven puanı (10 üzerinden)
6. **Üretime Hazır** / **Engellendi**
