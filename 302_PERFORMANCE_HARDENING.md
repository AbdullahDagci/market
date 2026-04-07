# 302_PERFORMANCE_HARDENING

## Kapsam
Performans güçlendirmesi.

## Kontrol ve Düzeltme Alanları

### Veritabanı
- [ ] N+1 sorgu analizi: tüm handler'larda Include/Projection kontrolü
- [ ] Eksik indeksler: sık filtrelenen sütunlarda (ProductId, LocationId, Status, Date)
- [ ] Composite index: InventoryBalance (ProductId, LocationType, LocationId)
- [ ] Sınırsız liste sorgusu yok: tüm GET liste endpoint'leri sayfalı
- [ ] Büyük rapor sorguları: materialized view veya read replica
- [ ] Connection pooling: NpgsqlDataSource yapılandırması
- [ ] Query timeout ayarı

### Cache (Redis)
- [ ] Sık okunan, az değişen veriler: kategori ağacı, marka listesi, birim listesi
- [ ] Fiyat cache: aktif fiyat sorgusu (5dk TTL, fiyat değişikliğinde invalidate)
- [ ] Rapor cache: günlük satış özeti (5dk TTL)
- [ ] Distributed lock: eşzamanlı stok işlemleri
- [ ] Cache invalidation stratejisi: write-through veya event-based

### API
- [ ] Response compression (gzip/brotli)
- [ ] ETag/If-None-Match: değişmeyen veriler için 304
- [ ] Async/await doğru kullanım (sync-over-async yok)
- [ ] Pagination: cursor-based büyük veri setleri için

### Frontend
- [ ] Code splitting: route bazlı lazy loading
- [ ] AG Grid: server-side row model (client-side büyük veri yok)
- [ ] Image optimization: lazy loading, WebP
- [ ] Bundle size analizi: gereksiz dependency yok
- [ ] React.memo / useMemo: gereksiz re-render önleme

### POS Özel
- [ ] Barkod arama: <50ms (index + cache)
- [ ] Sepet işlemleri: optimistic update
- [ ] Ürün bilgisi cache: offline-tolerant

## Kabul Kriterleri
- [ ] API response süreleri: CRUD <200ms, rapor <2sn
- [ ] POS barkod arama: <50ms
- [ ] AG Grid sayfa yükleme: <500ms
- [ ] Bellek sızıntısı yok (frontend + backend)
