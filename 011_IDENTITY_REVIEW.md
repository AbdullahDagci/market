# 011_IDENTITY_REVIEW

## Kapsam
Identity modülü çıktısını üretim kalitesi açısından incele.

## Kontrol Listesi

### Kimlik Doğrulama
- [ ] JWT secret hardcoded değil, configuration'dan okunuyor
- [ ] Access token süresi 15dk, refresh token 7 gün
- [ ] Refresh token rotation uygulanmış (tek kullanımlık)
- [ ] Çalınma tespiti var (revoke edilmiş token tekrar kullanılırsa aile iptal)
- [ ] Şifre BCrypt ile hash'leniyor, log'lara sızmıyor
- [ ] Başarısız giriş denemesi loglanıyor (brute force koruması için)
- [ ] Token revoke sonrası eski token geçersiz

### Yetkilendirme
- [ ] Permission tabanlı yetkilendirme (role değil permission check)
- [ ] `[Authorize(Policy = "Permission.Users.Create")]` şeklinde policy-based
- [ ] Store/Warehouse scope filtreleme global olarak uygulanabilir yapıda
- [ ] Sistem rolleri (Admin, StoreManager, Cashier, WarehouseManager) seed data olarak var

### Veri Güvenliği
- [ ] Email benzersizlik constraint (case-insensitive unique index)
- [ ] Şifre validation kuralları FluentValidation'da
- [ ] Deaktif kullanıcı login olamıyor
- [ ] Password hash response DTO'larında yok

### Test
- [ ] Login başarı/başarısızlık testi
- [ ] Refresh token rotation testi
- [ ] Token çalınma tespiti testi
- [ ] RBAC yetkilendirme testi
- [ ] Scope filtreleme testi
- [ ] Sistem rolü silme engeli testi

## Çıktı
1. Özet
2. Kritik / Yüksek / Orta / Düşük sorunlar
3. Gerekli düzeltmeler
4. **Onaylandı** / **Engellendi**
