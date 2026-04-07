# 151_INTEGRATION_REVIEW

## Kontrol Listesi
- [ ] Outbox mesaj durabilite: DB transaction ile birlikte yazılıyor
- [ ] Retry exponential backoff doğru hesaplanmış
- [ ] Dead letter mekanizması çalışıyor
- [ ] IntegrationLog hassas veri maskeleme (şifre, token)
- [ ] Arka plan işlemci idempotent (aynı mesaj iki kez işlense sorun olmaz)
- [ ] Testler: outbox, retry, dead letter

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
