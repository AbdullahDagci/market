# 212_POS_FRONTEND_REVIEW

## Kontrol Listesi

### Hız
- [ ] Barkod → sepet <100ms
- [ ] Ürün cache stratejisi (TanStack Query, staleTime 5dk)
- [ ] Optimistic update: sepet hemen güncelleniyor

### Dokunmatik UX
- [ ] Tüm işlemler dokunmatik — klavye/mouse gerekmez
- [ ] BarcodeListener: USB HID tarayıcı gizli input'a yazıyor
- [ ] Buton boyutları minimum 56px (Numpad 72px)
- [ ] Dokunma geri bildirimi: ripple animasyon
- [ ] Sesli geri bildirim: barkod başarı/hata
- [ ] Numpad çalışıyor: miktar, tutar, PIN girişi
- [ ] Hızlı ürün butonları + kategori sekmeleri çalışıyor
- [ ] Sepet kalem seçimi → miktar/indirim/sil aksiyonları
- [ ] ActionBar tüm butonları dokunmatik erişilebilir
- [ ] Satış parklama çalışıyor (max 5, badge gösterimi)
- [ ] Onay dialog'ları büyük butonlu

### Ürün Tipleri
- [ ] Tartılı: barkod parse → ağırlık → ₺/kg hesaplama → sepet gösterimi
- [ ] Varyant: varyant barkod eşleşme, ana ürün → varyant seçim modal (stok durumu görsel)
- [ ] Bundle: sepete ekle → bileşen stok kontrol, info tooltip, stok düşümü bileşenlerden
- [ ] SKT: FIFO lot seçimi, Block/Warn kontrolü

### Ödeme
- [ ] Nakit: tutar girişi + para üstü hesaplama
- [ ] Kart (banka/kredi): tutar otomatik
- [ ] Market Kartı: barkod okutma → bakiye kontrol → pin → kategori indirimi
- [ ] Puan: müşteri bağlıysa puan gösterimi + puan ile ödeme
- [ ] Split payment: birden fazla yöntem
- [ ] Ödeme toplamı >= grand total kontrolü
- [ ] Çift tıklama koruması (buton disable + spinner)

### Fiş & Z-Raporu
- [ ] Termal fiş formatı doğru (80mm, ESC/POS)
- [ ] Fiş: şirket bilgisi, kalemler, toplamlar, ödeme kırılımı, barkod
- [ ] Tartılı ürün fişte "1.250 kg × ₺45.90/kg" formatında
- [ ] Promosyon indirimi fişte görünüyor
- [ ] Market kartı fişte "****4521" maskelenmiş
- [ ] Z-raporu: satış/iade özeti, ödeme kırılımı, kasa durumu, promosyon özeti
- [ ] Z-raporu yazdırılabilir

### İade
- [ ] Fiş barkodu okutarak satış bulma
- [ ] Kalem seçimi + miktar belirleme
- [ ] Sebep seçimi zorunlu
- [ ] Kısmi iade çalışıyor
- [ ] Bundle iade → bileşenler geri
- [ ] Kart ile ödenen → bakiye karta iade

### Offline & Hata
- [ ] Bağlantı kopma banner'ı
- [ ] Sepet sessionStorage'da korunuyor
- [ ] Sınırlı modda: sepet işlemleri çalışıyor, satış tamamlama engellenmiş
- [ ] API hatası: toast + retry
- [ ] Stok yetersizliği: açık hata mesajı

### Kasa Oturumu
- [ ] Açma: bakiye girişi
- [ ] Kapama: beklenen/sayılan/fark gösterimi
- [ ] Oturum olmadan satış engeli
- [ ] Z-raporu kapanışta otomatik

### ÖKC (Toshiba)
- [ ] ÖKC bağlantı durumu üst çubukta (✓ Bağlı / ✗ Bağlantı yok)
- [ ] Satış tamamlama → ÖKC mali fiş spinner → başarı/hata
- [ ] ÖKC hatası → satış tamamlanamıyor, tekrar dene butonu
- [ ] İade → ÖKC iade fişi
- [ ] Z-raporu → ÖKC Z-rapor komutu, başarısızsa oturum kapatılamıyor
- [ ] X-raporu (F10) çalışıyor
- [ ] ÖKC bağlı olmayan kasada satış engeli

### Güvenlik
- [ ] Token memory'de
- [ ] Inactivity timeout
- [ ] Manuel indirim: yetki kontrolü

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
