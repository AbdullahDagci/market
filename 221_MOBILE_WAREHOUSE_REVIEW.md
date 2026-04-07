# 221_MOBILE_WAREHOUSE_REVIEW

## Kontrol Listesi

### PWA
- [ ] Service worker kayıtlı ve çalışıyor
- [ ] manifest.json doğru (name, icons, display: standalone)
- [ ] "Ana Ekrana Ekle" çalışıyor (iOS + Android)
- [ ] Uygulama shell cache-first yükleniyor
- [ ] Push notification çalışıyor

### Barkod Tarama
- [ ] Kamera barkod tarama çalışıyor (html5-qrcode)
- [ ] EAN-13, EAN-8, Code128 destekli
- [ ] Tartılı barkod (prefix 2x) parse
- [ ] Tarama başarılı: bip sesi + kısa titreşim
- [ ] Tarama başarısız/bulunamadı: çift bip + uzun titreşim
- [ ] Manuel giriş fallback (kamera izni yoksa)

### Akışlar
- [ ] Mal kabul: PO seç → barkod tara → miktar → lot/SKT → onayla
- [ ] Transfer toplama: lokasyon yönlendirme → barkod doğrulama → miktar
- [ ] Transfer teslim: beklenen vs girilen → uyuşmazlık otomatik
- [ ] Sayım: barkod → miktar → fark renk kodlu
- [ ] Fire: barkod → miktar → sebep → fotoğraf → kaydet
- [ ] Depo içi transfer: kaynak lokasyon → ürün → hedef lokasyon

### Offline-First
- [ ] Ürün/lokasyon verileri IndexedDB'de cache'li
- [ ] Cache güncelleme: son sync >30dk → arka planda yenile
- [ ] Offline işlemler queue'ya yazılıyor (IndexedDB)
- [ ] Online olduğunda otomatik senkronizasyon (FIFO)
- [ ] Senkronizasyon durumu UI'da gösteriliyor (pending count, last sync)
- [ ] Retry mekanizması: max 3 deneme, sonra failed
- [ ] Çakışma çözümleme: son yazan kazanır + kullanıcı uyarısı

### UX
- [ ] Dokunmatik hedefler min 48x48px
- [ ] Büyük numpad miktar girişi
- [ ] Swipe gesture çalışıyor (onayla/reddet)
- [ ] Pull to refresh
- [ ] Koyu tema çalışıyor
- [ ] Tek elle kullanılabilir (önemli butonlar alt yarıda)
- [ ] Büyük yazı boyutu (min 16px)

### Güvenlik
- [ ] Rol duyarlı: depo personeli sadece kendi ekranlarını görüyor
- [ ] Scope: kullanıcı sadece yetkili depo/mağazayı görüyor
- [ ] Token yönetimi güvenli

### Performans
- [ ] İlk yükleme <3sn (cache sonrası <1sn)
- [ ] Barkod tarama → ürün eşleşme <200ms (cache'ten)
- [ ] Düşük bant genişliğinde çalışıyor (cache stratejisi)

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
