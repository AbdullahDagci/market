# 301_SECURITY_HARDENING

## Kapsam
Backend ve frontend güvenlik güçlendirmesi.

## Kontrol ve Düzeltme Alanları

### Kimlik Doğrulama
- [ ] JWT secret min 256-bit, environment variable'dan
- [ ] Access token kısa ömürlü (15dk)
- [ ] Refresh token rotation + çalınma tespiti
- [ ] Brute force koruması: rate limiting (login endpoint)
- [ ] Password hashing: BCrypt, min 12 round

### Yetkilendirme
- [ ] Tüm endpoint'lerde `[Authorize]` veya explicit `[AllowAnonymous]`
- [ ] Permission-based policy kontrolü
- [ ] Scope filtreleme: kullanıcı sadece kendi mağaza/depo verisine erişiyor
- [ ] IDOR koruması: kaynak sahipliği kontrolü

### Veri Güvenliği
- [ ] Mass assignment koruması: DTO binding (entity doğrudan bind edilmiyor)
- [ ] SQL injection: EF Core parametreli sorgu (raw SQL yok veya parametreli)
- [ ] XSS: frontend'de input sanitization
- [ ] CORS: sadece izin verilen origin'ler
- [ ] Hassas veri loglara sızmıyor (password, token, kart no)
- [ ] Response'da gereksiz veri yok (password hash, internal id'ler)

### Frontend
- [ ] Token storage: httpOnly cookie veya memory (localStorage'da token yok)
- [ ] 401 → otomatik token refresh
- [ ] 403 → kullanıcıya bilgilendirme
- [ ] CSP header yapılandırması
- [ ] HTTPS zorunlu

### API Güvenliği
- [ ] Rate limiting: genel + endpoint bazlı
- [ ] Request size limiti
- [ ] File upload: tip ve boyut kontrolü
- [ ] API versiyonlama

## Kabul Kriterleri
- [ ] OWASP Top 10 kontrol listesi geçilmiş
- [ ] Penetration test senaryoları belirlenmiş
- [ ] Güvenlik testleri oluşturulmuş
