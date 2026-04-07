# 002_FOUNDATION_REVIEW

## Kapsam
Foundation çıktısını üretim kalitesi açısından incele.

## Kontrol Listesi

### Mimari
- [ ] Clean Architecture katman bağımlılıkları doğru (Domain → hiçbir şey, Application → Domain, vb.)
- [ ] Her proje sadece izin verilen projelere referans veriyor
- [ ] DI registrasyon yapısı modüler (her modül kendi extension'ı)
- [ ] Middleware sıralaması doğru (exception → correlation → auth → routing)

### Veritabanı
- [ ] DbContext `SaveChangesInterceptor` audit alanlarını dolduruyor
- [ ] Soft delete global query filter doğru uygulanmış
- [ ] Concurrency token yapılandırması mevcut
- [ ] Migration oluşturulabiliyor

### Güvenlik
- [ ] JWT yapılandırması güvenli (secret config'den okunuyor, hardcoded değil)
- [ ] `ICurrentUserService` claims'den userId çözüyor
- [ ] Hassas bilgiler loglara sızmıyor

### Kalite
- [ ] Response envelope tutarlı
- [ ] ProblemDetails RFC 7807 uyumlu
- [ ] Serilog structured logging doğru yapılandırılmış
- [ ] Health check çalışıyor

### Testler
- [ ] Exception middleware testi var
- [ ] Audit interceptor testi var
- [ ] Soft delete filter testi var
- [ ] Validation behavior testi var

## Çıktı
1. Özet
2. Kritik sorunlar (varsa)
3. Yüksek / Orta / Düşük sorunlar
4. Devam etmeden önce gerekli düzeltmeler
5. **Onaylandı** / **Engellendi**
