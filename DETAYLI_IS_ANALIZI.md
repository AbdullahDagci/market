# ERTANSA MARKET ERP + POS SİSTEMİ - DETAYLI İŞ ANALİZİ

> **Tarih:** 2026-04-06  
> **Kapsam:** 14 Market Şubesi + 1 Ana Depo  
> **Sistem:** Perakende ERP + POS + Mobil Depo Yönetimi

---

## 1. GENEL BAKIŞ VE İŞ MODELİ

### 1.1 Organizasyon Yapısı

```
ERTANSA Merkez Yönetim
├── Ana Depo (1 adet)
│   ├── Kabul Alanı (Tedarikçilerden gelen mallar)
│   ├── Depolama Alanı (Kuru / Soğuk / Donmuş)
│   ├── Sevkiyat Alanı (Şubelere dağıtım)
│   └── İade Alanı (Şubelerden dönen mallar)
│
├── Market Şubeleri (14 adet)
│   ├── Satış Alanı (Raf / Reyon / Soğutucu / Dondurucu)
│   ├── Depo Alanı (Arka depo)
│   ├── Kasa Noktaları (Her şubede N adet kasa)
│   └── Mal Kabul Noktası
│
└── Merkez Ofis
    ├── Satın Alma Birimi
    ├── Muhasebe / Finans
    ├── Fiyatlandırma / Kategori Yönetimi
    └── IT / Sistem Yönetimi
```

### 1.2 Temel İş Akışı Özeti

```
Tedarikçi Fiyat Toplama → En Uygun Seçim → Satın Alma Siparişi → Ana Depoya Teslim
    → Şube Sipariş (Mobil/Web) → Depodan Sevkiyat → Şubede Mal Kabul (Mobil)
        → Raflara Yerleştirme → POS Satış → Stok Düşüm → Raporlama
```

---

## 2. MODÜL BAZLI DETAYLI ANALİZ

---

### 2.1 KİMLİK VE YETKİ YÖNETİMİ (Identity & Access)

#### 2.1.1 Kullanıcı Rolleri ve Yetki Matrisi

| Rol | Kapsam | Temel Yetkiler |
|-----|--------|----------------|
| **Sistem Yöneticisi** | Tüm sistem | Her şeye tam erişim, sistem ayarları, kullanıcı yönetimi |
| **Satın Alma Müdürü** | Merkez | Tedarikçi yönetimi, teklif toplama, sipariş onaylama, sözleşme yönetimi |
| **Satın Alma Uzmanı** | Merkez | Teklif talebi oluşturma, fiyat karşılaştırma, PO taslağı |
| **Depo Müdürü** | Ana Depo | Tüm depo operasyonları, sevkiyat onayı, irsaliye yönetimi |
| **Depo Görevlisi** | Ana Depo | Mal kabul, toplama, paketleme, sevkiyat hazırlama |
| **Bölge Müdürü** | Birden fazla şube | Atanmış şubelerin raporlarını görme, transfer onaylama |
| **Şube Müdürü** | Tek şube | Şube operasyonları, sipariş, mal kabul onayı, sayım, fire |
| **Şube Müdür Yardımcısı** | Tek şube | Müdür yokluğunda operasyonel yetkiler (sınırlı) |
| **Kasiyer** | Tek şube, tek kasa | Satış, iade (onaylı), kasa açma/kapama |
| **Reyon Görevlisi** | Tek şube | Raf düzeni, SKT kontrol, fire bildirimi, sayım |
| **Muhasebe** | Merkez | Cari hesaplar, banka işlemleri, fatura eşleştirme, raporlar |
| **Fiyatlandırma Uzmanı** | Merkez | Fiyat listesi, promosyon, kampanya yönetimi |

#### 2.1.2 Gerçek Hayat Senaryoları

**Senaryo: Şube Müdürü İzinde**
- Şube müdür yardımcısı veya bölge müdürü geçici yetki devralmalı
- Sistem "vekalet" mekanizması desteklemeli
- Vekalet süresi belirlenebilmeli (başlangıç-bitiş tarihi)
- Vekalet bitince yetkiler otomatik geri alınmalı

**Senaryo: Kasiyer Vardiya Değişimi**
- Kasiyer A kasayı kapatır → sayım yapar → fark varsa açıklama girer
- Kasiyer B aynı fiziksel kasayı yeni oturumla açar
- Gün içinde aynı kasada birden fazla oturum olabilir
- Her oturumun ayrı Z raporu çıkar

**Senaryo: Çoklu Şube Yetkisi**
- Bir kullanıcı birden fazla şubeye atanabilmeli (gezici müdür/denetçi)
- Hangi şubeye giriş yaptıysa o şubenin verilerini görmeli
- Şube değiştirme oturum içinde yapılabilmeli

#### 2.1.3 Esneklik Gereksinimleri

- [ ] **Vekalet Sistemi:** Kullanıcıya geçici rol/yetki ataması (tarih aralıklı)
- [ ] **Dinamik Yetki:** Yeni modül eklendiğinde yetki tanımı kod değişikliği gerektirmemeli
- [ ] **IP/Cihaz Kısıtlama:** Kasiyerler sadece şube ağından giriş yapabilmeli
- [ ] **Çalışma Saati Kısıtlama:** Belirli roller sadece mesai saatlerinde giriş yapabilmeli
- [ ] **İki Faktörlü Doğrulama:** Yönetici rolleri için opsiyonel 2FA

---

### 2.2 ÜRÜN KATALOĞU (Catalog)

#### 2.2.1 Ürün Tipleri ve Davranışları

| Tip | Barkod | Stok Takibi | Tartım | Örnek |
|-----|--------|-------------|--------|-------|
| **Standart** | Tekil EAN-13 | Adet bazlı | Hayır | Süt 1L, Bisküvi, Deterjan |
| **Tartılı** | 2XPPPP0WWWWWC | Kg bazlı | Evet | Peynir, Zeytin, Meyve-Sebze |
| **Varyantlı** | Her varyanta ayrı barkod | Varyant bazlı | Hayır | Tişört (S/M/L/XL), Çorap (36-38/39-41) |
| **Paket (Bundle)** | Paket barkodu | Bileşen bazlı | Hayır | Kahvaltı Seti, Temizlik Paketi |

#### 2.2.2 Gerçek Hayat Senaryoları

**Senaryo: Tedarikçi Barkodu vs Mağaza Barkodu**
- Tedarikçi kendi barkodunu basıyor (ana barkod)
- Mağaza bazı ürünlere kendi iç barkodunu basabilir (raf etiketi)
- Bir üründe birden fazla barkod olabilir (eski barkod, yeni barkod, tedarikçi barkodu)
- POS herhangi bir barkodu okuttuğunda doğru ürünü bulmalı

**Senaryo: Tartılı Ürün Fiyat Değişimi**
- Zeytin kg fiyatı değişti
- Rafta eski fiyatla basılmış etiketli ürünler var
- Kasada barkod okutulduğunda: barkoddan gramajı al, güncel birim fiyatla çarp
- Müşteri eski etiketi gösterirse → kasiyer yönetici onayıyla eski fiyat uygulayabilmeli

**Senaryo: Ürün Birimi Dönüşümü**
- Tedarikçiden "koli" ile alıyorsun (1 koli = 12 adet)
- Depoda "koli" olarak depolanıyor
- Şubeye "adet" olarak gönderiliyor
- POS'ta "adet" olarak satılıyor
- Sistem tüm bu dönüşümleri otomatik yapmalı

**Senaryo: Mevsimsel Ürünler**
- Yaz aylarında dondurma çeşitleri artıyor
- Kış aylarında bazı ürünler pasife alınıyor
- Pasif ürünler stokta kalabilir ama yeni sipariş verilmez
- Sezon başında toplu aktivasyon gerekebilir

**Senaryo: Ürün Değişikliği / Yenileme**
- Tedarikçi ürün ambalajını değiştirdi, yeni barkod geldi
- Eski barkodlu stok hala depoda/şubede var
- Her iki barkod da aynı ürüne bağlanmalı
- Eski barkod "pasif barkod" olarak kalmalı (geçiş dönemi)

#### 2.2.3 Esneklik Gereksinimleri

- [ ] **Çoklu Barkod:** Ürün başına sınırsız barkod (ana/alternatif/eski/tedarikçi)
- [ ] **Birim Dönüşüm Zinciri:** Koli → Paket → Adet → Gram (çok seviyeli)
- [ ] **Toplu İşlem:** Excel ile toplu ürün ekleme/güncelleme/fiyat değiştirme
- [ ] **Ürün Geçmişi:** Fiyat/barkod/tedarikçi değişiklik tarihçesi
- [ ] **Ürün Etiket Basımı:** Raf etiketi, fiyat etiketi, barkod etiketi şablonları
- [ ] **Ürün Görselleri:** Birden fazla görsel, sıralama, admin panelde önizleme

---

### 2.3 TEDARİKÇİ YÖNETİMİ (Supplier)

#### 2.3.1 Tedarikçi Bilgi Yapısı

```
Tedarikçi
├── Firma Bilgileri (Unvan, VKN/TCKN, Adres, İletişim)
├── İletişim Kişileri (Satış temsilcisi, Muhasebe, Sevkiyat)
├── Ödeme Koşulları (Vade, İskonto, Ödeme Yöntemi)
├── Ürün İlişkileri (Hangi ürünleri tedarik ediyor)
├── Sözleşmeler (Dönemsel fiyat anlaşmaları)
├── Performans Kayıtları (Teslimat süresi, kalite, iade oranı)
└── Cari Hesap (Borç/Alacak takibi)
```

#### 2.3.2 Gerçek Hayat Senaryoları

**Senaryo: Aynı Ürün Birden Fazla Tedarikçide**
- Coca-Cola hem A distribütöründen hem B distribütöründen alınabiliyor
- Her distribütörün fiyatı, minimum sipariş miktarı, teslimat süresi farklı
- Sistem hangi tedarikçinin daha avantajlı olduğunu gösterebilmeli
- Tedarikçi bazlı ürün fiyat karşılaştırma raporu

**Senaryo: Tedarikçi Vade Takibi**
- A tedarikçisi: 30 gün vade, %2 peşin iskonto
- B tedarikçisi: 60 gün vade, iskonto yok
- C tedarikçisi: Peşin, %5 iskonto
- Satın alma kararında vade + iskonto + birim fiyat birlikte değerlendirilmeli

**Senaryo: Tedarikçi Performans Değerlendirme**
- Son 6 ayda kaç sipariş verildi?
- Ortalama teslimat süresi nedir? (söz verilen vs gerçekleşen)
- Kaç kez eksik/hatalı teslimat oldu?
- İade oranı nedir?
- Bu veriler bir sonraki teklif değerlendirmesinde kriter olmalı

**Senaryo: Tedarikçi Değişikliği**
- Bir ürünün tedarikçisi değişiyor
- Mevcut tedarikçideki açık siparişler tamamlanmalı
- Yeni tedarikçiye geçiş tarihi belirlenmeli
- Ürün-tedarikçi ilişkisi tarihçesi tutulmalı

#### 2.3.3 Esneklik Gereksinimleri

- [ ] **Tedarikçi Puanlama:** Otomatik performans skoru (teslimat, kalite, fiyat)
- [ ] **Sözleşme Yönetimi:** Dönemsel fiyat anlaşmaları, otomatik hatırlatma
- [ ] **Tedarikçi Portalı:** (gelecek faz) Tedarikçilerin kendi siparişlerini görmesi
- [ ] **Alternatif Tedarikçi Önerisi:** Stok düştüğünde en uygun tedarikçi önerisi

---

### 2.4 SATIN ALMA SÜRECİ (Procurement)

#### 2.4.1 Tam Satın Alma Yaşam Döngüsü

```
┌─────────────────────────────────────────────────────────────────┐
│                    SATIN ALMA SÜRECİ                            │
│                                                                 │
│  1. İHTİYAÇ TESPİTİ                                           │
│     ├── Otomatik: Stok minimum seviyenin altına düştü          │
│     ├── Manuel: Satın alma uzmanı talep oluşturdu              │
│     └── Şube Talebi: Şube müdürü özel ürün talep etti         │
│                          ↓                                      │
│  2. SATIN ALMA TALEBİ (Purchase Request)                       │
│     ├── Taslak → Onay Bekliyor → Onaylandı/Reddedildi         │
│     ├── Onay: Satın Alma Müdürü                                │
│     └── Tutar bazlı onay seviyeleri (opsiyonel)                │
│                          ↓                                      │
│  3. TEKLİF TOPLAMA (RFQ - Request for Quotation)               │
│     ├── En az 3 tedarikçiye teklif gönder                      │
│     ├── Teklif süresi belirle                                   │
│     ├── Tedarikçiler fiyat + vade + teslimat süresi bildirir   │
│     └── Sözleşmeli tedarikçiler varsa doğrudan PO oluşabilir  │
│                          ↓                                      │
│  4. TEKLİF DEĞERLENDİRME (Quotation Evaluation)               │
│     ├── Yan yana karşılaştırma tablosu                         │
│     ├── Kalem bazlı değerlendirme (farklı ürünler farklı       │
│     │   tedarikçilerden seçilebilir)                            │
│     ├── Seçim gerekçesi zorunlu                                │
│     └── En düşük fiyat yeşil, en yüksek kırmızı vurgulu       │
│                          ↓                                      │
│  5. SATIN ALMA SİPARİŞİ (Purchase Order)                      │
│     ├── PO kaynağı: Teklif / Sözleşme / Manuel                │
│     ├── Fiyat kaynağı açıkça belirtilir                        │
│     ├── Taslak → Onaylandı → Gönderildi → Kısmen Teslim      │
│     │   → Tamamlandı / İptal                                   │
│     └── PDF çıktı + tedarikçiye e-posta                        │
│                          ↓                                      │
│  6. MAL KABUL (Goods Receipt)                                  │
│     ├── PO bazlı kabul (PO seç → beklenen ürünleri gör)       │
│     ├── Mobil barkod okutma ile ürün doğrulama                 │
│     ├── Miktar toleransı: %10 (ayarlanabilir)                  │
│     ├── Lot/SKT girişi (gerekli ürünlerde)                    │
│     ├── Kısmi teslimat desteklenir                             │
│     ├── Kabul → Stok artışı (InventoryMovement)               │
│     └── İrsaliye numarası zorunlu                              │
│                          ↓                                      │
│  7. FATURA EŞLEŞTIRME                                          │
│     ├── Mal kabul ↔ Tedarikçi faturası karşılaştırma          │
│     ├── 3'lü eşleştirme: PO - İrsaliye - Fatura               │
│     ├── Fark varsa uyarı (miktar/fiyat/KDV)                   │
│     └── Onay sonrası cari hesaba borç kaydı                   │
└─────────────────────────────────────────────────────────────────┘
```

#### 2.4.2 Gerçek Hayat Senaryoları

**Senaryo: Acil Satın Alma**
- Bir üründe beklenmedik talep artışı (bayram öncesi, kampanya)
- Normal süreç (PR → RFQ → PO) çok uzun sürer
- "Acil Satın Alma" modu: Direkt PO oluşturma yetkisi (Satın Alma Müdürü)
- Gerekçe zorunlu, sonradan denetim kaydı

**Senaryo: Kısmi Teslimat**
- 100 koli sipariş verildi, tedarikçi 70 koli getirdi
- Mal kabul 70 koli üzerinden yapılır
- PO durumu "Kısmen Teslim Alındı" olur
- Kalan 30 koli için:
  - Seçenek A: Beklemeye devam
  - Seçenek B: Kalan iptal, farklı tedarikçiden temin
  - Seçenek C: Bekleme süresi aşılırsa otomatik uyarı

**Senaryo: Tedarikçi Fiyat Farklı Geldi**
- PO'da birim fiyat 10 TL, faturada 11 TL geldi
- Sistem uyarı verir
- Seçenekler:
  - Fatura fiyatını kabul et (fark kaydedilir)
  - Tedarikçiyle görüşülmek üzere beklet
  - Reddet ve düzeltme faturası iste

**Senaryo: Ürün Kalite Sorunu**
- Mal kabulde ürünler kontrol ediliyor
- 100 koliden 5'i hasarlı
- Hasarlı ürünler "Kabul Edilmedi" olarak işaretlenir
- 95 koli stoka girer, 5 koli iade fişi kesilir
- Tedarikçi cari hesabına 5 kolinin tutarı alacak yazılır

**Senaryo: Dönemsel Sözleşme Fiyatları**
- Yıllık sözleşme yapılan tedarikçiler var
- Sözleşmedeki fiyatlar belli dönem geçerli
- Sözleşme fiyatı varsa RFQ'ya gerek yok, direkt PO oluşur
- Sözleşme bitim tarihine 30 gün kala otomatik hatırlatma
- Sözleşme yenilendiğinde eski fiyatlar arşivlenir

**Senaryo: Otomatik Yeniden Sipariş Önerisi**
- Her gece çalışan job: minimum stok seviyesinin altındaki ürünleri tespit et
- Önerilen sipariş miktarı = Maksimum stok - Mevcut stok + Bekleyen siparişler
- Tedarikçi minimum sipariş miktarını dikkate al
- Son 30/60/90 günlük satış hızını analiz et
- Satın alma uzmanına bildirim gönder

#### 2.4.3 Esneklik Gereksinimleri

- [ ] **Onay Hiyerarşisi:** Tutar bazlı çok seviyeli onay (örn: 50K altı direkt, 50K-200K müdür, 200K+ genel müdür)
- [ ] **Otomatik PO:** Sözleşmeli ürünlerde stok düşünce otomatik PO taslağı
- [ ] **Tedarikçi Fiyat Geçmişi:** Ürün bazlı fiyat trendi grafiği
- [ ] **Mevsimsel Planlama:** Geçmiş yıl verilerine göre stok planlama önerisi
- [ ] **Toplu PO:** Birden fazla PR'ı tek PO'da birleştirme
- [ ] **PO Revizyonu:** Onaylanmış PO'da miktar/fiyat değişikliği (revizyon numarasıyla)

---

### 2.5 DEPO YÖNETİMİ (Warehouse)

#### 2.5.1 Ana Depo Yapısı

```
ANA DEPO
├── KABUL ALANI
│   ├── Rampa 1 (Kuru gıda)
│   ├── Rampa 2 (Soğuk zincir)
│   └── Rampa 3 (Genel)
│
├── DEPOLAMA ALANLARI
│   ├── Kuru Depo
│   │   ├── Koridor A (Gıda)
│   │   ├── Koridor B (Temizlik)
│   │   ├── Koridor C (Kişisel bakım)
│   │   └── Koridor D (Kırtasiye/Diğer)
│   ├── Soğuk Oda (+2°C / +8°C)
│   │   ├── Süt ürünleri
│   │   ├── Şarküteri
│   │   └── Meyve-Sebze
│   └── Dondurucu (-18°C / -25°C)
│       ├── Dondurulmuş gıda
│       └── Dondurma
│
├── SEVKİYAT ALANI
│   ├── Toplama (Picking) Alanı
│   ├── Paketleme/Kontrol Alanı
│   └── Yükleme Rampaları
│
└── İADE/HASARLI ALANI
    ├── Tedarikçiye iade bekleyen
    └── İmha bekleyen (fire)
```

#### 2.5.2 Gerçek Hayat Senaryoları

**Senaryo: Soğuk Zincir Yönetimi**
- Süt ürünleri soğuk depoda saklanmalı
- Ürün depolama kuralında "StorageType: Cold" tanımlı
- Mal kabulde soğuk zincir ürünü sıcak depoya konulamaz
- Soğuk depodan sevkiyatta soğuk zincir aracı gerekli (bilgi notu)
- Sıcaklık ihlali kayıt altında tutulmalı (gelecek entegrasyon: IoT sensörler)

**Senaryo: Depo Lokasyon Takibi**
- Her ürünün depoda nerede olduğu bilinmeli
- Toplama (picking) sırasında "Koridor A, Raf 3, Bölme 2" gibi yönlendirme
- FIFO/FEFO ilkesine göre hangi lottan alınacağı belirtilir
- Yer değiştirme (relocation) kayıt altında

**Senaryo: Kapasite Yönetimi**
- Depoda yer kalmadığında uyarı
- Bölge bazlı doluluk oranı takibi
- Yeni mal gelecekse yer planlaması yapılabilmeli

#### 2.5.3 Esneklik Gereksinimleri

- [ ] **Dinamik Lokasyon:** Raf/bölme yapısı sabit değil, ihtiyaca göre tanımlanabilir
- [ ] **Doluluk Takibi:** Lokasyon bazlı kapasite ve doluluk oranı
- [ ] **Toplama Rotası Optimizasyonu:** En kısa yol ile toplama sırası
- [ ] **Çapraz Sevkiyat (Cross-Docking):** Depoya giren mal direkt şubeye yönlendirme
- [ ] **Barkodlu Lokasyon:** Her raf/bölmenin barkodu, mobil ile okutarak işlem

---

### 2.6 ŞUBE YÖNETİMİ (Store)

#### 2.6.1 Şube Yapısı

```
MARKET ŞUBESİ
├── SATIŞ ALANI
│   ├── Kuru gıda reyonları
│   ├── Soğutucu dolapları (süt, şarküteri)
│   ├── Dondurucu
│   ├── Meyve-Sebze standı (tartılı ürünler)
│   ├── Kasap/Şarküteri tezgahı (tartılı ürünler)
│   └── Kasa önü ürünleri
│
├── KASALAR
│   ├── Kasa 1..N (her birinde ÖKC cihazı)
│   ├── Self-servis kasa (gelecek faz)
│   └── Hızlı kasa (10 ürün altı)
│
├── ARKA DEPO
│   ├── Kuru ürün rafları
│   ├── Mini soğuk oda
│   └── Tezgah hazırlık alanı
│
└── MAL KABUL KAPISI
    └── Tartı + barkod okuyucu
```

#### 2.6.2 Gerçek Hayat Senaryoları

**Senaryo: Yeni Şube Açılışı**
1. Sistem yöneticisi yeni şube kaydı oluşturur
2. Şube kodu atanır (STR-015)
3. Kasalar ve ÖKC cihazları tanımlanır
4. Şube müdürü ve personel atanır
5. Başlangıç stoku girilir (açılış stoku)
6. Fiyat listeleri atanır
7. Tedarik zinciri bağlantıları kurulur (hangi depodan beslenir)
8. Test satışları yapılır
9. Şube aktif edilir

**Senaryo: Şube Kapanışı (Geçici/Kalıcı)**
- Tadilat için geçici kapanış: Stoklar korunur, sipariş duraklatılır
- Kalıcı kapanış: Stoklar diğer şubelere/depoya transfer edilir
- Cari hesaplar kapatılır
- Açık siparişler iptal edilir

**Senaryo: ÖKC Cihaz Arızası**
- Kasada ÖKC arızalanırsa satış yapılamaz (yasal zorunluluk)
- Yedek ÖKC cihazı devreye alınabilmeli
- Arızalı cihaz "Bakımda" statüsüne alınır
- Servis çağrısı oluşturulur
- Cihaz geçmişi tutulur (arıza kayıtları)

**Senaryo: Şube Bazlı Fiyat Farkı**
- Bazı şubelerde kira/maliyet yüksek
- Bu şubelerde belirli ürünlere farklı fiyat uygulanabilmeli
- Merkez fiyat listesi + şube bazlı üst yazma (override)
- Promosyonlar şube bazlı veya tüm şubelere uygulanabilmeli

---

### 2.7 ŞUBE SİPARİŞ SÜRECİ (Store Requisition → Transfer)

#### 2.7.1 Tam Sipariş-Teslim Yaşam Döngüsü

```
┌──────────────────────────────────────────────────────────────────────┐
│              ŞUBE SİPARİŞ → TESLİM SÜRECİ                          │
│                                                                      │
│  ŞUBE TARAFINDA (Mobil Uygulama veya Web)                           │
│  ──────────────────────────────────────────                          │
│  1. Şube müdürü/görevlisi sipariş oluşturur                        │
│     ├── Mobil: Ürünleri barkod okutarak listeye ekler               │
│     ├── Web: Ürün arama/seçme ile listeye ekler                    │
│     ├── Geçmiş sipariş şablonu kullanabilir                        │
│     ├── Sistem otomatik öneri sunar (düşük stoklu ürünler)         │
│     └── Miktar girer (satış birimi veya sipariş birimi)            │
│                                                                      │
│  2. Sipariş gönderilir → Durum: "Onay Bekliyor"                    │
│     └── Şube sadece kendi adına sipariş verebilir                   │
│                                                                      │
│  DEPO TARAFINDA                                                      │
│  ─────────────                                                       │
│  3. Depo müdürü/görevlisi siparişi görür                           │
│     ├── Miktarları ayarlayabilir (stok yetersizse azaltır)          │
│     ├── Ürün değiştirebilir (muadil ürün önerisi)                  │
│     ├── Teslim tarihini belirler                                    │
│     └── Onaylar → Transfer Emri oluşur                             │
│                                                                      │
│  4. Toplama (Picking) - Mobil Uygulama                              │
│     ├── Depo görevlisi toplama listesini açar                       │
│     ├── Lokasyon sırasına göre ürünleri toplar                     │
│     ├── Her ürünü barkod okutarak doğrular                         │
│     ├── Lot/SKT bilgisi FEFO'ya göre önerilir                     │
│     └── Eksik ürün varsa bildirir                                   │
│                                                                      │
│  5. Sevkiyat Hazırlama                                              │
│     ├── Toplanan ürünler kontrol edilir                              │
│     ├── İrsaliye (Waybill) oluşturulur                             │
│     ├── İrsaliye yazdırılmadan sevkiyat başlamaz                   │
│     ├── Kaynak stoktan düşüm yapılır                               │
│     ├── Transit stoka eklenir                                       │
│     └── Durum: "Sevk Edildi"                                       │
│                                                                      │
│  ŞUBE TARAFINDA (Mobil Uygulama)                                    │
│  ──────────────────────────────                                      │
│  6. Mal Kabul                                                        │
│     ├── Şube görevlisi sevkiyatı görür                              │
│     ├── Ürünleri tek tek barkod okutarak teslim alır               │
│     ├── Miktar kontrolü yapar (beklenen vs gelen)                  │
│     ├── Hasarlı/eksik ürün varsa not düşer                         │
│     ├── Lot/SKT doğrulaması yapar                                  │
│     ├── Onaylar → Hedef stoka eklenir                              │
│     ├── Transit stoktan düşülür                                    │
│     └── Durum: "Teslim Alındı"                                     │
│                                                                      │
│  7. Tutarsızlık Yönetimi (Discrepancy)                              │
│     ├── Gönderilen ≠ Teslim alınan → Otomatik tutarsızlık kaydı   │
│     ├── 5 çözüm aksiyonu:                                          │
│     │   ├── Olduğu gibi kabul et                                   │
│     │   ├── Yeniden gönderim talep et                              │
│     │   ├── Kaynağa iade et                                        │
│     │   ├── Zayi yaz (fire)                                        │
│     │   └── Stok düzeltme yap                                      │
│     └── Tüm tutarsızlıklar çözülmeden transfer kapatılmaz         │
└──────────────────────────────────────────────────────────────────────┘
```

#### 2.7.2 Gerçek Hayat Senaryoları

**Senaryo: Şubeler Arası Transfer**
- Şube A'da ürün fazla, Şube B'de yetersiz
- Şube B transfer talebi oluşturur
- Şube A onaylar (veya reddeder - kendi stoğu da düşükse)
- Her iki şubenin onayı gerekli
- İrsaliye kesilir
- Sevkiyat + mal kabul süreci işler
- Tutarsızlık varsa aynı süreç uygulanır

**Senaryo: Acil Sipariş**
- Şubede bir ürün beklenmedik şekilde bitti (rafta yok)
- "Acil" öncelikli sipariş oluşturulabilir
- Depo tarafında acil siparişler üstte görünür
- Aynı gün sevkiyat hedeflenir
- Acil siparişlerin ayrı raporu tutulur (sıklık analizi)

**Senaryo: Sipariş Şablonları**
- Her şubenin haftalık rutin siparişi benzer
- "Haftalık Temel Sipariş" şablonu oluşturulabilir
- Şablon üzerinden hızlıca sipariş oluşturulur
- Miktarlar ihtiyaca göre ayarlanır
- Mevsime göre farklı şablonlar tanımlanabilir

**Senaryo: Kısmi Kabul**
- 50 ürünlük sevkiyat geldi
- 45 ürün sorunsuz kabul edildi
- 3 ürün hasarlı (kırık/ezik ambalaj)
- 2 ürün hiç gelmemiş
- Hasarlı: Fotoğraf çekilir, tutarsızlık kaydı açılır
- Eksik: Tutarsızlık kaydı açılır, depo araştırır

**Senaryo: Yanlış Ürün Gönderimi**
- Sipariş edilen A ürünü yerine B ürünü geldi
- Şube B ürünü kabul etmeyebilir → İade
- Veya B ürünü kabul edip A ürününü tekrar talep edebilir
- Her iki durum da kayıt altına alınır

**Senaryo: İrsaliye Uyuşmazlığı**
- İrsaliyede 100 adet yazıyor, fiili sayım 97 adet
- Şube 97 adet üzerinden kabul yapar
- 3 adetlik fark tutarsızlık kaydına düşer
- Araştırma sonucu: Depoda yanlış sayım / Yolda kayıp
- Çözüm aksiyonu belirlenir ve uygulanır

#### 2.7.3 Esneklik Gereksinimleri

- [ ] **Sipariş Şablonları:** Şube bazlı tekrarlayan sipariş kalıpları
- [ ] **Otomatik Sipariş Önerisi:** Satış hızına göre şube stok seviyesi tahmini
- [ ] **Toplu Onay:** Depo müdürünün birden fazla siparişi toplu onaylaması
- [ ] **Rota Planlaması:** Hangi şubeye hangi gün teslimat yapılacağı takvimi
- [ ] **Taşıma Takibi:** Sevkiyatın şubeye ulaşma durumu (yolda/teslim edildi)
- [ ] **Şubeler Arası Öneri:** "A şubesinde fazla stok var" bildirimi ile otomatik transfer önerisi

---

### 2.8 STOK YÖNETİMİ (Inventory)

#### 2.8.1 Altın Kural

> **Stok bakiyesi (InventoryBalance) ASLA doğrudan güncellenmez.**
> Tüm stok değişiklikleri InventoryMovement + InventoryMovementLine üzerinden yapılır.
> Bakiye, hareketlerin projeksiyonudur.

#### 2.8.2 Stok Hareket Türleri (16 adet)

| Hareket Türü | Yön | Tetikleyen |
|-------------|------|-----------|
| GoodsReceipt | + | Tedarikçiden mal kabul |
| TransferShipment | - | Depodan sevkiyat |
| TransferReceipt | + | Şubede mal kabul |
| InternalTransfer | ± | Depo içi yer değiştirme |
| SaleComplete | - | POS satış |
| SaleReturn | + | Satış iadesi |
| CountAdjustmentPlus | + | Sayım fazlası |
| CountAdjustmentMinus | - | Sayım eksiği |
| WastePosting | - | Fire/zayi |
| ManualAdjustment | ± | Manuel düzeltme (yönetici) |
| OpeningStock | + | Açılış stoku |
| ConsignmentReceive | + | Konsinye mal alımı |
| ConsignmentReturn | - | Konsinye mal iadesi |
| ConsignmentSale | - | Konsinye mal satışı |
| ExpiryWriteOff | - | SKT geçmiş ürün imhası |
| DiscrepancyAdjustment | ± | Tutarsızlık düzeltme |

#### 2.8.3 Maliyet Hesaplama Yöntemleri

| Yöntem | Açıklama | Kullanım Alanı |
|--------|----------|----------------|
| **Ağırlıklı Ortalama** (Varsayılan) | Her alımda ortalama birim maliyet güncellenir | Çoğu ürün |
| **FIFO** | İlk giren ilk çıkar, lot bazlı maliyet | SKT takipli ürünler |
| **Son Alış Maliyeti** | En son alım fiyatı = maliyet | Hızlı fiyat değişen ürünler |

#### 2.8.4 SKT (Son Kullanma Tarihi) Yönetimi

```
SKT Kontrol Akışı:
                                                    
Ürün SKT'si yaklaşıyor ←── Gece Job kontrol eder
         │
         ├── SKT > 30 gün → Normal satış
         │
         ├── SKT 7-30 gün → Uyarı (ExpiryAction ayarına göre)
         │   ├── Warn: Bildirim gönder, satış devam
         │   ├── AutoDiscount: Otomatik indirim uygula (%30, %50, vb.)
         │   └── Block: Satışı engelle
         │
         ├── SKT < 7 gün → Kritik uyarı
         │   ├── AutoDiscount: Daha yüksek indirim (%70, %80)
         │   └── AutoWaste: Otomatik fire kaydı oluştur
         │
         └── SKT geçmiş → 
             ├── Satış kesinlikle engellenir
             ├── Otomatik fire kaydı (onay gerektirebilir)
             └── Stoktan düşülür (ExpiryWriteOff)
```

#### 2.8.5 Gerçek Hayat Senaryoları

**Senaryo: Negatif Stok Durumu**
- POS'ta ürün satılıyor ama stok 0 görünüyor
- Varsayılan: Negatif stok engellenir (satış bloklanır)
- Ürün bazlı ayar: Bazı ürünlere negatif stok izin verilebilir
  - Örnek: Ekmek (sabah gelecek ama akşamdan satış başlayabilir)
- Negatif stok olan ürünler için özel rapor
- Sayım ile düzeltme beklenir

**Senaryo: Transit Stok Takibi**
- Depodan sevk edildi ama şubeye henüz ulaşmadı
- Bu sürede ürün "transit stok" olarak takip edilir
- Ne depoda ne şubede gerçek stokta görünür
- Transit süresi uzarsa (24 saatten fazla) uyarı

**Senaryo: Lot Takibi**
- Aynı ürünün farklı tarihli partileri var
- Lot 1: SKT 2026-05-15, 50 adet
- Lot 2: SKT 2026-07-20, 100 adet
- POS satışta FEFO: Önce Lot 1 satılır
- Mal kabulde yeni lot otomatik oluşur

**Senaryo: Konsinye Stok**
- Bazı tedarikçiler ürünü konsinye verir (ödemesiz)
- Satıldıkça tedarikçiye borç yazılır
- Satılmayan iade edilir (ödemesiz)
- Konsinye stok normal stoktan ayrı takip edilir
- Konsinye ürünlerin maliyet muhasebesi farklı

**Senaryo: Stok Devir Hızı Analizi**
- Ürün bazlı: Son 30/60/90 günde ne kadar satıldı?
- Yavaş hareket eden ürünler (slow-moving): 90 gün satışı olmayan
- Ölü stok (dead stock): 180 gün satışı olmayan
- ABC analizi: A (yüksek cirolu %20 ürün), B (orta), C (düşük)
- Rafta yer kaplamaya değmeyecek ürünlerin tespiti

#### 2.8.6 Esneklik Gereksinimleri

- [ ] **Stok Alarm Seviyeleri:** Minimum / Yeniden sipariş noktası / Maksimum (ürün + lokasyon bazlı)
- [ ] **Otomatik Sipariş Tetikleme:** Minimum altına düşünce otomatik satın alma talebi
- [ ] **Stok Yaşlandırma:** Depoda/şubede ne kadar süredir duruyor
- [ ] **Parti (Batch) Takibi:** Tedarikçi parti numarası ile izlenebilirlik
- [ ] **Seri Numarası Takibi:** Elektronik ürünler için (gelecek faz)
- [ ] **Çoklu Depo Bakiyesi:** Ürünün tüm lokasyonlardaki stoğunu tek ekranda görme

---

### 2.9 SATIŞ VE POS (Sales & Point of Sale)

#### 2.9.1 Kasa İşlem Akışı

```
┌──────────────────────────────────────────────────────────────┐
│                    POS SATIŞ AKIŞI                           │
│                                                              │
│  1. KASA AÇILIŞ                                             │
│     ├── Kasiyer giriş yapar (PIN veya şifre)               │
│     ├── Kasa seçer (fiziksel kasa numarası)                │
│     ├── Açılış tutarı girer (kasadaki nakit)               │
│     └── Oturum başlar → Satışa hazır                       │
│                                                              │
│  2. ÜRÜN EKLEME                                             │
│     ├── Barkod okutma (en yaygın)                          │
│     │   ├── Standart: Direkt sepete ekle                   │
│     │   ├── Tartılı: Barkoddan gramaj parse et             │
│     │   ├── Varyantlı (parent barkod): Varyant seçtir     │
│     │   └── Varyantlı (varyant barkodu): Direkt ekle      │
│     ├── Ürün arama (isim/kod ile)                          │
│     ├── Hızlı ürün butonları (sık satılan)                │
│     └── Manuel barkod girişi                                │
│                                                              │
│  3. SEPET İŞLEMLERİ                                        │
│     ├── Miktar değiştirme (+/-)                            │
│     ├── Ürün silme                                          │
│     ├── İndirim uygulama (kasiyer yetkisi dahilinde)       │
│     ├── Fiyat sorgulama                                    │
│     ├── Sepeti bekletme (park) - max 5 sepet               │
│     └── Sepeti iptal etme                                   │
│                                                              │
│  4. ÖDEME                                                    │
│     ├── Nakit                                               │
│     │   ├── Tutar girilir → Para üstü hesaplanır           │
│     │   └── Kasa çekmecesi açılır                          │
│     ├── Kredi Kartı → Banka POS entegrasyonu               │
│     ├── Banka/Bankkart → Banka POS                         │
│     ├── Yemek Kartı → Yemek kartı POS                     │
│     ├── Market Kartı → Bakiye kontrolü, PIN doğrulama      │
│     ├── Sadakat Puanı → Puan bakiye kontrolü               │
│     └── Karışık Ödeme (split payment)                      │
│         └── Örn: 200 TL nakit + 150 TL kredi kartı        │
│                                                              │
│  5. SATIŞ TAMAMLAMA                                        │
│     ├── ÖKC'ye fiş gönderimi (ZORUNLU)                    │
│     ├── ÖKC hatası → Satış tamamlanamaz, tekrar dene      │
│     ├── Fiş yazdırma (termal yazıcı)                      │
│     ├── Stok düşümü (InventoryMovement: SaleComplete)     │
│     ├── Kasa işlemi (CashTransaction)                      │
│     ├── Cari hesap kaydı (müşterili satışlarda)           │
│     └── Promosyon kullanım kaydı                           │
│                                                              │
│  6. KASA KAPANIŞ                                            │
│     ├── Kasa sayımı yapılır (nakit)                        │
│     ├── Beklenen tutar vs sayılan tutar karşılaştırması    │
│     ├── Fark varsa açıklama girilir                        │
│     ├── Z raporu çekilir (ÖKC'den)                        │
│     ├── Gün sonu raporu oluşur                             │
│     └── Oturum kapatılır                                   │
└──────────────────────────────────────────────────────────────┘
```

#### 2.9.2 Gerçek Hayat Senaryoları

**Senaryo: Tartılı Ürün Satışı**
- Müşteri peynir tezgahından 350g beyaz peynir aldı
- Tezgahta barkodlu etiket basıldı: `2100150003500` (Prefix 21, Ürün 0015, Ağırlık 00350, Check)
- Kasada barkod okutuldu → Sistem: Ürün=Beyaz Peynir, 0.350 kg
- Birim fiyat: 280 TL/kg → Tutar: 98.00 TL
- Sepete otomatik eklenir

**Senaryo: Paket (Bundle) Ürün Satışı**
- "Kahvaltı Seti" paketi: Peynir + Zeytin + Yumurta + Bal
- Tek barkod okutulur, tek kalem olarak sepete eklenir
- Stok düşümü bileşen bazlı yapılır
- Bileşenlerden herhangi birinin stoğu yoksa satış engellenir
- Paket fiyatı bileşen toplamından farklı olabilir (indirimli)

**Senaryo: Satış İadesi**
- Müşteri ürünü iade etmek istiyor
- Orijinal fiş barkodu okutulur → Orijinal satış bulunur
- İade edilecek ürünler ve miktarlar seçilir
- İade gerekçesi zorunlu (Hatalı ürün, Müşteri vazgeçti, SKT yakın, vb.)
- ÖKC'den iade fişi kesilir
- Nakit iade → Kasadan ödenir
- Kart ile ödenmişse → Aynı karta iade
- Market kartı → Karta bakiye yüklenir (max: orijinal ödenen tutar)
- Stok geri eklenir (SaleReturn hareketi)
- İade edilen ürünün durumuna göre:
  - Raffa geri konabilir → Stoka eklenir
  - Hasarlı/açılmış → Fire'a gider

**Senaryo: Elektrik Kesintisi / Sistem Çökmesi**
- Satış ortasında sistem çöktü
- Sepet sessionStorage'da korunur (kısa süreli)
- Sistem geldiğinde kaldığı yerden devam
- ÖKC bağımsız çalışır, fiş numarası takibi ÖKC'de
- Uzun süreli kesintide: ÖKC ile satış devam (offline mod)
- Sistem geldiğinde offline satışlar senkronize edilir

**Senaryo: Fiyat Uyuşmazlığı**
- Müşteri: "Rafta 15 TL yazıyordu" → Kasada 18 TL çıkıyor
- Kasiyer yönetici çağırır
- Yönetici onayıyla satış fiyatı override edilebilir
- Override kaydı tutulur (kim, neden, orijinal fiyat, uygulanan fiyat)
- Maksimum override sınırı: %15 (SystemSetting ile ayarlanabilir)

**Senaryo: Promosyon Çakışması**
- Ürün hem "%20 indirim" hem "2 al 1 öde" kampanyasında
- Öncelik (priority) değerine göre tek promosyon uygulanır
- Aynı ürüne birden fazla promosyon uygulanmaz
- Minimum fiyat koruması: İndirimden sonra bile MinPrice altına düşmez

**Senaryo: Müşteri Market Kartı İşlemleri**
- Kart okutulur → Bakiye görünür
- Kart kategorisine göre otomatik indirim (%5 VIP, %10 Personel)
- Ödeme kart bakiyesinden düşülür
- Bakiye yetersizse kalan tutar başka yöntemle ödenir
- Sadakat puanı da kazanılabilir (kart ile satış)

#### 2.9.3 Esneklik Gereksinimleri

- [ ] **Hızlı Ürün Butonları:** Şube bazlı özelleştirilebilir hızlı erişim butonları
- [ ] **Kasiyer İndirim Limiti:** Rol bazlı maksimum indirim oranı
- [ ] **Çoklu Dil:** POS arayüzü Türkçe (gelecekte farklı diller)
- [ ] **Fiş Formatı:** Şube bazlı özelleştirilebilir fiş şablonu
- [ ] **Müşteri Ekranı:** Sepet ve toplam tutarın müşteriye gösterilmesi (ikinci ekran)
- [ ] **Ürün Yaş Doğrulama:** Alkol/sigara satışında yaş kontrolü uyarısı
- [ ] **Hızlı Kasa Modu:** N ürün üstü engeli (express checkout)

---

### 2.10 FİYATLANDIRMA VE PROMOSYON (Pricing)

#### 2.10.1 Fiyat Çözümleme Zinciri

```
POS'ta ürün fiyatı nasıl belirlenir?

1. Aktif Promosyon var mı? → EVET → Promosyon fiyatı uygula
                            ↓
2. Şube Özel Fiyatı var mı? → EVET → Şube fiyatı uygula
                              ↓
3. Varsayılan Fiyat Listesi → Fiyat uygula
                              ↓
4. Hiçbiri yoksa → HATA (ürün satılamaz)

Her durumda: Nihai Fiyat >= MinPrice (minimum fiyat koruması)
```

#### 2.10.2 Promosyon Türleri

| Tür | Açıklama | Örnek |
|-----|----------|-------|
| **Yüzde İndirim** | Ürün fiyatından %X indirim | Tüm süt ürünleri %15 indirim |
| **Tutar İndirim** | Ürün fiyatından X TL indirim | Deterjan 10 TL indirim |
| **X Al Y Öde** | N adet al, M adet öde | 3 al 2 öde |
| **X Al Y İndirimli** | N adet al, M'inci %X indirimli | 2 al, 2.'si %50 |
| **Paket Özel Fiyat** | Belirli ürün grubu sabit fiyat | 3 çeşit meyve suyu 50 TL |
| **İkinci Ürün İndirimli** | İkinci üründe %X indirim | 2. ürün %25 indirimli |

#### 2.10.3 Gerçek Hayat Senaryoları

**Senaryo: Bayram Kampanyası**
- Ramazan Bayramı öncesi 50 üründe %20 indirim
- Kampanya: 2026-03-28 → 2026-04-05
- Tüm şubelerde geçerli
- Günlük satış raporu ile kampanya performansı izlenir
- Kampanya bitince fiyatlar otomatik eski haline döner

**Senaryo: SKT Yaklaşan Ürün İndirimi**
- Yoğurdun SKT'si 5 gün kaldı
- Otomatik %50 indirim uygulanır (ExpiryAction: AutoDiscount)
- POS'ta özel etiket: "SON KULLANMA TARİHİ YAKIN - %50 İNDİRİMLİ"
- İndirim süresi: SKT'ye kadar
- SKT geçince otomatik fire

**Senaryo: Sadakat Kartı İndirimi**
- VIP kart sahiplerine tüm ürünlerde %5 indirim
- Personel kartı sahiplerine %10 indirim
- Bu indirim promosyon indirimi ile birleşir mi?
  - Konfigürasyon: Evet (kümülatif) veya Hayır (sadece biri)
  - Varsayılan: Sadece en avantajlı indirim uygulanır

**Senaryo: Rekabetçi Fiyatlandırma**
- Rakip market bir üründe fiyat kırdı
- Acil fiyat güncelleme gerekli
- Fiyatlandırma uzmanı "Acil Fiyat Değişikliği" yapar
- Tüm şubelere anında yansır
- Fiyat değişiklik geçmişi tutulur (kim, ne zaman, neden)

#### 2.10.4 Esneklik Gereksinimleri

- [ ] **Zamanlı Promosyon:** Günün belirli saatlerinde geçerli indirimler (happy hour)
- [ ] **Hedefli Promosyon:** Belirli müşteri grubuna özel kampanyalar
- [ ] **Kupon Sistemi:** Tek kullanımlık indirim kuponları (basılı veya dijital)
- [ ] **Sadakat Puanı Kazanım Çarpanı:** Kampanyalarda 2x/3x puan kazanım
- [ ] **Fiyat Etiketi Otomasyonu:** Fiyat değiştiğinde etkilenen şubelere baskı listesi

---

### 2.11 SAYIM (Counting/Stock Take)

#### 2.11.1 Sayım Türleri

| Tür | Kapsam | Sıklık | Kullanım |
|-----|--------|--------|----------|
| **Tam Sayım** | Tüm ürünler, tüm lokasyon | Yılda 1-2 | Yıl sonu envanter |
| **Kısmi Sayım** | Belirli kategori/reyon | Aylık/Haftalık | Kategori bazlı kontrol |
| **Döngüsel Sayım** | Her gün farklı ürün grubu | Günlük | Sürekli doğruluk |

#### 2.11.2 Sayım Akışı

```
1. Sayım Oluşturma (Yönetici)
   ├── Sayım türü seçilir
   ├── Lokasyon/kategori belirlenir
   ├── Sayım ekibi atanır
   └── Durum: Taslak

2. Sayım Başlatma
   ├── Sistemdeki stok miktarları anlık olarak "dondurulur" (snapshot)
   ├── Sayım sırasında satış devam edebilir (ayarlanabilir)
   └── Durum: Devam Ediyor

3. Sayım Girişi (Mobil Uygulama)
   ├── Ürün barkodu okutulur
   ├── Fiziksel miktar girilir
   ├── Sürekli tarama modu (her okutma +1)
   ├── Lot/SKT kontrolü (gerekli ürünlerde)
   └── Sayılmamış ürünler listelenir

4. Sayım Tamamlama
   ├── Tüm ürünler sayıldı
   ├── Farklar hesaplanır (Sistem vs Fiziksel)
   └── Durum: Tamamlandı (Onay Bekliyor)

5. Onay ve Düzeltme
   ├── Fark raporu incelenir
   ├── Büyük farklar araştırılır
   ├── Onaylanır → Stok düzeltme hareketleri oluşur
   │   ├── Fazla: CountAdjustmentPlus
   │   └── Eksik: CountAdjustmentMinus
   └── Sayım kapanır
```

#### 2.11.3 Gerçek Hayat Senaryoları

**Senaryo: Sayım Sırasında Satış**
- Tam sayım yapılıyor ama market kapanmıyor
- Sayım snapshot'ı alınır (T anındaki stok)
- T anından sonra yapılan satışlar ayrı takip edilir
- Fark hesabında: Fiziksel Sayım + (T'den sonra satışlar) vs Snapshot
- Veya: Sayım sırasında satışı kapat seçeneği (gece sayımı)

**Senaryo: İkinci Sayım (Çift Kontrol)**
- İlk sayımda büyük farklar çıktı (>%5)
- Farklı ekiple ikinci sayım yapılır
- İki sayım karşılaştırılır
- Tutarlıysa onaylanır, tutarsızsa araştırma

**Senaryo: Tartılı Ürün Sayımı**
- Peynir, zeytin gibi ürünler kg ile sayılır
- Tartı kullanılır, kg cinsinden girilir
- Birim dönüşümü otomatik

#### 2.11.4 Esneklik Gereksinimleri

- [ ] **Körlemesine Sayım (Blind Count):** Sistem miktarını göstermeden sayım (daha doğru sonuç)
- [ ] **Sayım Planlama Takvimi:** Hangi şubede hangi gün hangi kategoride sayım yapılacağı
- [ ] **Sapma Analizi:** Sayım sonuçlarına göre şüpheli durumların tespiti (hırsızlık, kayıp)
- [ ] **Otomatik Sayım Atama:** Döngüsel sayımda günlük otomatik görev oluşturma

---

### 2.12 FİRE VE ZAYI YÖNETİMİ (Waste)

#### 2.12.1 Fire Nedenleri

| Neden | Açıklama | Örnek |
|-------|----------|-------|
| **SKT Geçmiş** | Son kullanma tarihi dolmuş | Yoğurt, süt, peynir |
| **Hasar** | Fiziksel hasar, kırılma | Kırık şişe, ezik konserve |
| **Bozulma** | Ürün bozulmuş, kokmuş | Meyve-sebze çürümesi |
| **Hırsızlık** | Tespit edilen hırsızlık | Sayım farkından tespit |
| **Kalite Sorunu** | Üretim hatası, tat/koku bozukluğu | Tedarikçi kalite problemi |
| **Diğer** | Yukarıdakilere uymayan | Etiket hatası, yanlış depolama |

#### 2.12.2 Gerçek Hayat Senaryoları

**Senaryo: SKT Otomatik Fire**
- Gece job'ı SKT geçmiş ürünleri tespit eder
- ExpiryAction=AutoWaste olan ürünler için otomatik fire kaydı oluşur
- Şube müdürüne bildirim gönderilir
- Belirli tutarın üstünde onay gerekir (örn: 500 TL)
- Onaylanan fire → WastePosting hareketi → Stoktan düşüm

**Senaryo: Meyve-Sebze Firesi**
- Meyve-sebze reyonunda günlük kayıp yüksek
- Reyon görevlisi bozuk ürünleri toplar
- Mobil uygulamadan barkod okutarak fire kaydı oluşturur
- Fotoğraf çeker (kanıt)
- Şube müdürü onaylar
- Fire oranı raporlanır (kategori bazlı)

**Senaryo: Tedarikçiye Yansıtılabilir Fire**
- Ürün tedarikçi hatasıyla bozuk geldi (ambalaj hasarlı vb.)
- Fire kaydı "Kalite Sorunu" olarak oluşturulur
- Tedarikçi bilgisi fire kaydına eklenir
- Tedarikçi cari hesabına alacak yazılır
- Tedarikçi performans puanına etki eder

#### 2.12.3 Esneklik Gereksinimleri

- [ ] **Fire Bütçesi:** Şube/kategori bazlı kabul edilebilir fire oranı hedefi
- [ ] **Fire Trend Analizi:** Artış trendinde erken uyarı
- [ ] **Fotoğraflı Kanıt:** Zorunlu/opsiyonel fotoğraf yükleme
- [ ] **Fire Onay Seviyeleri:** Tutar bazlı onay hiyerarşisi
- [ ] **Tedarikçi İadesi:** Fire yerine tedarikçiye iade sürecini başlatma

---

### 2.13 FİNANS VE CARİ HESAP (Finance)

#### 2.13.1 Cari Hesap Yapısı

```
CARİ HESAPLAR
├── Tedarikçi Cari Hesapları
│   ├── Borç: Mal alımı (fatura kesildiğinde)
│   ├── Alacak: Ödeme yapıldığında
│   ├── Alacak: İade/fire tedarikçiye yansıtıldığında
│   └── Bakiye: Borç - Alacak
│
├── Müşteri Cari Hesapları
│   ├── Borç: Veresiye satış
│   ├── Alacak: Tahsilat
│   └── Bakiye: Borç - Alacak
│
└── Kasa Hareketleri
    ├── Giriş: Nakit satış, tahsilat
    ├── Çıkış: Nakit iade, masraf, kasa teslim
    └── Bakiye: Giriş - Çıkış
```

#### 2.13.2 Gerçek Hayat Senaryoları

**Senaryo: Tedarikçi Ödeme Planlaması**
- A tedarikçisi: 150.000 TL borç, 30 gün vade
- B tedarikçisi: 80.000 TL borç, 15 gün vade (bugün son gün)
- C tedarikçisi: 200.000 TL borç, 60 gün vade (30 gün kaldı)
- Sistem öncelik sırasına göre ödeme planı önerir
- Vadesi yaklaşan borçlar için otomatik uyarı

**Senaryo: Kasa Fazlası/Eksiği**
- Kasa kapanışında beklenen: 5.250 TL, sayılan: 5.230 TL
- Fark: -20 TL (kasa eksiği)
- Kasiyer açıklama girer
- Tekrarlayan kasa farkları raporu (kasiyer bazlı)
- Belirli eşik üstü fark → yönetici uyarısı

**Senaryo: BA/BS Beyannamesi**
- Aylık 5.000 TL üstü alım/satımlar beyan edilmeli
- Tedarikçi bazlı aylık toplam hesaplanır
- BA formu: Alımlar (tedarikçi bazlı)
- BS formu: Satımlar (müşteri bazlı)
- Otomatik rapor oluşturma

#### 2.13.3 Esneklik Gereksinimleri

- [ ] **Çoklu Ödeme Yöntemi:** Nakit, havale/EFT, çek, senet
- [ ] **Otomatik Vade Takibi:** Vadesi yaklaşan/geciken borçlar için uyarı
- [ ] **Mutabakat:** Tedarikçi ile cari hesap mutabakatı (ekstre karşılaştırma)
- [ ] **Gelir-Gider Takibi:** Şube bazlı gelir-gider özeti (kârlılık)
- [ ] **Banka Entegrasyonu:** (gelecek faz) Otomatik hesap hareketi çekme

---

### 2.14 RAPORLAMA VE ANALİZ (Reporting)

#### 2.14.1 Kritik Raporlar

**Satış Raporları:**
| Rapor | Açıklama | Kullanıcı |
|-------|----------|-----------|
| Günlük Satış Özeti | Şube bazlı günlük ciro, işlem sayısı, ortalama sepet | Şube Müdürü, Yönetim |
| Ürün Satış Analizi | Ürün bazlı satış miktarı, ciro, kâr marjı | Kategori Yöneticisi |
| Saatlik Satış Dağılımı | Yoğun saatlerin tespiti | Şube Müdürü (vardiya planı) |
| Kasiyer Performansı | İşlem/saat, ortalama sepet, iptal oranı | Şube Müdürü |
| Ödeme Yöntemi Dağılımı | Nakit/Kart/Diğer oranları | Finans |
| Kârlılık Analizi | Ürün/kategori/şube bazlı brüt kâr | Yönetim |
| Promosyon Performansı | Kampanya bazlı satış artışı, maliyet | Fiyatlandırma |

**Stok Raporları:**
| Rapor | Açıklama | Kullanıcı |
|-------|----------|-----------|
| Anlık Stok Durumu | Ürün x Lokasyon stok matrisi | Tüm |
| Stok Değerleme | Maliyet yöntemiyle toplam stok değeri | Muhasebe |
| Stok Yaşlandırma | Ne kadar süredir depoda duruyor | Satın Alma |
| Düşük Stok Uyarıları | Minimumun altındaki ürünler | Satın Alma, Şube |
| Stok Hareket Raporu | Belirli dönemde ürün giriş-çıkışları | Denetim |
| SKT Yaklaşan Ürünler | Son kullanma tarihi yaklaşanlar | Şube, Depo |
| Transit Stok | Yoldaki ürünler | Depo, Şube |
| Yavaş Hareket Eden Ürünler | 90 gün satışı olmayan | Kategori Yöneticisi |
| ABC Analizi | Ürün ciroya göre sınıflandırma | Yönetim |

**Tedarik Raporları:**
| Rapor | Açıklama | Kullanıcı |
|-------|----------|-----------|
| Sipariş Özeti | Dönemsel PO durumu | Satın Alma |
| Tedarikçi Performansı | Teslimat süresi, doğruluk oranı | Satın Alma |
| Harcama Analizi | Tedarikçi/kategori bazlı harcama | Finans |
| Teklif Karşılaştırma Geçmişi | Geçmiş RFQ sonuçları | Satın Alma |

**Transfer Raporları:**
| Rapor | Açıklama | Kullanıcı |
|-------|----------|-----------|
| Transfer Özeti | Dönemsel transfer sayı/tutar | Depo |
| Tutarsızlık Raporu | Şube bazlı tutarsızlık oranı | Denetim |
| Şube Talep Analizi | En çok talep edilen ürünler, şube bazlı | Satın Alma |

**Dashboard KPI'ları:**
| KPI | Hesaplama | Hedef |
|-----|----------|-------|
| Günlük Ciro | Toplam satış tutarı | Şube hedefi |
| Sepet Ortalaması | Ciro / İşlem sayısı | Artış trendi |
| Brüt Kâr Marjı | (Ciro - Maliyet) / Ciro | > %20 |
| Stok Devir Hızı | Satılan Malın Maliyeti / Ort. Stok | > 12 (yıllık) |
| Fire Oranı | Fire tutarı / Toplam stok değeri | < %2 |
| Tedarikçi Zamanında Teslimat | Zamanında teslim / Toplam teslimat | > %95 |
| Kasa Farkı | Toplam kasa farkı | ~0 TL |

#### 2.14.2 Esneklik Gereksinimleri

- [ ] **Özel Rapor Oluşturucu:** Drag-drop rapor tasarlama (gelecek faz)
- [ ] **Otomatik Rapor Gönderimi:** Sabah 08:00'de günlük özet e-posta
- [ ] **Karşılaştırmalı Analiz:** Dönem karşılaştırma (bu ay vs geçen ay vs geçen yıl)
- [ ] **Excel Dışa Aktarım:** Tüm raporlarda Excel/CSV export
- [ ] **Mobil Dashboard:** Yönetici telefonundan KPI takibi

---

## 3. SİSTEM GENELİ GERÇEK HAYAT SENARYOLARI

### 3.1 Bir Günün Yaşam Döngüsü

```
06:00 - GECE JOB'LARI TAMAMLANDI
├── SKT kontrolü yapıldı → 15 ürün uyarı, 3 ürün otomatik fire
├── Stok alarm kontrolü → 45 ürün minimum altında
├── Reorder önerisi oluşturuldu → 30 ürün için satın alma önerisi
├── Promosyon kontrolü → 2 promosyon bugün başladı, 1 sona erdi
├── Kart kontrolü → 5 kart süresi doldu
└── Günlük snapshot alındı

07:00 - KASALAR AÇILIYOR
├── Kasiyerler PIN ile giriş yapıyor
├── Açılış tutarı giriliyor
├── İlk satışlar başlıyor
└── Tartılı ürün tezgahları hazır

08:00 - SATIN ALMA BİRİMİ BAŞLIYOR
├── Gece oluşan sipariş önerileri inceleniyor
├── 3 tedarikçiye teklif gönderiliyor
├── Dünkü tekliflerin yanıtları değerlendiriliyor
├── 2 PO onaylanıp tedarikçilere gönderiliyor
└── Vadesi gelen ödemeler kontrol ediliyor

09:00 - ANA DEPO FAALİYET
├── Tedarikçi teslimatları başlıyor
├── Mobil ile mal kabul yapılıyor (barkod okutma)
├── Lot/SKT bilgileri giriliyor
├── Şube siparişleri toplama listesine alınıyor
└── Toplama (picking) başlıyor

10:00 - ŞUBELERE SEVKİYAT
├── Toplama tamamlandı, kontrol yapılıyor
├── İrsaliyeler kesiliyor ve yazdırılıyor
├── Araçlara yükleme yapılıyor
├── Sevkiyat başlıyor → Transit stok oluşuyor
└── Şubelere bildirim gidiyor

12:00 - ŞUBELERDE MAL KABUL
├── Araçlar şubelere ulaşıyor
├── Şube görevlisi mobil ile mal kabul yapıyor
├── Ürünler barkod okutularak teslim alınıyor
├── Fark varsa tutarsızlık kaydı açılıyor
├── Transit stok kapanıyor, şube stoku artıyor
└── Ürünler raflara yerleştiriliyor

14:00 - ÖĞLEN YOGUNLUĞU
├── POS'larda yoğun satış
├── Stok hareketleri sürekli işliyor
├── Promosyonlar uygulanıyor
└── Market kartı işlemleri

16:00 - ŞUBE YÖNETİCİ İŞLEMLERİ
├── Şube müdürü günlük raporu kontrol ediyor
├── SKT yaklaşan ürünler için aksiyon alıyor
├── Yarınki sipariş hazırlanıyor (mobil/web)
├── Sayım (kısmi) yapılıyor
└── Fire kaydı giriliyor (bozuk meyve-sebze)

18:00 - ŞUBELER ARASI TRANSFER
├── Şube A'da fazla ürün var, Şube B'de yok
├── Şube B transfer talebi oluşturdu
├── Şube A onayladı
├── Ürünler aktarıldı
└── İrsaliye kesildi

21:00 - KASA KAPANIŞLARI
├── Kasiyerler kasa sayımı yapıyor
├── Z raporu çekiliyor
├── Kasa farkları giriliyor
├── Gün sonu oturumları kapatılıyor
└── Günlük satış raporu oluşuyor

22:00 - GÜN SONU İŞLEMLERİ
├── Tüm şubelerin günlük raporları hazır
├── Yönetim dashboard'u güncellendi
├── Stok snapshot'ları hazırlanıyor
└── Yarınki job'lar planlanıyor
```

### 3.2 Yıl Sonu Envanter Senaryosu

```
1. Hazırlık (1 hafta önce)
   ├── Sayım takvimi oluştur (hangi şube hangi gün)
   ├── Sayım ekipleri belirle
   ├── Mobil cihazları kontrol et
   └── Sayım talimatnamesi dağıt

2. Sayım Günü
   ├── Seçenek A: Market kapalıyken sayım (gece/pazar)
   ├── Seçenek B: Market açıkken sayım (snapshot + satış takibi)
   ├── Körlemesine sayım modu aktif
   ├── Çift ekip kontrolü (critical kategorilerde)
   └── Sayım verileri sisteme aktarılır

3. Değerlendirme
   ├── Fark raporu çıkarılır
   ├── Büyük farklar araştırılır (hırsızlık, kayıt hatası, vb.)
   ├── İkinci sayım gerekiyorsa yapılır
   └── Sonuçlar muhasebe ile paylaşılır

4. Düzeltme
   ├── Onaylanan farklar stok düzeltme olarak işlenir
   ├── Fire kaydı gereken ürünler fire edilir
   ├── Envanter raporu (bilanço) oluşur
   └── Denetim izi tamamlanır
```

### 3.3 Yeni Ürün Lansmanı Senaryosu

```
1. Ürün Tanımlama
   ├── Katalog'da yeni ürün oluştur
   ├── Barkod, birim, vergi profili, stok politikası tanımla
   ├── Kategori ve marka ata
   ├── Tedarikçi ilişkisi kur
   └── Görseller yükle

2. Fiyatlandırma
   ├── Maliyet fiyatını gir
   ├── Satış fiyatını belirle (tüm şubeler veya şube bazlı)
   ├── Lansman promosyonu oluştur (opsiyonel)
   └── Raf etiketi baskı listesi oluştur

3. Stok Girişi
   ├── İlk sipariş (PO) oluştur
   ├── Mal kabul yap
   ├── Şubelere dağıtım planla
   └── Transfer emirleri oluştur

4. Satışa Hazır
   ├── Tüm şubelerde stok var
   ├── Fiyat listeleri aktif
   ├── POS'ta barkod okunuyor
   └── Lansman başlasın!
```

---

## 4. MEVCUT SİSTEMDEKİ EKSİKLİKLER VE İYİLEŞTİRME ÖNERİLERİ

### 4.1 Eksiklikler ve Düzeltme Durumu

| # | Eksiklik | Önem | Durum | Açıklama |
|---|----------|------|-------|----------|
| 1 | **Şube Sayısı Tutarsızlığı** | Yüksek | TAMAMLANDI | Tüm dokümanlarda 12→14 olarak güncellendi. Kapasite hesapları düzeltildi (POS 120→140, toplam 200→230). |
| 2 | **Token Süresi Tutarsızlığı** | Yüksek | TAMAMLANDI | 171_API_CONTRACT 60dk→15dk olarak düzeltildi, 010_IDENTITY_MODULE ile uyumlu. |
| 3 | **POS Kart Yükleme Çelişkisi** | Orta | TAMAMLANDI | 025_CUSTOMER_MODULE güncellendi: hem admin hem POS'tan yükleme yapılabilir (SystemSetting ile kontrol). |
| 4 | **Vekalet Sistemi** | Orta | TAMAMLANDI | 010_IDENTITY_MODULE'e UserDelegation + UserDelegationRole entity'leri, API'ler, iş kuralları eklendi. Bölge Müdürü ve Müdür Yardımcısı rolleri tanımlandı. |
| 5 | **Sipariş Şablonları** | Orta | TAMAMLANDI | 080_TRANSFER_MODULE'e RequisitionTemplate + RequisitionTemplateLine entity'leri, API'ler, admin panel ekranları eklendi. |
| 6 | **Teslimat Takvimi** | Orta | TAMAMLANDI | 080_TRANSFER_MODULE'e DeliverySchedule + DeliveryScheduleException entity'leri, CutoffTime mantığı, istisna yönetimi eklendi. |
| 7 | **Fiyat Etiketi Basım Yönetimi** | Orta | TAMAMLANDI | 100_PRICING_MODULE'e PriceLabelBatch + PriceLabelItem entity'leri eklendi. Fiyat değişikliğinde otomatik batch oluşturma, promosyon başlangıç/bitiş etiket otomasyonu. |
| 8 | **Tedarikçi Değerlendirme Skoru** | Orta | TAMAMLANDI | 030_SUPPLIER_MODULE'e SupplierPerformanceScore + SupplierPerformanceLog entity'leri, aylık otomatik hesaplama, sözleşme hatırlatma sistemi, alternatif tedarikçi önerisi eklendi. |
| 9 | **Kupon/Voucher Sistemi** | Düşük | TAMAMLANDI | 100_PRICING_MODULE'e Coupon + CouponUsage entity'leri, 3 kupon türü (yüzde/tutar/bedava ürün), 3 kullanım türü (tek/çoklu/müşteri bazlı), POS kupon doğrulama akışı eklendi. |
| 10 | **Zamanlı Promosyon (Happy Hour)** | Düşük | TAMAMLANDI | Promotion entity'sine TimeRestrictionEnabled, StartTime, EndTime, ApplicableDaysOfWeek alanları eklendi. |
| 11 | **Hedefli Promosyon** | Düşük | TAMAMLANDI | Promotion entity'sine TargetAudience, TargetCardCategoryId alanları eklendi. Kart kategorisi/müşteri segmenti bazlı kampanya desteği. |
| 12 | **Acil Sipariş Desteği** | Orta | TAMAMLANDI | 080_TRANSFER_MODULE'e Urgent öncelik, gerekçe zorunluluğu, anlık bildirim, CutoffTime bypass mantığı eklendi. |
| 13 | **Toplu Sipariş Onayı** | Düşük | TAMAMLANDI | bulk-approve endpoint'i ve iş kuralları 080_TRANSFER_MODULE'e eklendi. |
| 14 | **Şubeler Arası Transfer Önerisi** | Düşük | TAMAMLANDI | TransferSuggestion entity'si, haftalık stok analizi job'ı, öneri onay/ret mekanizması eklendi. |
| 15 | **Çapraz Sevkiyat (Cross-Docking)** | Düşük | BEKLEMEDE | Gelecek faz olarak planlandı. |
| 16 | **Mobil Yönetici Dashboard** | Orta | BEKLEMEDE | Gelecek faz olarak planlandı (responsive admin panel öncelikli). |
| 17 | **Otomatik Rapor Gönderimi** | Düşük | BEKLEMEDE | Gelecek faz olarak planlandı. |

### 4.2 Mevcut Sistemdeki Güçlü Yanlar

| # | Özellik | Değerlendirme |
|---|---------|---------------|
| 1 | **Inventory Golden Rule** | Stok bütünlüğü için mükemmel tasarım |
| 2 | **Tam Satın Alma Döngüsü** | PR → RFQ → Değerlendirme → PO → GR tam zincir |
| 3 | **Transfer Tutarsızlık Yönetimi** | Gerçek hayata uygun, 5 çözüm aksiyonu |
| 4 | **İrsaliye Zorunluluğu** | Yasal uyumluluk sağlanmış |
| 5 | **SKT Yönetimi** | 4 seviyeli aksiyon (Warn/Block/AutoDiscount/AutoWaste) |
| 6 | **Çoklu Maliyet Yöntemi** | WeightedAverage/FIFO/LastCost ürün bazlı seçilebilir |
| 7 | **ÖKC Entegrasyonu** | Yasal zorunluluk karşılanmış |
| 8 | **Konsinye Stok Takibi** | Ayrı stok izleme mekanizması mevcut |
| 9 | **Offline PWA Desteği** | Mobil uygulamada internet kesintisi toleransı |
| 10 | **Audit Trail** | Tüm değişiklikler kayıt altında |

### 4.3 Mimari İyileştirme Önerileri

| # | Öneri | Gerekçe |
|---|-------|---------|
| 1 | **Event-Driven Mimari Güçlendirme** | Modüller arası bağımlılığı azaltmak için domain event'leri daha aktif kullanılmalı |
| 2 | **CQRS Ayrımı** | Raporlama sorguları yazma tarafından ayrılmalı (read replica) |
| 3 | **API Gateway** | 3 frontend uygulaması için tek giriş noktası, rate limiting, caching |
| 4 | **Message Queue** | Uzun süren işlemler (rapor, toplu import) için RabbitMQ/Redis Streams |
| 5 | **Materialized View** | Sık kullanılan rapor sorguları için PostgreSQL materialized view |
| 6 | **Multi-Tenant Hazırlık** | Gelecekte birden fazla firma/zincir için alt yapı (şu an gerek yok ama mimari izin vermeli) |

---

## 5. VERİ MODELİ BÜTÜNLÜK KONTROLÜ

### 5.1 İlişki Matrisi (Modüller Arası)

```
                Identity  Catalog  Supplier  Warehouse  Store  Inventory  Procurement  Transfer  Sales  Pricing  Counting  Waste  Finance
Identity          ─         ─        ─         ○          ○       ─          ─            ─        ─       ─        ─        ─       ─
Catalog           ─         ─        ●         ─          ─       ●          ●            ●        ●       ●        ●        ●       ─
Supplier          ─         ●        ─         ─          ─       ─          ●            ─        ─       ─        ─        ─       ●
Warehouse         ○         ─        ─         ─          ─       ●          ●            ●        ─       ─        ●        ●       ─
Store             ○         ─        ─         ─          ─       ●          ─            ●        ●       ●        ●        ●       ●
Inventory         ─         ●        ─         ●          ●       ─          ●            ●        ●       ─        ●        ●       ─
Procurement       ─         ●        ●         ●          ─       ●          ─            ─        ─       ─        ─        ─       ●
Transfer          ─         ●        ─         ●          ●       ●          ─            ─        ─       ─        ─        ─       ─
Sales             ─         ●        ─         ─          ●       ●          ─            ─        ─       ●        ─        ─       ●
Pricing           ─         ●        ─         ─          ●       ─          ─            ─        ●       ─        ─        ─       ─
Counting          ─         ●        ─         ●          ●       ●          ─            ─        ─       ─        ─        ─       ─
Waste             ─         ●        ─         ●          ●       ●          ─            ─        ─       ─        ─        ─       ─
Finance           ─         ─        ●         ─          ●       ─          ●            ─        ●       ─        ─        ─       ─

● = Güçlü bağımlılık   ○ = Zayıf bağımlılık (scope/yetki)   ─ = Bağımlılık yok
```

---

## 6. ESNEKLİK MİMARİSİ ÖNERİLERİ

### 6.1 Konfigürasyon Bazlı Esneklik

Sistemin kod değişikliği gerektirmeden ayarlanabilmesi için `SystemSetting` tablosu üzerinden:

| Ayar | Varsayılan | Açıklama |
|------|-----------|----------|
| `Procurement.ReceiptTolerancePercent` | 10 | Mal kabul toleransı (%) |
| `Procurement.MinRFQSupplierCount` | 3 | Minimum teklif alınacak tedarikçi |
| `Procurement.AutoPOFromContract` | true | Sözleşmeli ürünlerde otomatik PO |
| `Sales.LoyaltyPointRate` | 0.01 | 1 TL = 0.01 puan |
| `Sales.MaxManualDiscountPercent` | 15 | Kasiyer/yönetici max indirim |
| `Sales.CardDiscountStackable` | false | Kart indirimi + promosyon birleşir mi |
| `Inventory.NegativeStockDefault` | false | Varsayılan negatif stok izni |
| `Inventory.SlowMovingDays` | 90 | Yavaş hareket eden ürün eşiği |
| `Inventory.DeadStockDays` | 180 | Ölü stok eşiği |
| `Waste.ApprovalThreshold` | 500 | Fire onay eşiği (TL) |
| `Waste.AutoApproveBelow` | true | Eşik altı otomatik onay |
| `Transfer.MaxTransitHours` | 24 | Transit süre uyarı eşiği |
| `Transfer.RequireBothApproval` | true | Şubeler arası transfer çift onay |
| `Counting.BlindCountDefault` | false | Varsayılan körlemesine sayım |
| `Pricing.MinPriceEnforced` | true | Minimum fiyat koruması aktif |
| `System.SessionTimeoutMinutes` | 30 | Oturum zaman aşımı |
| `System.MaxParkedBaskets` | 5 | POS'ta max bekletteki sepet |

### 6.2 Genişletilebilirlik Noktaları

| Alan | Mevcut | Gelecek Genişleme |
|------|--------|-------------------|
| **Ödeme Yöntemleri** | 7 tür | Yeni ödeme tipleri (QR, dijital cüzdan) eklenebilmeli |
| **Entegrasyon** | Webhook + Outbox | E-fatura, muhasebe yazılımı, kargo takip |
| **Bildirim Kanalları** | SignalR + Push | SMS, E-posta, WhatsApp Business |
| **Ürün Tipleri** | 4 tür | Hizmet ürünü, dijital ürün (kontör/hediye kartı) |
| **Rapor Şablonları** | Sabit raporlar | Kullanıcı tanımlı rapor şablonları |
| **Dil Desteği** | Türkçe | Multi-language alt yapısı hazır (i18n) |

---

## 7. GÜVENLİK VE UYUMLULUK

### 7.1 Yasal Zorunluluklar (Türkiye)

| Zorunluluk | Durum | Notlar |
|-----------|-------|-------|
| **ÖKC (Yazar Kasa)** | Tasarımda var | Her kasada ÖKC zorunlu, fiş kesilmeden satış yok |
| **e-Fatura / e-Arşiv** | Tasarımda var | Entegratör üzerinden UBL-TR formatında |
| **KVKK** | Tasarımda var | Kişisel veri işleme, aydınlatma, rıza |
| **BA/BS Beyannamesi** | Tasarımda var | Aylık alım/satım beyannamesi |
| **Z Raporu** | Tasarımda var | Her kasa kapanışında zorunlu |
| **VUK Arşivleme** | Tasarımda var | 10 yıl saklama zorunluluğu |
| **Etiket Yönetmeliği** | Kısmen | Fiyat etiketi zorunluluğu (raf/ürün) |
| **Tartı Yönetmeliği** | Eksik | Tartılı ürünlerde damga kontrolü |

### 7.2 Veri Güvenliği

| Katman | Önlem |
|--------|-------|
| **İletişim** | HTTPS zorunlu, CORS kısıtlı |
| **Kimlik Doğrulama** | JWT + Refresh Token, BCrypt şifreleme |
| **Yetkilendirme** | RBAC, kaynak sahiplik kontrolü (IDOR koruması) |
| **Veri Tabanı** | Parametrik sorgular (SQL injection koruması) |
| **API** | Rate limiting, güvenlik başlıkları, input validasyonu |
| **Log** | Hassas veriler maskelenir (şifre, token, kart no) |
| **Yedekleme** | WAL arşivleme, günlük full backup, haftalık logical |

---

## 8. SONUÇ VE ÖNCELİKLENDİRME

### 8.1 Öncelik Sıralaması

**P0 - Kritik (Sistem çalışmaz):**
1. ÖKC entegrasyonu tam çalışır durumda olmalı
2. Stok hareketleri doğru işlemeli (Golden Rule)
3. Fiyatlandırma zinciri doğru çalışmalı
4. Mal kabul süreci (depo + şube) çalışmalı

**P1 - Yüksek (İş akışı durur):**
5. Satın alma tam döngüsü (PR → PO → GR)
6. Şube sipariş → transfer → teslim döngüsü
7. Kasa açılış/kapanış ve Z raporu
8. Temel raporlar (günlük satış, stok durumu)

**P2 - Orta (Verimlilik düşer):**
9. Promosyon ve kampanya yönetimi
10. SKT takibi ve otomatik aksiyonlar
11. Sayım modülü
12. Fire yönetimi
13. Cari hesap ve finans modülü

**P3 - Düşük (Olsa iyi olur):**
14. Sipariş şablonları
15. Tedarikçi performans puanlaması
16. İleri analiz raporları (ABC, trend)
17. Kupon/voucher sistemi
18. Vekalet mekanizması

### 8.2 Doküman Güncelleme İhtiyaçları

| Doküman | Güncelleme | Durum |
|---------|-----------|-------|
| Tüm dokümanlar (10 dosya) | Şube sayısı 12 → 14 | TAMAMLANDI |
| 171_API_CONTRACT | Token süresi 60dk → 15dk düzeltildi | TAMAMLANDI |
| 025_CUSTOMER_MODULE | POS + Admin kart yükleme netleştirildi | TAMAMLANDI |
| 315_PERFORMANCE_SLA | POS terminal 120→140, toplam 200→230 | TAMAMLANDI |
| 316_SCALING_AND_ENVIRONMENTS | 14 mağaza kapasitesine güncellendi | TAMAMLANDI |
| 010_IDENTITY_MODULE | Vekalet sistemi + yeni roller eklendi | TAMAMLANDI |
| 030_SUPPLIER_MODULE | Performans puanı + sözleşme hatırlatma eklendi | TAMAMLANDI |
| 080_TRANSFER_MODULE | Şablon + takvim + acil sipariş + toplu onay + öneri eklendi | TAMAMLANDI |
| 100_PRICING_MODULE | Kupon + zamanlı promosyon + hedefli promosyon + etiket basım eklendi | TAMAMLANDI |
| 170_BUSINESS_RULES | Yeni özelliklerin iş kuralları eklendi | TAMAMLANDI |
| 171_API_CONTRACT | Yeni özelliklerin API endpoint'leri eklendi | TAMAMLANDI |
| ERP_DATABASE_FULL_SCHEMA | 14 yeni tablo (vekalet, şablon, takvim, kupon, etiket, performans, öneri) eklendi | TAMAMLANDI |

---

> **Bu analiz, ERTANSA Market ERP+POS projesinin mevcut durumunu, gerçek hayat senaryolarını ve esneklik gereksinimlerini kapsamlı şekilde değerlendirmektedir. Tüm tespit edilen eksiklikler ilgili dokümanlara işlenmiş, veritabanı şeması ve API kontratları güncellenmiştir. Sistem tasarımı güçlü temellere sahiptir ve 14 şube + 1 depo kapasitesi ile üretime hazırdır.**
