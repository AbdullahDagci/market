# 201_ADMIN_FRONTEND_IMPLEMENTATION

## Kapsam
Admin panel tüm modül ekranlarını uygula.

## Ekran Listesi (Modül Bazlı)

### Kimlik Doğrulama
- **Login sayfası**: email + şifre formu, "Beni hatırla", hata gösterimi
- **Şifre değiştirme**: mevcut şifre + yeni şifre formu

### Kullanıcı ve Rol Yönetimi (Settings)
- **Kullanıcı listesi**: AG Grid (isim, email, rol, durum badge, son giriş), toplu aksiyon
- **Kullanıcı formu**: bilgi + rol ataması (multi-select) + scope ataması (mağaza/depo çoklu seçim)
- **Rol listesi**: AG Grid
- **Rol formu**: isim + yetki ataması (modül bazlı gruplu checkbox)

### Katalog
- **Ürün listesi**: AG Grid (kod, isim, kategori, marka, birim, durum), multi-select filtre
- **Ürün formu**: çok adımlı wizard
  - Adım 1: Temel bilgiler (isim, kategori Select2, marka Select2, birim Select2, vergi profili)
  - Adım 2: Stok ayarları (min/max stok, reorder point, raf ömrü)
  - Adım 3: Barkodlar (tablo + ekleme formu)
  - Adım 4: Birim dönüşümleri
  - Adım 5: Tedarikçiler (Select2 async arama + tablo)
  - Adım 6: Depolama kuralları
  - Adım 7: Etiketler (multi-select tag seçimi)
  - Adım 8: Görseller (çoklu upload, sürükle-bırak sıralama)
- **Varyant yönetimi** (ProductType=Variant olan ürünlerde):
  - Varyant nitelik tanımı (renk, beden, gramaj)
  - Varyant matrisi: tüm kombinasyonları grid'de göster, toplu oluştur
  - Varyant bazlı barkod ataması
- **Ürün seti (BOM)** (ProductType=Bundle olan ürünlerde):
  - Bileşen ekleme: ürün Select2 + miktar
  - Bileşen listesi tablosu
- **Kategori yönetimi**: ağaç görünümü (sürükle-bırak sıralama), inline edit
- **Marka listesi**: AG Grid + hızlı ekleme modal

### Müşteri
- **Müşteri listesi**: AG Grid (kod, isim, telefon, tip badge, bakiye, puan)
- **Müşteri formu**: bilgi + adresler
- **Müşteri detay**: satış geçmişi, cari hesap bakiyesi, puan geçmişi

### Market Kartı
- **Kart kategorileri**: AG Grid (isim, renk badge, yüklenebilir, indirim %, max bakiye)
- **Kategori formu**: isim, renk seçici, indirim oranı, yüklenebilir toggle, min/max yükleme, max bakiye, süre
- **Kart listesi**: AG Grid (kart no, kategori badge, müşteri, bakiye, durum badge, son işlem)
- **Kart oluşturma**: kategori Select2, müşteri Select2 (opsiyonel), ilk bakiye
- **Toplu kart oluşturma**: kategori + adet → seri üretim (hediye kartı)
- **Kart detay**: sekmeli
  - Bilgi: kart no, kategori, müşteri, durum, bakiye, toplam yüklenen/harcanan
  - Hareketler: AG Grid (tarih, tip badge, tutar, bakiye öncesi/sonrası, mağaza, işlem yapan)
  - Yükleme: yükleme formu (tutar + ödeme yöntemi Select2 + referans/makbuz no) + yükleme geçmişi AG Grid
- **Toplu yükleme**: kart seçimi (AG Grid checkbox) veya Excel import → tutar gir → toplu yükle
- **Kart raporları**: bakiye özeti, hareket raporu, süresi dolacaklar, kategori kullanım analizi

### Tedarikçi
- **Tedarikçi listesi**: AG Grid (kod, isim, vergi no, durum)
- **Tedarikçi formu**: sekmeli — Bilgi | İletişim | Adresler | Ödeme Koşulları

### Depo / Mağaza
- **Depo listesi + detay**: bölge ve lokasyon ağaç görünümü
- **Mağaza listesi + detay**: kasa, bölüm, ÖKC cihaz yönetimi
- **ÖKC cihaz listesi**: AG Grid (mağaza, kasa, marka, model, seri no, mali bellek no, durum badge, son Z-rapor tarihi)
- **ÖKC cihaz formu**: mağaza Select2, kasa Select2, model, seri no, mali bellek no, bağlantı tipi (TCP/IP, USB, Seri Port), IP/Port veya COM port, GİB sicil no
- **ÖKC cihaz detay**: bilgi + durum değiştirme (Active/Maintenance/OutOfService) + Z-raporu geçmişi AG Grid

### Envanter
- **Stok durumu**: AG Grid (ürün, varyant, lokasyon, miktar, rezerve, transit, kullanılabilir, maliyet, değer)
- **Hareket geçmişi**: AG Grid (tarih, belge tipi, belge no, ürün, miktar, yön, maliyet)
- **Kritik stok**: AG Grid (reorder point altı), kırmızı satır vurgusu
- **Lot takibi**: AG Grid (lot no, SKT, durum badge, kalan miktar), filtre: status, expiringBefore
- **Transit stok**: AG Grid (ürün, kaynak→hedef, sevk tarihi, beklenen varış, durum)
- **Depo içi transfer**: transfer listesi + oluşturma formu (lokasyon Select2 + kalem AG Grid inline)
- **Konsiye stok**: AG Grid (tedarikçi, ürün, miktar, anlaşılan fiyat, durum)
- **Yenileme önerileri**: AG Grid (ürün, lokasyon, mevcut, reorder point, önerilen miktar, tedarikçi) + toplu "Talebe Dönüştür" butonu
- **Stok alarmları**: AG Grid (tip badge, severity badge, mesaj, tarih, okundu) + toplu okundu işaretle
- **Stok açılış fişi**: toplu stok girişi (AG Grid inline: ürün, varyant, lokasyon, miktar, maliyet) — sadece sistem kurulumunda aktif
- **Stok değerleme raporu**: lokasyon/kategori filtre, maliyet metodu seçimi, dönem karşılaştırma
- **Stok yaşlandırma**: AG Grid (ürün, son hareket, gün, bucket vurgusu), bucket filtre

### Satın Alma
- **Satın alma talebi listesi**: AG Grid (no, talep eden, öncelik badge, durum badge)
- **Satın alma talebi formu**: ürün ekleme (Select2 + AG Grid inline), öncelik, notlar
- **RFQ listesi**: AG Grid (no, başlık, tedarikçi sayısı, yanıt durumu, deadline)
- **RFQ oluşturma**: talepten otomatik doldurma, tedarikçi Select2 multi, kalem düzenleme
- **Teklif karşılaştırma ekranı**: kalem bazlı yan yana karşılaştırma (en düşük yeşil, en yüksek kırmızı), tercih + sebep Select2 + açıklama
- **Sözleşme listesi**: AG Grid (no, tedarikçi, süre, durum badge)
- **Sözleşme formu**: tedarikçi Select2, tarih aralığı, kalem AG Grid inline (ürün + fiyat + miktar)
- **PO listesi**: AG Grid (no, tedarikçi, depo, durum badge, **fiyat kaynağı badge**, tarih, tutar)
- **PO oluşturma**: çok adımlı wizard
  - Adım 1: Kaynak seçimi (Tekliften / Sözleşmeden / Manuel)
  - Adım 2: Tedarikçi (Select2 async) + hedef depo (Select2)
  - Adım 3: Kalemler (AG Grid inline — kaynak varsa fiyat readonly)
  - Adım 4: Özet + fiyat kaynağı badge + onaya gönder
- **PO detay**: durum timeline, kalem tablosu, fiyat kaynağı bilgi kartı, teklif karşılaştırma linki, mal kabul geçmişi
- **Mal kabul formu**: PO seçimi → kalem bazlı miktar + lot/SKT (AG Grid inline)

### Transfer
- **Mağaza iç siparişi listesi**: AG Grid (no, mağaza, öncelik badge, durum badge)
- **Mağaza iç siparişi formu**: ürün ekleme (Select2 + AG Grid inline)
- **Mağaza iç siparişi onay**: kalem bazlı onay miktarı düzenleme
- **Transfer listesi**: AG Grid (no, tip badge, kaynak→hedef, durum badge, tarih)
- **Transfer oluşturma**: kaynak/hedef Select2, kalem ekleme (AG Grid inline)
- **Sevkiyat formu**: transfer seçimi → kalem bazlı sevk miktarı + araç/şoför bilgisi
- **İrsaliye listesi**: AG Grid (no, sevkiyat, gönderen→alıcı, durum badge, tarih)
- **İrsaliye detay/düzenleme**: gönderen/alıcı, araç, şoför, kalemler
- **İrsaliye yazdırma**: A4 yasal format (firma bilgileri, gönderen/alıcı blok, kalem tablosu, imza alanları)
- **Teslim alma formu**: sevkiyat/irsaliye seçimi → kalem bazlı teslim (beklenen readonly, girilen farklıysa kırmızı)
- **Tutarsızlık listesi**: AG Grid (no, transfer, durum badge, kalem sayısı), varsayılan filtre: açık olanlar
- **Tutarsızlık detay**: kalem tablosu (beklenen/teslim/fark, fark tipi badge), fotoğraf görüntüleme, aksiyon geçmişi
- **Aksiyon uygulama modal**: aksiyon tipi Select2 + açıklama + onayla

### Fiyatlandırma
- **Fiyat listesi**: AG Grid (ürün, varyant, fiyat, maliyet, min fiyat), inline edit
- **Mağaza geçersiz kılma**: AG Grid (mağaza, ürün, varyant, fiyat, geçerlilik), ekleme modal
- **Promosyon listesi**: AG Grid (kod, isim, tip badge, durum badge, tarih aralığı)
- **Promosyon formu**: tip seçimi, tarih, mağaza scope (multi-select), kural ekleme (ürün/kategori/marka Select2 + indirim değeri)
- **Fiyat geçmişi**: AG Grid (tarih, ürün, eski→yeni fiyat, değiştiren, kaynak badge, sebep)

### Dashboard (Ana Sayfa)
- **KPI Kartları** (üst sıra, 4-6 kart):
  - Bugünkü satış tutarı (dünle karşılaştırma %, yeşil/kırmızı ok)
  - Bugünkü satış adedi
  - Toplam stok değeri
  - Bekleyen onay sayısı (PO + talep + fire)
  - Açık stok alarmı sayısı (kırmızı badge)
  - Açık tutarsızlık sayısı
- **Grafikler** (Recharts kütüphanesi):
  - Son 30 gün satış trendi (çizgi grafik, mağaza bazlı)
  - Bugünkü saatlik satış (bar grafik)
  - Ödeme yöntemi dağılımı (pasta grafik)
  - Kategori bazlı satış (yatay bar)
- **Widget'lar**:
  - Son 10 satış (mini tablo: saat, mağaza, tutar)
  - Kritik stok uyarıları (son 5, link ile detaya git)
  - SKT yaklaşan ürünler (son 5)
  - Bekleyen mağaza talepleri (son 5)
  - Son bildirimler

### Raporlama
Her rapor sayfası ortak yapı:
```
ReportFilters (tarih aralığı DateRangePicker, mağaza Select2, kategori Select2, ek filtreler)
├── Özet kartlar (toplam, ortalama, max, min — rapor tipine göre)
├── Grafik alanı (Recharts — rapor tipine göre: bar, line, pie, treemap)
├── AG Grid detay tablosu (server-side, multi-select filtre)
└── ExportBar (Excel, CSV, PDF, Yazdır)
```

- **Satış raporları**:
  - Mağaza bazlı günlük satış (bar grafik + tablo)
  - Ürün bazlı satış (treemap grafik + tablo, varyant dahil)
  - Kategori bazlı satış (pasta grafik + tablo)
  - Kasiyer performansı (bar grafik: satış adedi, ortalama sepet)
  - Ödeme yöntemi dağılımı (pasta + tablo)
  - Saatlik yoğunluk (heat map)
  - Karlılık raporu (satış - maliyet = kar, marj %, bar grafik)
  - Bundle satış detayı (bileşen bazlı maliyet)
- **Stok raporları**:
  - Stok durumu (AG Grid: miktar, rezerve, transit, kullanılabilir, değer)
  - Stok değerleme (maliyet metodu seçimi, dönem karşılaştırma, yazdırılabilir)
  - Stok yaşlandırma (bucket grafik: 0-30 yeşil, 31-60 sarı, 61-90 turuncu, 90+ kırmızı)
  - ABC analizi (pareto grafik + A/B/C listesi)
  - Kritik stok (reorder point altı, kırmızı satır vurgusu)
  - SKT raporu (kalan gün bazlı, renk kodlu)
  - Transit stok (kaynak→hedef, süre)
  - Hareketsiz stok (son hareket gün sayısı, filtre)
  - Konsiye stok (tedarikçi bazlı, bakiye, satılan)
- **Satın alma raporları**:
  - PO durumu özeti (pie grafik: bekleyen/onaylı/tamamlanan)
  - Tedarikçi performansı (teslim süresi, doğruluk oranı)
  - Harcama analizi (tedarikçi/kategori/dönem bar grafik)
  - RFQ/teklif geçmişi
- **Transfer raporları**:
  - Transfer durumu özeti
  - Tutarsızlık raporu (çözülen/açık, kayıp oranı)
  - Mağaza talep sıklığı (bar grafik)
  - İrsaliye listesi
- **Kart raporları**:
  - Bakiye özeti (kategori bazlı)
  - Hareket raporu (yükleme/harcama/iade kırılımlı)
  - Süresi dolacak kartlar
  - Kategori kullanım analizi
- **Fire raporları**:
  - Fire özeti (sebep kodu pie grafik)
  - SKT fire vs manuel fire karşılaştırma
  - Fire oranı trendi (fire/satış %, çizgi grafik)
- **Sayım raporları**:
  - Sayım sonuç özeti (fark tutar/yüzde, lokasyon/kategori)

### Sayım
- **Sayım listesi**: AG Grid (no, lokasyon, durum badge, tarih)
- **Sayım formu**: lokasyon seçimi → ürün bazlı miktar girişi (AG Grid), fark sütunu renk kodlu

### Fire
- **Fire listesi**: AG Grid (no, lokasyon, sebep, tutar, durum badge)
- **Fire formu**: lokasyon seçimi, sebep kodu Select2, kalem ekleme (AG Grid inline)

### Finans
- **Cari hesap listesi**: AG Grid (kod, isim, tip, bakiye)
- **Cari hesap ekstre**: AG Grid (tarih, tür, borç, alacak, bakiye)
- **Banka hesapları**: liste + ekstre

### Sistem Ayarları
- **Ayarlar formu**: kategori bazlı sekmeler, anahtar-değer düzenlenebilir
- **Audit log**: AG Grid (tarih, entity, aksiyon, kullanıcı), detay modal (eski/yeni değer diff)
- **Bildirimler**: kullanıcı bildirim listesi, tercih ayarları (hangi tipleri al)
- **Arka plan işler**: AG Grid (iş adı, durum, son çalışma, sonraki), manuel tetikle butonu

## UI Genel Kalıplar
Her liste sayfası şablonu:
```
PageHeader (başlık + "Yeni Ekle" butonu)
├── Hızlı filtre arama çubuğu
├── AG Grid DataTable
│   ├── multi-select kolon filtreleri
│   ├── durum badge'leri
│   ├── aksiyon sütunu (sağda sabitlenmiş)
│   └── alt: sayfalama + toplam kayıt
└── ExportButtons (Excel, CSV)
```

Her form sayfası şablonu:
```
PageHeader (başlık + breadcrumb)
├── Form (React Hook Form + Zod)
│   ├── Select2 dropdown'lar (SearchableSelect / AsyncSelect)
│   ├── Inline validation hataları
│   └── Koşullu alanlar
└── FormActions (Kaydet + İptal)
```

## Kabul Kriterleri
- [ ] Tüm modül ekranları render oluyor
- [ ] AG Grid tablo'lar server-side pagination ile çalışıyor
- [ ] Multi-select kolon filtreleri çalışıyor
- [ ] Select2 dropdown'lar async arama ile çalışıyor
- [ ] Form validasyonları çalışıyor (Zod + React Hook Form)
- [ ] Durum badge'leri renk kodlu
- [ ] Boş/yükleme/hata durumları gösteriliyor
- [ ] Excel/CSV export çalışıyor
- [ ] Yetki kontrolü: yetkisiz ekranlar gizleniyor
- [ ] Responsive: sidebar katlanabilir, mobilde gizleniyor
