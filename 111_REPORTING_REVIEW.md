# 111_REPORTING_REVIEW

## Kontrol Listesi
- [ ] Salt okunur — write operasyonu yok
- [ ] Sorgular optimize (gereksiz JOIN yok, uygun indeksler önerilmiş)
- [ ] AG Grid server-side uyumlu (totalCount, filtreleme, sıralama)
- [ ] Cache stratejisi uygulanmış (Redis, uygun TTL)
- [ ] Excel/CSV export çalışıyor ve büyük veri setinde bellek taşmıyor (streaming)
- [ ] Tarih filtreleri timezone-aware
- [ ] Scope filtreleme: kullanıcı sadece yetkili mağaza/depo raporlarını görüyor
- [ ] Performans testi: 100K+ satır veri ile sorgu süresi

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
