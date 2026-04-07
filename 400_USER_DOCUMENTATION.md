# Kullanıcı Dokümantasyonu

Perakende ERP + POS Sistemi — 1 Merkez Depo, 14 Mağaza

Bu dokümantasyon üç ana uygulama için kullanım kılavuzlarını içerir:
1. Admin Panel Kullanım Kılavuzu
2. POS Kasiyer Rehberi
3. Mobil Depo Personeli Rehberi

---

# BÖLÜM 1: ADMIN PANEL KULLANIM KILAVUZU

---

## 1.1 Giriş ve İlk Yapılandırma

### Sisteme İlk Giriş

1. Tarayıcınızda Admin Panel URL adresine gidin (örn. `https://admin.market.com`).
2. Sistem yöneticisi tarafından size verilen **e-posta** ve **geçici şifre** ile giriş yapın.
3. İlk girişte sistem sizi **şifre değiştirme** ekranına yönlendirir.
4. Yeni şifrenizi belirleyin (en az 8 karakter, büyük/küçük harf, rakam ve özel karakter içermelidir).
5. Şifre değişikliği sonrası Dashboard ekranına yönlendirilirsiniz.

### İlk Yapılandırma Adımları

Sistemi ilk kez kuruyorsanız aşağıdaki sırayı takip edin:

| Adım | İşlem | Açıklama |
|------|-------|----------|
| 1 | Firma Bilgileri | Sistem Ayarları > Firma Bilgileri'nden şirket adı, vergi no, adres bilgilerini girin |
| 2 | Depo Tanımlama | Depo Yönetimi'nden merkez depoyu ve bölgelerini oluşturun |
| 3 | Mağaza Tanımlama | Mağaza Yönetimi'nden 14 mağazayı ve kasalarını tanımlayın |
| 4 | Kullanıcı ve Roller | Kullanıcı yönetiminden rolleri ve kullanıcıları oluşturun |
| 5 | Kategori Ağacı | Katalog > Kategoriler'den ürün kategori ağacını kurun |
| 6 | Tedarikçiler | Tedarikçi yönetiminden tedarikçileri ekleyin |
| 7 | Ürünler | Katalog > Ürünler'den ürün kartlarını oluşturun |
| 8 | Fiyat Listeleri | Fiyatlandırma'dan varsayılan fiyat listesini oluşturun |

> **İpucu:** İlk yapılandırmayı tamamlamadan diğer modülleri kullanamazsınız. Özellikle depo/mağaza ve ürün tanımları diğer tüm modüller için ön koşuldur.

---

## 1.2 Dashboard Kullanımı

### Genel Bakış

Dashboard, sisteme giriş yaptığınızda karşınıza çıkan ana ekrandır. Günlük operasyonların anlık durumunu özetler.

### KPI Kartları

Dashboard'un üst bölümünde aşağıdaki KPI kartları yer alır:

| KPI Kartı | Gösterdiği Bilgi |
|-----------|------------------|
| Günlük Satış | Bugünkü toplam satış tutarı ve işlem sayısı |
| Haftalık Satış Trendi | Son 7 günün satış grafiği ve bir önceki haftayla karşılaştırma |
| Stok Alarm | Kritik seviyenin altına düşen ürün sayısı |
| Bekleyen Siparişler | Onay bekleyen satın alma ve transfer emirleri |
| Aktif Kasalar | Açık oturumdaki kasa sayısı / toplam kasa |
| Günlük Fire | Bugünkü fire tutarı |

### Grafikler

- **Satış Grafiği:** Günlük / haftalık / aylık bazda satış tutarı ve adet. Tarih aralığı seçilebilir.
- **Kategori Bazlı Satış:** Pasta grafik olarak kategori dağılımı.
- **Mağaza Karşılaştırma:** Çubuk grafik ile mağazaların satış performansı.
- **Stok Değeri:** Depo ve mağaza bazında toplam stok değeri.

### Widget'lar

- **Son İşlemler:** Son 10 satış/iade/transfer işlemi listesi.
- **Düşük Stok Uyarıları:** Minimum stok seviyesinin altındaki ürünler.
- **Bekleyen Onaylar:** Onay bekleyen PO, transfer ve sayım kayıtları.
- **SKT Yaklaşanlar:** Son kullanma tarihi yaklaşan ürünler.

### Dashboard Özelleştirme

1. Sağ üst köşedeki **Düzenle** butonuna tıklayın.
2. Widget'ları sürükle-bırak ile yeniden konumlandırın.
3. Görmek istemediğiniz widget'ları **X** ile kapatın.
4. **Kaydet** ile düzeni kaydedin.

> **İpucu:** Dashboard verileri varsayılan olarak 5 dakikada bir otomatik yenilenir. Anlık güncelleme için sağ üstteki yenile simgesini kullanın.

---

## 1.3 Katalog Yönetimi

### Ürün Ekleme

1. Sol menüden **Katalog > Ürünler** seçin.
2. Sağ üstteki **+ Yeni Ürün** butonuna tıklayın.
3. Ürün formunu doldurun:

**Temel Bilgiler sekmesi:**
| Alan | Zorunlu | Açıklama |
|------|---------|----------|
| Ürün Adı | Evet | Ürünün tam adı |
| SKU | Evet | Benzersiz stok kodu (otomatik üretilebilir) |
| Barkod | Evet | EAN-13 veya dahili barkod |
| Kategori | Evet | Kategori ağacından seçim |
| Marka | Hayır | Marka seçimi |
| Birim | Evet | Adet, Kg, Lt, Paket vb. |
| KDV Oranı | Evet | %0, %1, %10, %20 |
| Açıklama | Hayır | Ürün detayı |

**Stok Bilgileri sekmesi:**
- Minimum stok seviyesi
- Maksimum stok seviyesi
- Yeniden sipariş noktası
- Raf ömrü (gün)
- Lot/SKT takibi aktif/pasif

**Fiyat Bilgileri sekmesi:**
- Alış fiyatı
- Satış fiyatı
- Fiyat listesi ataması

**Görseller sekmesi:**
- Ürün fotoğrafları (sürükle-bırak ile yükleyin)

4. **Kaydet** butonuna tıklayın.

### Ürün Düzenleme

1. Ürün listesinde ilgili ürünü bulun (arama veya filtre kullanın).
2. Ürün satırında **Düzenle** ikonuna tıklayın veya ürün adına tıklayarak detay sayfasına gidin.
3. Gerekli alanları güncelleyin.
4. **Kaydet** butonuna tıklayın.

> **İpucu:** Toplu güncelleme için ürün listesinden birden fazla ürün seçip **Toplu İşlem** menüsünden kategori değiştirme, fiyat güncelleme gibi işlemleri yapabilirsiniz.

### Kategori Yönetimi

1. **Katalog > Kategoriler** menüsüne gidin.
2. Sol tarafta kategori ağacı görüntülenir.
3. **+ Yeni Kategori** ile kök veya alt kategori ekleyin.
4. Sürükle-bırak ile kategori hiyerarşisini düzenleyin.

| Alan | Açıklama |
|------|----------|
| Kategori Adı | Kategori başlığı |
| Üst Kategori | Hiyerarşi için seçim (boş bırakılırsa kök kategori) |
| Sıra | Gösterim sırası |
| Durum | Aktif / Pasif |

### Marka Yönetimi

1. **Katalog > Markalar** menüsüne gidin.
2. **+ Yeni Marka** ile marka ekleyin.
3. Marka adı ve logo yükleyin.

### Varyant Yönetimi

Varyantlar, bir ürünün farklı seçeneklerini (renk, beden, gramaj vb.) temsil eder.

1. Ürün detay sayfasında **Varyantlar** sekmesine gidin.
2. **+ Varyant Grubu Ekle** butonuna tıklayın (örn. "Gramaj").
3. Varyant seçeneklerini girin (örn. 250g, 500g, 1kg).
4. Sistem her kombinasyon için otomatik alt SKU ve barkod oluşturur.
5. Her varyant için ayrı fiyat ve stok tanımlayabilirsiniz.

> **İpucu:** Varyant oluşturduktan sonra ana ürün üzerinden satış yapılamaz; satış varyant bazında yapılır.

### Bundle (Paket) Ürün Yönetimi

Bundle, birden fazla ürünün tek bir paket olarak satılmasıdır.

1. **Katalog > Ürünler > + Yeni Ürün** ile yeni ürün oluşturun.
2. Ürün tipini **Bundle** olarak seçin.
3. **Bundle İçeriği** sekmesinde:
   - **+ Ürün Ekle** ile paket içine ürünleri ekleyin.
   - Her ürün için adet belirleyin.
4. Bundle fiyatını belirleyin (bileşenlerin toplam fiyatından farklı olabilir).
5. **Kaydet** butonuna tıklayın.

> **İpucu:** Bundle satıldığında içerideki bileşen ürünlerin stokları ayrı ayrı düşer. Bundle ürünün kendisi için ayrı stok tutulmaz.

---

## 1.4 Tedarikçi Yönetimi

### Tedarikçi Ekleme

1. Sol menüden **Tedarikçiler** seçin.
2. **+ Yeni Tedarikçi** butonuna tıklayın.
3. Formu doldurun:

| Alan | Zorunlu | Açıklama |
|------|---------|----------|
| Tedarikçi Adı | Evet | Firma unvanı |
| Vergi No | Evet | Vergi numarası |
| Vergi Dairesi | Evet | Vergi dairesi adı |
| Telefon | Evet | İletişim telefonu |
| E-posta | Hayır | İletişim e-postası |
| Adres | Evet | Firma adresi |
| Yetkili Kişi | Hayır | İletişim kişisi |
| Ödeme Vadesi | Hayır | Varsayılan ödeme vadesi (gün) |

4. **Ürün İlişkileri** sekmesinde tedarikçinin sağladığı ürünleri bağlayın.
5. **Kaydet** butonuna tıklayın.

> **İpucu:** Bir ürünün birden fazla tedarikçisi olabilir. Satın alma talebi oluşturulurken tedarikçi karşılaştırması yapılabilir.

---

## 1.5 Depo ve Mağaza Yönetimi

### Depo Yönetimi

1. **Yönetim > Depolar** menüsüne gidin.
2. Merkez depo varsayılan olarak tanımlıdır.

**Depo Bölgeleri:**
1. Depo detay sayfasında **Bölgeler** sekmesine gidin.
2. **+ Yeni Bölge** ile bölge ekleyin (örn. Kuru Gıda, Soğuk Hava, Taze).
3. Her bölgeye **lokasyonlar** tanımlayın (raf/koridor/kat bilgisi).

| Alan | Açıklama |
|------|----------|
| Bölge Adı | Depo bölgesi (örn. A-Kuru Gıda) |
| Lokasyon Kodu | Raf kodu (örn. A-01-03-02 = A Bölgesi, Koridor 1, Raf 3, Kat 2) |
| Kapasite | Lokasyon kapasitesi |
| Sıcaklık Tipi | Normal, Soğuk, Donmuş |

### Mağaza Yönetimi

1. **Yönetim > Mağazalar** menüsüne gidin.
2. **+ Yeni Mağaza** ile mağaza ekleyin.

| Alan | Zorunlu | Açıklama |
|------|---------|----------|
| Mağaza Adı | Evet | Mağaza tam adı |
| Mağaza Kodu | Evet | Benzersiz kod (örn. STR-01) |
| Adres | Evet | Fiziksel adres |
| Telefon | Evet | İletişim numarası |
| Müdür | Hayır | Sorumlu kişi ataması |

**Kasa Tanımlama:**
1. Mağaza detay sayfasında **Kasalar** sekmesine gidin.
2. **+ Yeni Kasa** ile kasa ekleyin.
3. Kasa kodu, kasa adı ve OKC bilgisini girin.

**OKC (Ödeme Kaydedici Cihaz) Tanımlama:**
1. Mağaza detay sayfasında **OKC** sekmesine gidin.
2. **+ Yeni OKC** ile cihaz bilgilerini girin.
3. OKC'yi ilgili kasaya bağlayın.

| Alan | Açıklama |
|------|----------|
| OKC Seri No | Cihaz seri numarası |
| OKC Marka/Model | Cihaz marka ve modeli |
| Bağlı Kasa | Hangi kasaya bağlı olduğu |
| Durum | Aktif / Pasif / Bakımda |

> **İpucu:** Her kasaya bir OKC bağlanmalıdır. OKC bağlanmadan kasa oturumu açılamaz.

---

## 1.6 Stok Yönetimi

### Stok Durumu Görüntüleme

1. **Stok > Stok Durumu** menüsüne gidin.
2. Varsayılan olarak tüm lokasyonların toplam stok miktarları gösterilir.

**Filtreleme Seçenekleri:**
- Lokasyon: Depo veya belirli bir mağaza
- Kategori: Ürün kategorisi
- Marka: Ürün markası
- Stok Durumu: Tümü / Kritik / Sıfır / Negatif
- Arama: SKU, barkod veya ürün adıyla arama

**Görüntülenen Bilgiler:**
| Sütun | Açıklama |
|-------|----------|
| Ürün | Ürün adı ve SKU |
| Barkod | Ürün barkodu |
| Depo Stok | Merkez depodaki miktar |
| Mağaza Stok | Mağazalardaki toplam miktar |
| Transit | Yoldaki (sevk edilmiş, teslim edilmemiş) miktar |
| Toplam | Tüm lokasyonlardaki toplam |
| Min. Seviye | Minimum stok seviyesi |
| Durum | Normal / Kritik / Sıfır |

3. Herhangi bir ürüne tıkladığınızda lokasyon bazında detay görüntülenir.

### Stok Hareket Geçmişi

1. **Stok > Hareket Geçmişi** menüsüne gidin veya ürün detayından **Hareketler** sekmesine gidin.
2. Tüm stok hareketleri kronolojik sırayla listelenir.

**Hareket Tipleri:**
| Tip | Açıklama |
|-----|----------|
| Mal Kabul | Tedarikçiden gelen stok girişi |
| Satış | POS üzerinden satış çıkışı |
| İade | Müşteriden iade girişi |
| Transfer Çıkış | Başka lokasyona gönderim |
| Transfer Giriş | Başka lokasyondan teslim alma |
| Sayım Farkı (+) | Sayımda fazla bulunan |
| Sayım Farkı (-) | Sayımda eksik bulunan |
| Fire | Fire olarak düşülen |

### Lot / SKT Takibi

1. Lot/SKT takibi aktif olan ürünlerde stok detayında **Lot Bilgileri** sekmesi görünür.
2. Her lot için: lot numarası, son kullanma tarihi (SKT), giriş tarihi, mevcut miktar bilgileri izlenir.
3. **SKT Raporu** ile yaklaşan tarihleri izleyin:
   - Sarı uyarı: 30 gün içinde sona erecek
   - Kırmızı uyarı: 7 gün içinde sona erecek
   - Siyah: Süresi dolmuş

> **İpucu:** Satış sırasında FEFO (First Expire, First Out) prensibi uygulanır. Sistem en yakın SKT'li lotu otomatik olarak önerir.

### Transit Stok

Transit stok, sevk edilmiş ancak henüz teslim alınmamış ürünleri gösterir.

1. **Stok > Transit** menüsünden görüntüleyin.
2. Her transit kaydı: kaynak lokasyon, hedef lokasyon, sevk tarihi, tahmini varış, ürün detayı bilgilerini içerir.

### Stok Alarm

1. **Stok > Alarmlar** menüsüne gidin.
2. Alarm tipleri:
   - **Minimum stok alarmı:** Stok, tanımlı minimum seviyenin altına düştüğünde
   - **Maksimum stok alarmı:** Stok, tanımlı maksimum seviyeyi aştığında
   - **SKT alarmı:** Son kullanma tarihi yaklaşan ürünler
   - **Sıfır stok alarmı:** Stoku tamamen biten ürünler
3. Alarmlar Dashboard'da da widget olarak görünür.

> **İpucu:** Alarm eşiklerini ürün bazında veya kategori bazında toplu olarak ayarlayabilirsiniz.

---

## 1.7 Satın Alma Süreci

Satın alma süreci 4 aşamadan oluşur: **Talep → RFQ → PO → Mal Kabul**

### Adım 1: Satın Alma Talebi Oluşturma

1. **Satın Alma > Talepler** menüsüne gidin.
2. **+ Yeni Talep** butonuna tıklayın.
3. Talep formunu doldurun:
   - **Talep Eden:** Otomatik (giriş yapan kullanıcı)
   - **Aciliyet:** Normal / Acil
   - **Not:** Talep açıklaması
4. **Ürün Ekle** ile talep edilecek ürünleri ekleyin:
   - Ürün seçimi (arama ile)
   - Talep miktarı
   - İstenen tarih
5. **Gönder** butonuyla talebi onaya gönderin.
6. Talep durumu: **Taslak → Onay Bekliyor → Onaylandı / Reddedildi**

> **İpucu:** Sistem, minimum stok seviyesinin altına düşen ürünler için otomatik satın alma talebi önerebilir.

### Adım 2: Teklif Talebi (RFQ) Gönderme

1. Onaylanan talepler üzerinden **RFQ Oluştur** butonuna tıklayın.
2. Tedarikçi seçimi yapın (birden fazla seçilebilir — karşılaştırma için).
3. Her tedarikçi için:
   - Teklif istenecek ürünleri ve miktarları belirleyin.
   - Teslim tarihi beklentisini girin.
4. **Gönder** ile tedarikçiye bildirin.
5. Tedarikçi teklifleri geldiğinde sisteme girin:
   - Birim fiyat
   - Toplam fiyat
   - Teslim süresi
   - Ödeme koşulları
6. Teklifleri yan yana karşılaştırın.
7. En uygun teklifi seçip **PO'ya Dönüştür** butonuna tıklayın.

### Adım 3: Satın Alma Siparişi (PO) Oluşturma

1. RFQ'dan dönüştürülen veya doğrudan **Satın Alma > Siparişler > + Yeni Sipariş** ile oluşturun.
2. PO formunu doldurun:

| Alan | Açıklama |
|------|----------|
| Tedarikçi | Seçilen tedarikçi |
| Beklenen Teslim | Teslim tarihi |
| Teslimat Lokasyonu | Merkez Depo (varsayılan) |
| Ödeme Koşulları | Vade, ödeme şekli |
| Kalemler | Ürün, miktar, birim fiyat, KDV, toplam |

3. **Onayla** butonuyla PO'yu onaylayın.
4. PO durumu: **Taslak → Onaylandı → Kısmi Teslim → Tamamlandı / İptal**

### Adım 4: Mal Kabul

1. Tedarikçiden mal geldiğinde **Satın Alma > Mal Kabul** menüsüne gidin.
2. **+ Yeni Mal Kabul** butonuna tıklayın.
3. İlgili PO'yu seçin (PO numarası ile arama yapın).
4. PO kalemleri otomatik yüklenir.
5. Gelen ürünleri kontrol edin:
   - Barkod okutarak doğrulayın
   - Gerçek gelen miktarı girin
   - Lot/SKT bilgisini girin (lot takibi aktifse)
   - Hasarlı veya eksik ürünleri işaretleyin
6. **Tamamla** butonuna tıklayın.
7. Onaylanan miktarlar stoka otomatik eklenir.
8. Eksik kalan kalemler varsa PO "Kısmi Teslim" durumuna geçer.

> **İpucu:** Mal kabul sırasında faturayı da sisteme kaydedebilirsiniz. Fatura tutarı ile PO tutarı arasında fark varsa sistem uyarı verir.

---

## 1.8 Transfer Süreci

Transfer süreci 4 aşamadan oluşur: **Talep → Transfer Emri → Sevkiyat → Teslim**

### Adım 1: Transfer Talebi Oluşturma

1. **Transferler > Talepler** menüsüne gidin.
2. **+ Yeni Talep** butonuna tıklayın.
3. Formu doldurun:
   - **Talep Eden Lokasyon:** Mağaza veya depo
   - **Kaynak Lokasyon:** Genellikle merkez depo
   - **Aciliyet:** Normal / Acil
4. Talep edilecek ürünleri ekleyin (ürün + miktar).
5. **Gönder** butonuyla talebi onaya gönderin.

> **İpucu:** Mağaza müdürleri kendi mağazaları için transfer talebi oluşturabilir. Onay, merkez depo sorumlusu tarafından verilir.

### Adım 2: Transfer Emri Oluşturma

1. Onaylanan talepler üzerinden **Transfer Emri Oluştur** butonuna tıklayın.
2. Sistem, kaynak lokasyondaki mevcut stoku kontrol eder.
3. Karşılanabilir miktarları otomatik hesaplar.
4. Gerekirse miktarları ayarlayın.
5. **Onayla** butonuyla transfer emrini oluşturun.
6. Transfer emri, depo personelinin mobil uygulamasına otomatik düşer.

### Adım 3: Sevkiyat (Picking + Gönderim)

1. Depo personeli mobil uygulamadan transfer emrini alır.
2. Sistemdeki lokasyon yönlendirmesine göre ürünleri toplar (picking).
3. Her ürünü barkod okutarak doğrular.
4. Toplama tamamlandığında Admin Panel'de **Sevk Et** butonuna tıklayın.
5. Sevkiyat bilgilerini girin:
   - Araç bilgisi
   - Taşıyıcı
   - Tahmini varış
6. Ürünler kaynak lokasyondan düşer, "transit" durumuna geçer.

### Adım 4: Teslim Alma

1. Hedef lokasyonda (mağaza veya depo) ürünler teslim alınır.
2. Mobil uygulamadan veya Admin Panel'den **Teslim Al** işlemi yapılır.
3. Barkod okutarak ürünleri doğrulayın.
4. Gelen miktarları teyit edin.
5. Eksik veya hasarlı ürün varsa **Tutarsızlık Bildirimi** oluşturun.
6. **Tamamla** butonuna tıklayın.
7. Onaylanan miktarlar hedef lokasyon stokuna eklenir.

> **İpucu:** Transfer sırasında oluşan tutarsızlıklar (fark) otomatik olarak raporlanır. Tutarsızlık belirli bir eşiğin üzerindeyse yönetici onayı gerekir.

---

## 1.9 Fiyatlandırma

### Fiyat Listesi Yönetimi

1. **Fiyatlandırma > Fiyat Listeleri** menüsüne gidin.
2. **+ Yeni Fiyat Listesi** ile oluşturun.

| Alan | Açıklama |
|------|----------|
| Liste Adı | Fiyat listesi adı (örn. Genel Satış, Toptan) |
| Para Birimi | TRY (varsayılan) |
| Geçerlilik Başlangıç | Liste başlangıç tarihi |
| Geçerlilik Bitiş | Liste bitiş tarihi (boş = süresiz) |
| Varsayılan | Bu liste varsayılan mı? |

3. Fiyat listesine ürünleri ekleyin:
   - Tek tek ekleme (ürün seçimi + fiyat girişi)
   - Toplu yükleme (Excel/CSV import)
   - Otomatik hesaplama (maliyet üzerine % kâr marjı)

### Mağaza Fiyat Override

Belirli mağazalarda farklı fiyat uygulamak için:

1. **Fiyatlandırma > Mağaza Override** menüsüne gidin.
2. Mağaza seçin.
3. Farklı fiyat uygulanacak ürünleri ekleyin.
4. Override fiyatı girin.

> **İpucu:** Override tanımlı olmayan ürünler için varsayılan fiyat listesi geçerlidir. Override varsa öncelikli olarak uygulanır.

### Promosyon Oluşturma

1. **Fiyatlandırma > Promosyonlar** menüsüne gidin.
2. **+ Yeni Promosyon** butonuna tıklayın.
3. Promosyon detaylarını girin:

| Alan | Açıklama |
|------|----------|
| Promosyon Adı | Kampanya adı |
| Başlangıç Tarihi | Kampanya başlangıcı |
| Bitiş Tarihi | Kampanya bitişi |
| Geçerli Mağazalar | Tümü veya seçilen mağazalar |
| Promosyon Tipi | Yüzde İndirim, Tutar İndirim, X Al Y Öde, Hediye Ürün |
| Koşullar | Minimum tutar, minimum adet, belirli kategori/ürün |
| Öncelik | Birden fazla promosyon çakışırsa hangisinin geçerli olacağı |

4. **Kapsam** sekmesinde promosyonun uygulanacağı ürün/kategori/markaları belirleyin.
5. **Kaydet ve Aktifleştir** butonuna tıklayın.

> **İpucu:** Promosyonları önceden tanımlayıp gelecek bir tarihte otomatik aktif olacak şekilde zamanlayabilirsiniz.

---

## 1.10 Sayım Süreci

### Sayım Oluşturma

1. **Stok > Sayım** menüsüne gidin.
2. **+ Yeni Sayım** butonuna tıklayın.
3. Sayım bilgilerini girin:

| Alan | Açıklama |
|------|---------|
| Sayım Adı | Açıklayıcı isim (örn. "Mart 2026 Genel Sayım") |
| Lokasyon | Sayılacak depo veya mağaza |
| Sayım Tipi | Genel (tüm ürünler), Kategoriye Göre, Rastgele Örnekleme |
| Planlanan Tarih | Sayımın yapılacağı tarih |
| Sorumlu | Sayım sorumlusu |

4. **Başlat** butonuyla sayımı aktifleştirin.
5. Sayım başladığında, ilgili lokasyondaki stok hareketleri kilitlenir (opsiyonel).

### Sayım Girişi

- **Mobil uygulama ile:** Depo personeli barkod tarayarak ürünleri sayar.
- **Admin Panel ile:** Manuel olarak ürün ve miktar girişi yapılır.

### Sayım Sonuçlandırma

1. Tüm ürünler sayıldıktan sonra **Sonuçları Görüntüle** butonuna tıklayın.
2. Sistem, sayılan miktarları mevcut stok kayıtlarıyla karşılaştırır.
3. Farklar listelenir:

| Sütun | Açıklama |
|-------|----------|
| Ürün | Ürün adı ve SKU |
| Sistem Stok | Sistem kayıtlarındaki miktar |
| Sayılan | Fiziksel sayım miktarı |
| Fark | Sayılan - Sistem (pozitif = fazla, negatif = eksik) |
| Fark (%) | Yüzdesel sapma |

4. Farkları inceleyin. Gerekirse **Tekrar Say** ile belirli ürünleri yeniden sayın.
5. **Onayla** butonuyla sayım farklarını kabul edin.
6. Onaylanan farklar otomatik olarak stok düzeltme hareketi oluşturur.

> **İpucu:** Büyük farklar (tanımlanan eşiğin üzerinde) yönetici onayı gerektirir. Eşik değerini sistem ayarlarından belirleyebilirsiniz.

---

## 1.11 Fire Kaydı

### Fire Girişi

1. **Stok > Fire** menüsüne gidin.
2. **+ Yeni Fire** butonuna tıklayın.
3. Formu doldurun:

| Alan | Zorunlu | Açıklama |
|------|---------|----------|
| Lokasyon | Evet | Fire'ın gerçekleştiği depo/mağaza |
| Ürün | Evet | Fire olan ürün (barkod veya arama ile) |
| Miktar | Evet | Fire miktarı |
| Sebep | Evet | Bozulma, Kırılma, SKT Dolumu, Hasar, Diğer |
| Not | Hayır | Ek açıklama |
| Fotoğraf | Hayır | Kanıt fotoğrafı |

4. **Kaydet** butonuna tıklayın.
5. Fire kaydı onaylandığında stoktan otomatik düşüm yapılır.
6. Fire durumu: **Bekliyor → Onaylandı / Reddedildi**

> **İpucu:** Mobil uygulamadan da fire kaydı oluşturulabilir. Mobil uygulama fotoğraf çekme imkanı da sunar.

---

## 1.12 Finans

### Cari Hesap Yönetimi

1. **Finans > Cari Hesaplar** menüsüne gidin.
2. Tedarikçilerin cari hesapları otomatik oluşturulur.
3. Cari hesap detayında:
   - **Borç/Alacak** bakiyesi
   - **Hesap Hareketleri** (fatura, ödeme, iade)
   - **Vade Analizi** (vadesi geçen, vadesi yaklaşan borçlar)

### Banka Hesapları

1. **Finans > Banka Hesapları** menüsüne gidin.
2. **+ Yeni Hesap** ile banka hesabı tanımlayın.
3. Banka adı, şube, IBAN bilgilerini girin.
4. Hesap hareketlerini manuel veya otomatik (PO ödemesi, satış tahsilatı) olarak kaydedin.

### Kasa (Nakit) Yönetimi

1. **Finans > Kasalar** menüsüne gidin.
2. Her mağazanın nakit kasası otomatik tanımlıdır.
3. Kasa hareketleri:
   - **Giriş:** Satış tahsilatı, para girişi
   - **Çıkış:** Para çıkışı, bankaya yatırma
4. Kasa bakiyesi anlık takip edilir.

> **İpucu:** POS kasa oturumu kapatıldığında nakit tutarlar otomatik olarak mağaza kasasına aktarılır.

---

## 1.13 Raporlar

### Rapor Merkezine Erişim

1. Sol menüden **Raporlar** bölümüne gidin.
2. Rapor kategorisini seçin.

### Rapor Listesi

| Rapor | Açıklama | Önemli Filtreler |
|-------|----------|------------------|
| **Satış Raporu** | Tarih/mağaza/kategori bazlı satış analizi | Tarih aralığı, mağaza, kategori, ürün |
| **Günlük Satış Özeti** | Gün sonu satış/iade/ödeme yöntemi dağılımı | Tarih, mağaza |
| **Ürün Satış Performansı** | En çok/az satan ürünler, kâr marjı analizi | Tarih aralığı, kategori, sıralama |
| **Mağaza Performansı** | Mağazalar arası karşılaştırma | Tarih aralığı |
| **Kasiyer Performansı** | Kasiyer bazlı satış/iade istatistikleri | Tarih aralığı, mağaza, kasiyer |
| **Stok Durum Raporu** | Anlık stok durumu, lokasyon bazlı | Lokasyon, kategori, durum |
| **Stok Hareket Raporu** | Belirli döneme ait stok hareketleri | Tarih aralığı, lokasyon, hareket tipi |
| **SKT Raporu** | Son kullanma tarihi yaklaşan ürünler | Lokasyon, kalan gün |
| **Fire Raporu** | Dönemsel fire analizi, sebep dağılımı | Tarih aralığı, lokasyon, sebep |
| **Satın Alma Raporu** | Tedarikçi/ürün bazlı satın alma analizi | Tarih aralığı, tedarikçi |
| **Transfer Raporu** | Transfer hacmi, tutarsızlık analizi | Tarih aralığı, kaynak/hedef |
| **Sayım Fark Raporu** | Sayım sonuçları ve fark analizi | Sayım dönemi, lokasyon |
| **Cari Hesap Raporu** | Tedarikçi borç/alacak durumu, vade analizi | Tedarikçi, vade durumu |
| **Kasa Raporu** | Mağaza kasa hareketleri ve bakiye | Tarih aralığı, mağaza |

### Filtre Kullanımı

Her raporda aşağıdaki ortak filtre bileşenleri bulunur:

1. **Tarih Aralığı:** Başlangıç ve bitiş tarihi seçin. Hazır seçenekler: Bugün, Bu Hafta, Bu Ay, Geçen Ay, Son 3 Ay, Özel.
2. **Lokasyon:** Tüm mağazalar / belirli mağaza / depo.
3. **Kategori/Ürün/Marka:** İlgili filtre alanlarından seçim yapın.
4. **Uygula** butonuyla raporu çalıştırın.

### Rapor Export

1. Rapor sonuçlarının üst kısmında **Dışa Aktar** butonuna tıklayın.
2. Format seçin:
   - **Excel (.xlsx):** Detaylı analiz ve düzenleme için
   - **PDF:** Yazdırma ve arşivleme için
   - **CSV:** Veri aktarımı için
3. Dosya otomatik indirilir.

> **İpucu:** Sık kullandığınız filtre kombinasyonlarını **Filtre Kaydet** butonuyla kaydedebilir, sonra tek tıkla uygulayabilirsiniz.

---

## 1.14 Müşteri ve Kart Yönetimi

### Müşteri Ekleme

1. **Müşteriler > Müşteri Listesi** menüsüne gidin.
2. **+ Yeni Müşteri** butonuna tıklayın.
3. Formu doldurun:

| Alan | Zorunlu | Açıklama |
|------|---------|----------|
| Ad Soyad | Evet | Müşteri tam adı |
| Telefon | Evet | Cep telefonu (SMS doğrulaması için) |
| E-posta | Hayır | E-posta adresi |
| TC Kimlik No | Hayır | Kimlik numarası |
| Doğum Tarihi | Hayır | Doğum günü kampanyaları için |
| Adres | Hayır | Teslimat adresi |

4. **Kaydet** butonuna tıklayın.

### Market Kartı Yönetimi

1. **Müşteriler > Kartlar** menüsüne gidin.
2. **+ Yeni Kart** ile tek kart oluşturun veya **Toplu Oluştur** ile birden fazla kart basın.

| Alan | Açıklama |
|------|----------|
| Kart Numarası | Benzersiz kart numarası (otomatik üretilebilir) |
| Kart Tipi | Standart, Gold, VIP |
| Müşteri | Bağlanacak müşteri (sonradan da bağlanabilir) |
| Bakiye | Ön yüklemeli bakiye (varsa) |
| Puan Bakiyesi | Kazanılmış puan miktarı |
| Durum | Aktif / Pasif / Bloke |

**Toplu Kart Oluşturma:**
1. **Toplu Oluştur** butonuna tıklayın.
2. Kart adedini ve kart tipini belirleyin.
3. Numara aralığı otomatik atanır.
4. **Oluştur** butonuyla kartları basın.

> **İpucu:** Anonim (müşteriye bağlanmamış) kartlar da kullanılabilir. Müşteri daha sonra POS veya Admin Panel'den karta bağlanabilir.

---

## 1.15 Sistem Ayarları

### Kullanıcı Yönetimi

1. **Ayarlar > Kullanıcılar** menüsüne gidin.
2. **+ Yeni Kullanıcı** butonuna tıklayın.
3. Kullanıcı bilgilerini girin:
   - Ad, soyad, e-posta, telefon
   - Rol ataması
   - Bağlı lokasyon (mağaza/depo)
   - POS PIN kodu (kasiyer ise)
4. **Kaydet** butonuna tıklayın.

### Rol Yönetimi

1. **Ayarlar > Roller** menüsüne gidin.
2. Varsayılan roller: Sistem Yöneticisi, Bölge Müdürü, Mağaza Müdürü, Kasiyer, Depo Sorumlusu, Depo Personeli, Satın Alma Uzmanı, Muhasebe.
3. **+ Yeni Rol** ile özel rol tanımlayın.
4. Rol detayında **Yetkiler** sekmesinden modül bazlı yetkileri atayın.

### Yetki Yönetimi

Yetkiler modül bazında aşağıdaki aksiyonları kapsar:

| Yetki | Açıklama |
|-------|----------|
| Görüntüleme | Modüle erişim ve listeleme |
| Oluşturma | Yeni kayıt ekleme |
| Düzenleme | Mevcut kayıt güncelleme |
| Silme | Kayıt silme (soft delete) |
| Onaylama | İş akışı onayları |
| Export | Dışa aktarma |

### Audit Log

1. **Ayarlar > Audit Log** menüsüne gidin.
2. Sistemdeki tüm işlemler kayıt altına alınır:
   - Kim, ne zaman, hangi işlemi yaptı
   - Değişiklik öncesi ve sonrası değerler
   - IP adresi
3. Filtreleme: Tarih, kullanıcı, modül, işlem tipi.

> **İpucu:** Audit log kayıtları silinemez ve değiştirilemez. Yasal uyumluluk açısından en az 5 yıl saklanır.

---

## 1.16 Yazdırma Şablonları

### Şablon Yönetimi

1. **Ayarlar > Yazdırma Şablonları** menüsüne gidin.
2. Mevcut şablon tipleri:

| Şablon | Kullanım Alanı |
|--------|----------------|
| Fiş | POS satış fişi |
| Z-Raporu | Kasa oturum kapanış raporu |
| Barkod Etiketi | Ürün barkod etiketi |
| Fiyat Etiketi | Raf fiyat etiketi |
| İrsaliye | Transfer sevk belgesi |
| Mal Kabul Formu | Mal kabul onay belgesi |
| Sayım Listesi | Sayım sayfa çıktısı |

3. Şablonu düzenlemek için ilgili şablon satırında **Düzenle** butonuna tıklayın.
4. Şablon editöründe:
   - Sürükle-bırak ile alan yerleşimini düzenleyin
   - Firma logosu, adres, telefon gibi sabit bilgileri girin
   - Dinamik alanları (ürün adı, fiyat, tarih vb.) yerleştirin
   - Yazı tipi, boyut ve hizalama ayarlarını yapın
5. **Önizleme** ile sonucu kontrol edin.
6. **Kaydet** butonuyla şablonu kaydedin.

> **İpucu:** Mağaza bazında farklı şablonlar tanımlayabilirsiniz. Tanımlanmadığında varsayılan şablon kullanılır.

---

# BÖLÜM 2: POS KASİYER REHBERİ

---

## 2.1 Giriş

### POS Uygulamasına Giriş

1. POS terminali açıldığında giriş ekranı görünür.
2. **Mağaza** seçimini yapın (genellikle sabit, cihaza bağlı).
3. **Kasa** seçimini yapın (örn. Kasa 1, Kasa 2).
4. **PIN kodunuzu** girin (4-6 haneli kasiyer PIN'i).
5. **Giriş** butonuna basın veya Enter tuşuna tıklayın.

> **İpucu:** PIN kodunuzu 3 kez yanlış girerseniz hesabınız geçici olarak kilitlenir. Mağaza müdürünüze başvurun.

---

## 2.2 Kasa Oturumu Açma

### Açılış Bakiyesi Girişi

1. Giriş yaptığınızda açık bir kasa oturumu yoksa **Oturum Aç** ekranı görünür.
2. **Açılış Bakiyesi** alanına kasadaki nakit tutarı girin.
3. Para birimlerini sayarak doğrulayın:

| Birim | Adet | Tutar |
|-------|------|-------|
| 200 TL | _ | _ |
| 100 TL | _ | _ |
| 50 TL | _ | _ |
| 20 TL | _ | _ |
| 10 TL | _ | _ |
| 5 TL | _ | _ |
| 1 TL | _ | _ |
| Kuruş | _ | _ |
| **Toplam** | | **_ TL** |

4. **Oturumu Aç** butonuna basın.
5. Satış ekranı açılır.

> **İpucu:** Açılış bakiyesi bir önceki gün kasa kapanışındaki bakiyeyle eşleşmelidir. Fark varsa mağaza müdürünüze bildirin.

---

## 2.3 Satış Yapma

### Barkod Okutarak Satış

1. Satış ekranındayken ürünün barkodunu okutun.
2. Ürün otomatik olarak satış listesine 1 adet olarak eklenir.
3. Aynı barkodu tekrar okutursanız miktar 1 artar.
4. Tüm ürünleri okuttuktan sonra ödeme adımına geçin.

### Manuel Ürün Arama

1. Üst kısımdaki **Arama** alanına tıklayın (veya F2 kısayolu).
2. Ürün adı, barkod veya SKU yazarak arayın.
3. Sonuçlardan ürünü seçin.
4. Ürün satış listesine eklenir.

### Miktar Değiştirme

1. Satış listesinde miktar değiştirmek istediğiniz ürüne tıklayın.
2. **Miktar** alanına yeni miktarı girin.
3. Veya +/- butonlarıyla artırıp azaltın.
4. Ürünü tamamen kaldırmak için **Sil** butonuna basın veya miktarı 0 yapın.

> **İpucu:** Büyük miktarlar için önce ürünü okutun, ardından miktarı elle girin. Tek tek okutmanız gerekmez.

---

## 2.4 Tartılı Ürün Satışı

1. Tartılı ürünün barkodunu okutun.
2. Sistem ürünü tanır ve **Tartı Girişi** ekranını açar.
3. İki seçenek vardır:
   - **Otomatik:** Bağlı terazi varsa ağırlık otomatik okunur.
   - **Manuel:** Gramaj/kg bilgisini elle girin.
4. **Onayla** butonuyla ürünü satış listesine ekleyin.
5. Tutar, birim fiyat × ağırlık olarak hesaplanır.

> **İpucu:** Tartılı ürün barkodlarında gramaj bilgisi gömülü olabilir (PLU barkod). Bu durumda tartı otomatik okunur ve ek bir işlem gerekmez.

---

## 2.5 Varyantlı Ürün Satışı

1. Varyantlı ürünün ana barkodunu okutun.
2. **Varyant Seçimi** ekranı açılır.
3. Mevcut varyantlar listelenir (örn. 250g, 500g, 1kg).
4. Doğru varyantı seçin.
5. Ürün seçilen varyantıyla satış listesine eklenir.

> **İpucu:** Varyantın kendine özel barkodu varsa doğrudan o barkodu okutun — varyant seçimi ekranı açılmaz, direkt eklenir.

---

## 2.6 Bundle Ürün Satışı

1. Bundle ürünün barkodunu okutun veya arama ile bulun.
2. Ürün satış listesine paket olarak eklenir.
3. Detayda bileşen ürünler görüntülenir (bilgi amaçlı).
4. Fiyat, bundle fiyatı olarak uygulanır (bileşenlerin ayrı ayrı toplamı değil).
5. Stok düşümü bileşen bazında yapılır.

> **İpucu:** Bundle'dan bir ürün çıkarılamaz. Müşteri bundle'ın bir bileşenini istemiyorsa bundle yerine diğer ürünleri ayrı ayrı satın.

---

## 2.7 İndirim Uygulama

### Otomatik İndirim

- Aktif promosyonlar sepetteki ürünlere otomatik uygulanır.
- İndirim, ürün satırında ve sepet toplamında ayrıca gösterilir.
- Kasiyer müdahalesi gerekmez.

### Manuel İndirim

1. İndirim uygulanacak ürüne tıklayın.
2. **İndirim** butonuna basın (veya F6 kısayolu).
3. İndirim tipini seçin:
   - **Yüzde (%):** İndirim oranını girin (örn. %10)
   - **Tutar (TL):** İndirim tutarını girin (örn. 5 TL)
4. **Uygula** butonuna basın.
5. Yetki gerektiren indirim oranlarında **yönetici onayı** istenir (müdür PIN'i).

### Sepet Geneli İndirim

1. **Sepet İndirimi** butonuna basın.
2. Tüm sepete yüzde veya tutar indirimi uygulayın.
3. Yönetici onayı gerekebilir.

> **İpucu:** Tanımlanan maksimum indirim oranını aşan indirimlerde mutlaka yönetici PIN'i gerekir. Bu sınır sistem ayarlarından belirlenir.

---

## 2.8 Müşteri Bağlama ve Puan Kullanma

### Müşteri Bağlama

1. Satış sırasında **Müşteri** butonuna basın (veya F7 kısayolu).
2. Müşteri kartını okutun veya telefon numarasıyla arayın.
3. Müşteri bilgileri ekranda görünür.
4. **Seç** butonuyla satışı müşteriye bağlayın.

### Puan Sorgulama

- Müşteri bağlandığında mevcut puan bakiyesi otomatik gösterilir.
- 1 puan = belirli TL değeri (sistem ayarlarından tanımlı).

### Puan Kullanma

1. Ödeme ekranında **Puan Kullan** seçeneğini aktifleştirin.
2. Kullanılacak puan miktarını girin veya **Tümünü Kullan** seçin.
3. Puan karşılığı tutar, ödenecek toplam tutardan düşülür.
4. Kalan tutarı nakit veya kartla ödeyin.

### Puan Kazanma

- Satış tamamlandığında müşteriye otomatik puan kazandırılır.
- Puan oranı sistem ayarlarında tanımlıdır (örn. her 1 TL = 1 puan).
- Kazanılan puan fiş üzerinde gösterilir.

> **İpucu:** Puanla ödenen tutar için yeniden puan kazanılmaz. Yalnızca nakit/kartla ödenen tutar puan kazandırır.

---

## 2.9 Ödeme Alma

### Nakit Ödeme

1. **Ödeme** butonuna basın (veya F8 kısayolu).
2. Ödeme ekranı açılır, toplam tutar görünür.
3. **Nakit** seçeneğini tıklayın.
4. Müşterinin verdiği tutarı girin.
5. Para üstü otomatik hesaplanır.
6. **Tamamla** butonuna basın.
7. Fiş yazdırılır.

### Kredi/Banka Kartı Ödeme

1. **Ödeme** butonuna basın.
2. **Kart** seçeneğini tıklayın.
3. POS cihazından kart ödeme işlemini gerçekleştirin.
4. Onay geldiğinde **Tamamla** butonuna basın.
5. Fiş yazdırılır.

### Market Kartı ile Ödeme

1. **Ödeme** butonuna basın.
2. **Market Kartı** seçeneğini tıklayın.
3. Market kartını okutun.
4. Kart bakiyesi görüntülenir.
5. Bakiye yeterliyse tutar karttan düşülür.
6. Bakiye yetersizse kalan tutar başka yöntemle ödenir.

### Çoklu Ödeme (Split Payment)

1. **Ödeme** butonuna basın.
2. İlk ödeme yöntemini seçin ve tutarını girin (toplam tutardan az bir miktar).
3. **+ Ödeme Ekle** butonuyla ikinci ödeme yöntemini ekleyin.
4. Kalan tutarı ikinci yöntemle ödeyin.
5. Toplam ödemeler, satış tutarını karşıladığında **Tamamla** aktif olur.

**Örnek:** 150 TL tutarında satış
- Nakit: 50 TL
- Kart: 80 TL
- Puan: 20 TL (200 puan)

6. **Tamamla** butonuna basın.

> **İpucu:** Çoklu ödemede 3'ten fazla yöntem kullanılabilir. Ödeme sırası önemli değildir.

---

## 2.10 İade İşlemi

### İade Yapma

1. **İade** butonuna basın (veya F9 kısayolu).
2. Orijinal satış fişini bulun:
   - Fiş numarası ile arama
   - Tarih ve kasa ile arama
   - Barkod ile arama
3. Orijinal satış kalemleri listelenir.
4. İade edilecek ürün(ler)i seçin.
5. İade miktarını belirleyin (kısmi iade için orijinal miktardan az olabilir).
6. İade sebebini seçin (ürün hatası, müşteri memnuniyetsizliği, yanlış ürün vb.).
7. **İadeyi Tamamla** butonuna basın.
8. İade yöntemi:
   - Nakit satış → nakit iade
   - Kart satış → karta iade
   - Yönetici onayıyla farklı yönteme iade (örn. kartla alınan ürünü nakit iade)
9. İade fişi yazdırılır.
10. Ürün stoka otomatik geri eklenir.

> **İpucu:** Belirli tutarın üzerindeki iadeler yönetici onayı gerektirir. Orijinal fiş olmadan iade yapılabilmesi için de yönetici yetkisi gerekir.

---

## 2.11 Satış Parklama (Bekletme / Geri Alma)

### Satışı Parkla

Müşteri bir süre ayrılacaksa veya ek ürün alacaksa mevcut satışı bekletebilirsiniz.

1. Satış sırasında **Parkla** butonuna basın (veya F10 kısayolu).
2. İsteğe bağlı bir not girin (örn. "Müşteri vezneden dönecek").
3. **Parkla** butonuyla onaylayın.
4. Mevcut sepet kaydedilir ve satış ekranı temizlenir.
5. Yeni müşteriye satış yapabilirsiniz.

### Parklanmış Satışı Geri Al

1. **Park Listesi** butonuna basın (veya F11 kısayolu).
2. Bekleyen satışlar listelenir (not ve zaman bilgisiyle).
3. Geri almak istediğiniz satışı seçin.
4. Satış ekranına geri yüklenir.
5. Satışa devam edin veya ödeme alın.

> **İpucu:** Parklanmış satışlar kasa oturumu süresince geçerlidir. Oturum kapatıldığında parklanmış satışlar iptal edilir.

---

## 2.12 Kasa Oturumu Kapatma (Z-Raporu)

### Oturum Kapatma Adımları

1. **Oturum Kapat** butonuna basın.
2. Kasadaki nakit tutarı sayın ve girin (açılış bakiyesiyle aynı tablo).
3. Sistem otomatik olarak hesaplayacaktır:

| Kalem | Tutar |
|-------|-------|
| Açılış Bakiyesi | _ TL |
| Nakit Satışlar | + _ TL |
| Nakit İadeler | - _ TL |
| Nakit Girişler | + _ TL |
| Nakit Çıkışlar | - _ TL |
| **Beklenen Nakit** | **_ TL** |
| Sayılan Nakit | _ TL |
| **Fark** | **_ TL** |

4. Kart satışları ayrı özetlenir.
5. **Z-Raporu Yazdır** butonuna basın.
6. Z-Raporu yazdırılır.
7. **Oturumu Kapat** butonuyla onaylayın.

> **İpucu:** Fark varsa (sayılan nakit ≠ beklenen nakit) mutlaka sebebini not olarak girin. Belirli bir eşiğin üzerindeki farklar yönetici onayı gerektirir.

---

## 2.13 Klavye Kısayolları

| Kısayol | İşlev |
|---------|-------|
| F1 | Yardım |
| F2 | Ürün Arama |
| F3 | Satış Listesinde Ürün Seç |
| F4 | Miktar Değiştirme |
| F5 | Ürünü Sepetten Sil |
| F6 | İndirim Uygula |
| F7 | Müşteri Bağla |
| F8 | Ödeme Ekranı |
| F9 | İade Modu |
| F10 | Satışı Parkla |
| F11 | Park Listesi |
| F12 | Kasa Menüsü |
| Enter | Onay / İleri |
| Esc | İptal / Geri |
| Ctrl+Z | Son İşlemi Geri Al |
| Ctrl+P | Fiş Tekrar Yazdır |
| Ctrl+X | Satışı Tamamen İptal Et |

> **İpucu:** Kısayolları kullanmak işlem hızınızı önemli ölçüde artırır. Özellikle yoğun saatlerde barkod okutma + F8 + tutar giriş + Enter akışını alışkanlık haline getirin.

---

## 2.14 Sık Karşılaşılan Sorunlar ve Çözümleri

| Sorun | Olası Sebep | Çözüm |
|-------|-------------|-------|
| Barkod okumuyor | Barkod hasarlı veya bulanık | Manuel arama ile ürünü bulun (F2) |
| Ürün bulunamıyor | Ürün sistemde tanımlı değil | Mağaza müdürüne bildirin, Admin Panel'den tanımlanmalı |
| Fiyat hatalı görünüyor | Fiyat güncellenmemiş veya promosyon hatası | Fiyatı doğrulayın, gerekirse müdür onayıyla manuel fiyat girin |
| Kart ödeme reddedildi | POS cihazı bağlantı sorunu | Cihaz bağlantısını kontrol edin, tekrar deneyin. Sorun devam ederse nakit/başka kart ile tahsil edin |
| Fiş yazıcısı çalışmıyor | Kağıt bitmiş veya bağlantı kopuk | Kağıdı kontrol edin, yazıcı kablosunu kontrol edin. Gerekirse cihazı yeniden başlatın |
| Ekran dondu | Uygulama hatası | Uygulamayı kapatıp tekrar açın. Açık satış otomatik kurtarılır |
| Yanlış ürün okuttum | Hatalı barkod tarama | Ürünü seçip F5 (Sil) ile kaldırın |
| Yanlış tutar aldım | Ödeme hatası | İade işlemi yapın, doğru tutarla yeni satış oluşturun |
| PIN'imi unuttum | - | Mağaza müdürünüze başvurun, PIN sıfırlama yapılacaktır |
| İnternet koptu | Bağlantı sorunu | POS offline modda çalışmaya devam eder. Bağlantı geldiğinde veriler otomatik senkronize olur |

---

# BÖLÜM 3: MOBİL DEPO PERSONELİ REHBERİ

---

## 3.1 Uygulamaya Giriş

### İlk Kurulum

1. Mobil cihazınızın tarayıcısından uygulama URL'sine gidin (örn. `https://depo.market.com`).
2. "Ana Ekrana Ekle" seçeneğiyle PWA olarak yükleyin.
3. Bildirim izinlerini kabul edin.

### Giriş Yapma

1. Uygulamayı açın.
2. **Kullanıcı adı** (e-posta) ve **şifre** ile giriş yapın.
3. İlk girişte **depo/mağaza** atamanız görünür.
4. Ana ekranda günlük görevleriniz listelenir.

**Ana Ekran Menüsü:**
- Mal Kabul
- Transfer Toplama (Picking)
- Transfer Teslim
- Sayım
- Fire Kaydı
- Bildirimler

> **İpucu:** Uygulama PWA olduğu için internet bağlantısı kesilse bile çalışmaya devam eder. Bağlantı geldiğinde veriler otomatik senkronize olur.

---

## 3.2 Mal Kabul

### PO Bazlı Mal Kabul

1. Ana ekrandan **Mal Kabul** seçin.
2. Bekleyen PO (satın alma siparişi) listesi görüntülenir.
3. İlgili PO'yu seçin.
4. PO kalemleri listelenir: ürün adı, beklenen miktar.

### Ürün Tarama ve Miktar Girişi

5. **Taramaya Başla** butonuna basın.
6. Cihazın kamerasıyla ürün barkodunu tarayın.
7. Ürün eşleşirse bilgileri ekranda görünür.
8. **Gelen Miktar** alanına gerçek gelen miktarı girin.

### Lot ve SKT Girişi

9. Lot/SKT takibi aktif ürünlerde ek form görünür:
   - **Lot No:** Tedarikçinin lot numarası
   - **SKT:** Son kullanma tarihi (tarih seçici ile)
10. Bilgileri girin ve **Kaydet** butonuna basın.

### Tamamlama

11. Tüm kalemler kontrol edildikten sonra **Mal Kabulü Tamamla** butonuna basın.
12. Beklenen miktar ile gelen miktar arasında fark varsa sistem uyarır.
13. Fark nedenini seçin (eksik sevkiyat, hasarlı ürün, hatalı ürün).
14. **Onayla** butonuyla mal kabulü tamamlayın.
15. Stok otomatik güncellenir.

> **İpucu:** Barkodu okunamayan ürünler için manuel arama özelliğini kullanın. Ürün adı veya SKU ile arayabilirsiniz.

---

## 3.3 Transfer Toplama (Picking)

### Transfer Emrini Alma

1. Ana ekrandan **Transfer Toplama** seçin.
2. Size atanmış transfer emirleri listelenir.
3. İlgili emri seçin.
4. Toplanacak ürünler, lokasyon bilgileriyle birlikte listelenir.

### Barkod Doğrulama ve Lokasyon Yönlendirme

5. Sistem sizi ilk ürünün lokasyonuna yönlendirir (örn. "A-03-02-01: Koridor 3, Raf 2, Kat 1").
6. Lokasyona gidin.
7. Ürünün barkodunu tarayın.
8. Sistem barkodu doğrular:
   - **Yeşil onay:** Doğru ürün. Miktarı girin.
   - **Kırmızı uyarı:** Yanlış ürün. Doğru ürünü bulun.
9. Miktarı girin ve **İleri** butonuna basın.
10. Sistem sizi bir sonraki lokasyona yönlendirir.

### Tamamlama

11. Tüm ürünler toplandığında **Toplamayı Tamamla** butonuna basın.
12. Eksik kalan kalem varsa sebebi belirtin.
13. Toplanan ürünler sevkiyata hazır duruma geçer.

> **İpucu:** Sistem, toplama rotasını optimize ederek en kısa yolu önerir. Lokasyon sırasına uyarak hızlı toplama yapabilirsiniz.

---

## 3.4 Transfer Teslim Alma

### Sevkiyat Karşılama

1. Ana ekrandan **Transfer Teslim** seçin.
2. Beklenen transfer sevkiyatları listelenir.
3. Teslim almak istediğiniz sevkiyatı seçin.
4. Beklenen kalemler listelenir.

### Barkod Tarama ve Doğrulama

5. **Taramaya Başla** butonuna basın.
6. Gelen ürünlerin barkodlarını tek tek tarayın.
7. Her taramada:
   - Ürün doğrulanır
   - Miktarı girin veya tek tek tarayarak sayın
   - Doğrulanan miktar yeşil olarak güncellenir

### Fark Bildirimi

8. Tüm ürünler kontrol edildiğinde **Teslimi Tamamla** butonuna basın.
9. Fark varsa (gelen ≠ beklenen):
   - Eksik kalemler otomatik listelenir
   - Fazla gelen kalemler de işaretlenir
   - Her fark için sebep seçin
10. **Tutarsızlık Bildirimi Oluştur** butonuyla farkları raporlayın.
11. Onaylanan miktarlar stoka eklenir.

> **İpucu:** Teslim alma sırasında ürün hasarı fark ederseniz, ilgili kalemi "Hasarlı" olarak işaretleyin ve fotoğraf çekin.

---

## 3.5 Sayım

### Sayım Görevi Alma

1. Ana ekrandan **Sayım** seçin.
2. Size atanmış aktif sayımlar listelenir.
3. İlgili sayımı seçin.
4. Sayılacak lokasyon veya ürün listesi görünür.

### Barkod Tarama ve Miktar Girişi

5. Lokasyona gidin.
6. Raftaki ürünün barkodunu tarayın.
7. **Sayılan Miktar** alanına fiziksel miktarı girin.
8. **Kaydet** butonuna basın.
9. Bir sonraki ürüne geçin.

**Sayım İpuçları:**
- Ürünü taramadan doğrudan listeye gidemezsiniz (barkod doğrulaması zorunludur).
- Aynı ürünü birden fazla kez tararsanız miktarlar toplanır.
- Listede olmayan bir ürün tararsanız "Beklenmeyen Ürün" olarak eklenir.

10. Tüm ürünler sayıldığında **Sayımı Tamamla** butonuna basın.
11. Sayım sonuçları Admin Panel'e iletilir.

> **İpucu:** Sayım sırasında diğer stok hareketleri kilitlenmiş olabilir. Sayımı mümkün olduğunca hızlı tamamlayın.

---

## 3.6 Fire Kaydı

### Fire Bildirimi

1. Ana ekrandan **Fire Kaydı** seçin.
2. **+ Yeni Fire** butonuna basın.
3. Fire olan ürünün barkodunu tarayın.
4. Ürün bilgileri görüntülenir.

### Bilgi Girişi

5. Formu doldurun:

| Alan | Zorunlu | Açıklama |
|------|---------|----------|
| Miktar | Evet | Fire miktarı |
| Sebep | Evet | Listeden seçim: Bozulma, Kırılma, SKT Dolumu, Hasar, Diğer |
| Not | Hayır | Ek açıklama |

### Fotoğraf Çekme

6. **Fotoğraf Çek** butonuna basın.
7. Cihaz kamerası açılır.
8. Fire olan ürünün fotoğrafını çekin.
9. Birden fazla fotoğraf ekleyebilirsiniz.
10. **Kaydet** butonuna basın.
11. Fire kaydı onaya gönderilir.

> **İpucu:** Fotoğraf çekmek zorunlu olmasa da kanıt olarak önemlidir. Özellikle yüksek tutarlı fire kayıtlarında fotoğraf mutlaka ekleyin.

---

## 3.7 Offline Çalışma Modu

### Offline Mod Nedir?

PWA uygulaması internet bağlantısı kesildiğinde offline modda çalışmaya devam eder.

### Offline Modda Yapılabilenler

| İşlem | Offline | Açıklama |
|-------|---------|----------|
| Mal Kabul | Evet | Veriler cihazda saklanır |
| Transfer Toplama | Evet | Veriler cihazda saklanır |
| Transfer Teslim | Evet | Veriler cihazda saklanır |
| Sayım | Evet | Veriler cihazda saklanır |
| Fire Kaydı | Evet | Fotoğraflar dahil saklanır |
| Yeni Görev Alma | Hayır | İnternet gerekli |
| Bildirim Alma | Hayır | İnternet gerekli |

### Offline Mod Göstergeleri

- Ekranın üst kısmında **turuncu bant** ile "Çevrimdışı" yazısı görünür.
- İşlemleriniz cihazda güvenli şekilde saklanır.
- Bağlantı geldiğinde otomatik senkronizasyon başlar.
- Senkronizasyon sırasında **mavi bant** ile "Senkronize ediliyor..." yazısı görünür.
- Tamamlandığında bant kaybolur.

### Dikkat Edilmesi Gerekenler

1. Offline'dayken yapılan işlemler, senkronizasyon sonrası stoku etkiler.
2. Aynı ürün üzerinde birden fazla kişi offline çalışıyorsa çakışma olabilir. Sistem çakışmaları yöneticiye bildirir.
3. Uzun süreli offline çalışmadan kaçının. Mümkün olduğunca bağlantılı çalışın.

> **İpucu:** Offline moda girmeden önce uygulama, son ürün ve PO verilerini cihaza indirir. İnternete bağlıyken uygulamayı düzenli açarak verilerin güncel kalmasını sağlayın.

---

## 3.8 Sık Karşılaşılan Sorunlar

| Sorun | Olası Sebep | Çözüm |
|-------|-------------|-------|
| Barkod taramıyor | Kamera izni verilmemiş | Cihaz ayarlarından kamera iznini verin |
| Barkod bulanık okuyor | Kamera odaklanma sorunu | Cihazı biraz uzaklaştırın, sabit tutun |
| Ürün bulunamıyor | Ürün sistemde yok veya farklı barkod | Manuel arama yapın, bulunamazsa yöneticiyi bilgilendirin |
| Uygulama çok yavaş | Cihaz belleği dolu | Diğer uygulamaları kapatın, cihazı yeniden başlatın |
| Senkronizasyon başarısız | Zayıf internet bağlantısı | Daha güçlü Wi-Fi bağlantısına geçin, tekrar deneyin |
| Fotoğraf yüklenemiyor | Dosya boyutu çok büyük | Uygulama otomatik sıkıştırır, sorun devam ederse cihaz depolamasını kontrol edin |
| Görevler görünmüyor | Senkronizasyon gecikmesi | Ekranı aşağı çekerek yenileyin, internet bağlantısını kontrol edin |
| Uygulama açılmıyor | Önbellek sorunu | Tarayıcı önbelleğini temizleyin ve uygulamayı tekrar açın |
| Yanlış miktar girdim | Veri giriş hatası | İşlem tamamlanmadıysa düzeltin, tamamlandıysa yöneticiyi bilgilendirin |
| Lokasyon bilgisi hatalı | Depo düzeni güncel değil | Yöneticiye bildirin, Admin Panel'den lokasyon güncellenmeli |

---

*Bu dokümantasyon, Perakende ERP + POS Sistemi'nin tüm kullanıcıları için hazırlanmıştır. Güncellemeler ve yeni özellikler eklendikçe bu kılavuz da güncellenecektir.*
