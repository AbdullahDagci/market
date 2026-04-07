# 211_POS_FRONTEND_IMPLEMENTATION

## Kapsam
POS ön yüzünün tüm akışlarını uygula.

## Akışlar

### 1. Kasiyer Girişi (Dokunmatik)
- Mağaza seçimi: büyük buton listesi (mağaza adı + kodu)
- Kasa seçimi: büyük buton listesi (kasa adı)
- Kasiyer giriş: kullanıcı adı (ekran klavye) + PIN girişi (Numpad) — veya şifre
- Başarılı giriş → kasa oturumu durumu kontrol
- Açık oturum varsa → satış ekranına yönlendir
- Açık oturum yoksa → oturum açma ekranı

### 2. Kasa Oturumu Açma
- Açılış bakiyesi girişi (Numpad — büyük butonlar)
- "OTURUMU AÇ" büyük yeşil buton → API çağrısı → başarılı → satış ekranı

### 3. Satış Akışı (Tamamen Dokunmatik)
- Barkod okuyucu (USB HID) sürekli dinler → `BarcodeListener` gizli input
- Barkod okutma → API: `/pos/product-lookup?barcode=xxx` → sepete ekle + bip sesi
- Ürün bulunamazsa → çift bip + kırmızı toast + titreşim
- Sepette aynı ürün varsa → miktar +1 (otomatik)
- Miktar değişikliği: sepette kaleme dokun → seçili → "MİKTAR" butonuna dokun → Numpad açılır → miktar gir → TAMAM
- Fiyat: API'den otomatik (Pricing modülü)
- Promosyon: otomatik uygulanır, sepette "🏷️ Kampanya" badge gösterilir
- Manuel indirim: sepette kaleme dokun → "İNDİRİM" butonuna dokun → % veya ₺ seçimi → Numpad → TAMAM (yetki kontrolü)
- Ürün silme: sepette kaleme dokun → "SİL" butonuna dokun → onay dialog ("Evet" / "Hayır" büyük butonlar)
- Sepet boşken "ÖDEME" butonu disabled (soluk)
- Müşteri bağlama: "MÜŞTERİ" butonuna dokun → telefon arama (ekran klavye) → müşteri seç → puan göster
- Hızlı ürün ekleme: kategori sekmesine dokun → ürün butonuna dokun → sepete ekle
- Satış parklama: "BEKLET" butonuna dokun → mevcut sepet parklanır → yeni sepet açılır

### 3a. Tartılı Ürün Akışı
- Tartılı barkod okutulduğunda (prefix 2x):
  - Ağırlık barkoddan otomatik parse
  - Sepette: `"Domates 1.250 kg × ₺45.90/kg = ₺57.38"` formatında gösterim
  - Manuel ağırlık girişi: numpad overlay (terazi barkod yazdırmıyorsa)
- Tartılı ürün normal barkod ile okutulursa → ağırlık girişi numpad otomatik açılır

### 3b. Varyantlı Ürün Akışı
- Varyant barkodu okutulursa → varyant otomatik eşleşir, sepete ekle
- Ana ürün barkodu okutulursa (varyant barkodu yoksa) → **Varyant seçim modal'i** açılır:
  - Grid görünümü: renk/beden matrisi (buton grid)
  - Her butonun altında stok durumu (yeşil=stokta, kırmızı=yok)
  - Seçim → sepete ekle

### 3c. Bundle Ürün Akışı
- Bundle barkod okutulursa → sepete tek kalem olarak eklenir
- Bileşenlerden herhangi birinin stoğu yoksa → kırmızı uyarı toast + ekleme engeli
- Sepette bundle yanında info icon → tıklayınca bileşen listesi tooltip
- Satış tamamlanınca → bileşenlerden ayrı ayrı stok düşer

### 3d. SKT Kontrolü
- Lot takipli ürün sepete eklenirken → FIFO (en eski lot otomatik)
- Expired lot + ExpiryAction=Block → "Bu ürünün son kullanma tarihi geçmiş, satılamaz" hata
- Expired lot + ExpiryAction=Warn → sarı banner uyarısı, kasiyer devam edebilir

### 4. Ödeme Akışı (ÖDEME butonuna dokun)
- Ödeme paneli tam ekran açılır
- Ödeme yöntemi büyük butonlar (2x3 grid): Nakit, Kredi Kartı, Banka Kartı, Yemek Kartı, **Market Kartı**, Puan
- Nakit dokunulduğunda → Numpad açılır (tutar girişi), para üstü otomatik hesaplanır
- Banka/Kredi kartı dokunulduğunda → kalan tutar otomatik ödenir
- **Market Kartı seçildiğinde**:
  - Kart numarası okutma (barkod/QR) veya manuel giriş
  - Kart bilgisi gösterilir: kategori badge, bakiye, müşteri (varsa)
  - Pin gerekiyorsa → numpad pin girişi
  - Bakiye yeterliyse → tutar otomatik (kalan tutar veya bakiye, hangisi küçükse)
  - Bakiye yetersizse → kart bakiyesi kadar ödeme, kalan farklı yöntemle
  - Kategori indirimi varsa → sepette otomatik uygulanır (badge gösterilir)
- **Puan ile ödeme**: müşteri bağlıysa → mevcut puan gösterilir, puan karşılığı tutar
- Çoklu ödeme: "Ödeme Ekle" ile birden fazla yöntem (split payment)
- Toplam ödeme = grand total olduğunda → "Satışı Tamamla" aktif
- Tamamla → API: `/sales/{id}/complete` → başarılı → fiş önizleme → yeni satış

### 4a. Kart İşlemleri (KART İŞLEM butonuna dokun)
- **Bakiye sorgulama**: kart barkod okut → bakiye + kategori + son 5 hareket gösterimi
- **Kart bilgi**: kategori, müşteri, durum, yükleme/harcama toplamları
- Not: Bakiye yükleme kasadan yapılmaz, admin panelden yapılır

### 5. ÖKC Mali Fiş + Fiş Önizleme
- Satış tamamlandığında:
  1. Backend → ÖKC middleware → Toshiba cihaz → **mali fiş otomatik yazdırılır**
  2. POS ekranda: "Mali fiş yazdırılıyor..." spinner
  3. Başarılı → yeşil ✓ + mali fiş numarası gösterilir
  4. Hata → kırmızı uyarı: "ÖKC hatası: [mesaj]" + "Tekrar Dene" butonu
  5. ÖKC fişi yazdırılamadan satış tamamlanmış sayılmaz
- Mali fiş sonrası: opsiyonel bilgi fişi (termal yazıcıdan, detaylı kalem listesi)
- 3sn sonra otomatik kapanma → yeni satış ekranı (ayarlanabilir)

#### Termal Fiş Formatı (80mm)
```
╔══════════════════════════════╗
║       [ŞİRKET LOGO]         ║
║      ŞİRKET ADI             ║
║   Mağaza: STR-001 Kadıköy   ║
║   Kasa: KASA-01              ║
║   Kasiyer: Ahmet Y.          ║
╠══════════════════════════════╣
║ Fiş No: SL-20260324-0042    ║
║ Tarih: 24.03.2026 14:35     ║
╠══════════════════════════════╣
║ Domates        1.250kg       ║
║   ₺45.90/kg        ₺57.38   ║
║ Süt 1L         x2           ║
║                     ₺45.00   ║
║ Ekmek          x1           ║
║                     ₺12.50   ║
║ 🏷️ Kampanya İndirimi -₺5.00  ║
╠══════════════════════════════╣
║ Ara Toplam:        ₺114.88  ║
║ KDV:                 ₺9.19  ║
║ İndirim:            -₺5.00  ║
║ ══════════════════════════   ║
║ TOPLAM:            ₺119.07  ║
╠══════════════════════════════╣
║ Nakit:             ₺100.00  ║
║ Market Kartı:       ₺19.07  ║
║   (Kart: ****4521)           ║
║ Para Üstü:           ₺0.00  ║
╠══════════════════════════════╣
║ Müşteri: Ayşe K. (VIP)      ║
║ Kazanılan Puan: +12          ║
╠══════════════════════════════╣
║   İade için bu fişi          ║
║   saklayınız.                ║
║                              ║
║   [BARKOD: SL-20260324-0042]║
╚══════════════════════════════╝
```
- Termal yazıcı entegrasyonu: Web Serial API veya ESC/POS komut seti
- Fiş alt barkodu: iade işleminde okutularak satış bulunur

### 6. Satış İadesi (İADE butonuna dokun)
- Orijinal satış arama: fiş barkodu okut VEYA "ARA" butonuna dokun → ekran klavye ile fiş no
- Satış bulundu → kalemler büyük listede gösterilir
- İade edilecek ürünlere dokun (checkbox) + miktar (Numpad)
- Sebep seçimi: büyük butonlar (Hasarlı, Yanlış Ürün, Müşteri İadesi, Diğer)
- "İADEYİ TAMAMLA" büyük yeşil buton → API çağrısı → ÖKC iade fişi → refund + ters stok

### 7. Kasa Oturumu Kapatma (KASA KAPAT butonuna dokun)
- Kapanış bakiyesi girişi (numpad)
- Beklenen bakiye gösterimi (hesaplanmış)
- Fark varsa kırmızı uyarı + fark tutarı
- **ÖKC Z-raporu**: "Z-Raporu alınıyor..." spinner → Toshiba cihaz Z-raporu yazdırır
- Z-raporu başarılı → oturum kapatılır
- Z-raporu hatası → "ÖKC Z-raporu alınamadı. Tekrar deneyin." uyarısı (oturum kapatılamaz)
- Oturumu kapat → API çağrısı

### 7a. Z-Raporu (Gün Sonu Raporu)
Kasa oturumu kapatıldığında otomatik gösterilir + yazdırılabilir:
```
╔══════════════════════════════╗
║      Z-RAPORU (GÜN SONU)    ║
╠══════════════════════════════╣
║ Mağaza: STR-001 Kadıköy     ║
║ Kasa: KASA-01                ║
║ Kasiyer: Ahmet Y.            ║
║ Oturum: 24.03.2026           ║
║ Açılış: 08:30  Kapanış: 22:15║
╠══════════════════════════════╣
║ SATIŞ ÖZETİ                 ║
║ Satış Adedi:            127  ║
║ Toplam Satış:     ₺28.450,00║
║ Ortalama Sepet:      ₺224,02║
╠══════════════════════════════╣
║ İADE ÖZETİ                  ║
║ İade Adedi:               4  ║
║ Toplam İade:       ₺1.230,00║
╠══════════════════════════════╣
║ ÖDEME KIRILIMI              ║
║ Nakit:            ₺15.200,00 ║
║ Kredi Kartı:       ₺8.350,00║
║ Banka Kartı:       ₺2.100,00║
║ Market Kartı:      ₺1.570,00║
║ Yemek Kartı:       ₺1.230,00║
╠══════════════════════════════╣
║ KASA DURUMU                  ║
║ Açılış Bakiye:     ₺1.000,00║
║ Nakit Satış:      ₺15.200,00║
║ Nakit İade:         -₺850,00║
║ ─────────────────────────    ║
║ Beklenen:         ₺15.350,00║
║ Sayılan:          ₺15.320,00║
║ FARK:                -₺30,00║
╠══════════════════════════════╣
║ PROMOSYON ÖZETİ              ║
║ Uygulanan Kampanya:       23 ║
║ Toplam İndirim:    ₺2.340,00║
╠══════════════════════════════╣
║ KART ÖZETİ                  ║
║ Kart ile Ödeme:    ₺1.570,00║
║ İşlem Adedi:              18 ║
╚══════════════════════════════╝
```
- Yazdır → termal yazıcı (80mm)
- Ekranda görsel tablo + grafik (ödeme dağılımı pie chart)
- Yazdır → giriş ekranına dön

## Durum Yönetimi (Zustand Store)
```typescript
interface PosState {
  session: CashSession | null;
  basket: BasketItem[];
  payments: PaymentEntry[];

  addToBasket(product: Product, quantity: number): void;
  updateQuantity(itemId: string, quantity: number): void;
  removeFromBasket(itemId: string): void;
  clearBasket(): void;

  addPayment(method: PaymentMethod, amount: number): void;
  removePayment(index: number): void;

  grandTotal: number;      // computed
  remainingAmount: number;  // computed
  changeAmount: number;     // computed (nakit fazlası)
}
```

## Offline Tolerans & Hata Yönetimi

### Ağ Kesintisi
- Bağlantı koptuğunda: üstte kırmızı banner "Bağlantı kesildi — sınırlı mod"
- **Sepet korunur**: Zustand store + sessionStorage persist
- **Sınırlı modda yapılabilenler**:
  - Sepete ürün ekleme (cache'ten, fiyat son bilinen)
  - Miktar değişikliği
  - Sepet temizleme
- **Sınırlı modda yapılamayanlar**:
  - Satış tamamlama (API gerekli)
  - İade (API gerekli)
  - Kasa oturumu açma/kapama
- Bağlantı geldiğinde: yeşil banner "Bağlantı sağlandı" + otomatik sepet sync

### Hata Kurtarma
- API hatası (500): kırmızı toast + "Tekrar Dene" butonu
- Stok yetersizliği (409): ürüne özel hata mesajı ("Stokta 3 adet kaldı")
- Fiyat bulunamadı: ürün sepete eklenemez, açık hata mesajı
- Ödeme hatası: ödeme kaldırılır, yeniden deneme imkanı
- Çift tıklama koruması: "Satışı Tamamla" butonu tıklanınca disable, spinner göster

### Performans
- Ürün cache: TanStack Query, staleTime 5dk, gcTime 30dk
- Sık satılan ürünler: local storage, arka planda güncelleme
- Barkod arama: debounce yok (anında), API <50ms
- Sepet işlemleri: optimistic update (UI hemen güncellenir)

## Kabul Kriterleri
- [ ] Kasiyer giriş + oturum açma çalışıyor
- [ ] Barkod okutma → sepete ekleme <100ms
- [ ] Bulunamayan barkod → sesli uyarı + hata mesajı
- [ ] Miktar değişikliği numpad ile çalışıyor
- [ ] Çoklu ödeme yöntemi çalışıyor
- [ ] Para üstü hesaplama doğru
- [ ] Satış tamamlama → fiş önizleme
- [ ] İade akışı çalışıyor (orijinal satış arama, kısmi iade)
- [ ] Kasa oturumu kapatma + fark gösterimi
- [ ] Tüm klavye kısayolları çalışıyor
- [ ] Focus management: barkod input her zaman odakta
