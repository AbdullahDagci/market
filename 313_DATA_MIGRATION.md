# 313 - Veri Migrasyon Planı

> **Proje:** Perakende ERP + POS Sistemi
> **Kapsam:** 1 Merkez Depo, 14 Mağaza (Türkiye)
> **Teknoloji:** ASP.NET Core 8, PostgreSQL, Redis, Docker, React, Nginx

---

## 1. Migrasyon Stratejisi Genel Bakış

### 1.1 Strateji Karşılaştırması

| Kriter | Big Bang | Aşamalı (Phased) |
|--------|----------|-------------------|
| **Tanım** | Tüm veriler tek seferde taşınır | Modül modül veya mağaza mağaza taşınır |
| **Süre** | Kısa kesinti penceresi (hafta sonu) | Uzun süreç, ancak kesinti minimal |
| **Risk** | Yüksek (geri dönüş zor) | Düşük (adım adım doğrulama) |
| **Karmaşıklık** | Düşük (tek geçiş) | Yüksek (senkronizasyon gerekli) |
| **Maliyet** | Düşük | Orta-Yüksek |

### 1.2 Seçilen Strateji: Hibrit Yaklaşım

Projemiz için **hibrit yaklaşım** benimsenmiştir:

1. **Referans veriler** (birimler, kategoriler, markalar, vergi profilleri) -> Big Bang olarak taşınır
2. **Tedarikçiler ve ürünler** -> Big Bang olarak taşınır (tüm mağazalarda ortak)
3. **Mağaza bazlı veriler** (stok, cari hesap) -> Aşamalı olarak mağaza grupları halinde taşınır
   - Grup 1: Pilot mağaza (1 mağaza) + merkez depo
   - Grup 2: 5 mağaza
   - Grup 3: Kalan 6 mağaza

### 1.3 Zaman Planı

```
Hafta 1-2  : Kaynak sistem analizi ve veri haritalama
Hafta 3-4  : Migrasyon scriptlerinin geliştirilmesi
Hafta 5    : Test ortamında deneme migrasyonu (1. iterasyon)
Hafta 6    : Doğrulama ve düzeltmeler
Hafta 7    : Test ortamında deneme migrasyonu (2. iterasyon)
Hafta 8    : Pilot mağaza go-live (Grup 1)
Hafta 9    : Paralel çalışma ve izleme
Hafta 10   : Grup 2 go-live
Hafta 11   : Grup 3 go-live
Hafta 12   : Eski sistem kapatma
```

---

## 2. Kaynak Sistem Analizi

### 2.1 Mevcut Sistemden Alınacak Veriler

| Kaynak Modül | Veri Tipi | Tahmini Kayıt Sayısı | Öncelik |
|-------------|-----------|----------------------|---------|
| Ürün Yönetimi | Ürün master | ~15.000 | Kritik |
| Ürün Yönetimi | Barkodlar | ~20.000 | Kritik |
| Ürün Yönetimi | Varyantlar (renk, beden) | ~5.000 | Kritik |
| Ürün Yönetimi | Kategoriler | ~500 | Kritik |
| Ürün Yönetimi | Markalar | ~300 | Kritik |
| Tedarikçi | Tedarikçi bilgileri | ~200 | Kritik |
| Müşteri | Müşteri kartları | ~50.000 | Yüksek |
| Müşteri | Sadakat kartları | ~30.000 | Yüksek |
| Stok | Stok bakiyeleri | ~180.000 (15K x 13 lokasyon) | Kritik |
| Stok | Depo/mağaza tanımları | 13 | Kritik |
| Finans | Cari hesap bakiyeleri | ~250 | Yüksek |
| Finans | Fiyat listeleri | ~5 liste, ~75.000 satır | Kritik |
| Tanım | Birimler | ~20 | Kritik |
| Tanım | Vergi profilleri | ~10 | Kritik |

### 2.2 Taşınmayacak Veriler

- Geçmiş satış hareketleri (yeni sistemde sıfırdan başlanacak; raporlama için eski sistem arşivde kalacak)
- Geçmiş stok hareketleri (sadece bakiye taşınacak)
- Geçmiş cari hesap hareketleri (sadece açılış bakiyesi taşınacak)
- Kullanıcı oturum logları
- Geçici/iptal edilmiş kayıtlar

### 2.3 Kaynak Sistem Erişim Yöntemi

```
Kaynak Sistem
     |
     v
[Veritabanı Dışa Aktarımı] --> CSV / Excel / SQL Dump
     |
     v
[Staging Alanı (PostgreSQL staging şeması)]
     |
     v
[Dönüşüm Scriptleri (C# Console App)]
     |
     v
[Hedef Tablolar (PostgreSQL production şeması)]
```

- Kaynak veritabanından doğrudan bağlantı yerine **dışa aktarım dosyaları** üzerinden çalışılacak
- Staging şeması (`migration_staging`) hedef veritabanında oluşturulacak
- Tüm ham veriler önce staging'e yüklenecek, dönüşüm sonrası hedef tablolara aktarılacak

---

## 3. Veri Haritalama (Kaynak -> Hedef Tablo Eşleştirmesi)

### 3.1 Referans Veriler

```
Kaynak                          Hedef Tablo                      Notlar
─────────────────────────────── ──────────────────────────────── ─────────────────────────
ESKİ.birimler                -> units                           Birim kodu + ad eşleşmesi
ESKİ.kategoriler             -> categories                      Hiyerarşi korunacak (parent_id)
ESKİ.markalar                -> brands                          Ad normalizasyonu gerekli
ESKİ.kdv_oranlari            -> tax_profiles                    %0, %1, %10, %20 profilleri
ESKİ.odeme_tipleri           -> payment_types                   Nakit, Kredi Kartı, vb.
```

### 3.2 Tedarikçiler

```
Kaynak                          Hedef Tablo                      Notlar
─────────────────────────────── ──────────────────────────────── ─────────────────────────
ESKİ.tedarikciler            -> suppliers                        VKN/TCKN doğrulaması
ESKİ.tedarikci_adresler      -> supplier_addresses               Adres normalizasyonu
ESKİ.tedarikci_iletisim      -> supplier_contacts                Tel format: +90XXXXXXXXXX
ESKİ.tedarikci_banka         -> supplier_bank_accounts           IBAN doğrulaması
```

### 3.3 Ürünler

```
Kaynak                          Hedef Tablo                      Notlar
─────────────────────────────── ──────────────────────────────── ─────────────────────────
ESKİ.urunler                 -> products                         SKU benzersizliği kontrol
ESKİ.barkodlar               -> product_barcodes                 EAN-13 format doğrulama
ESKİ.urun_varyantlari        -> product_variants                 Renk/beden kombinasyonları
ESKİ.urun_resimleri          -> product_images                   Dosya taşıma ayrıca yapılacak
ESKİ.urun_kategorileri       -> product_categories               Çoklu kategori desteği
ESKİ.urun_tedarikcileri      -> product_suppliers                Ana tedarikçi işaretleme
```

### 3.4 Müşteriler

```
Kaynak                          Hedef Tablo                      Notlar
─────────────────────────────── ──────────────────────────────── ─────────────────────────
ESKİ.musteriler              -> customers                        TCKN/VKN benzersizlik
ESKİ.musteri_kartlari        -> customer_cards                   Kart no benzersizlik
ESKİ.musteri_adresler        -> customer_addresses               Il/ilçe normalizasyonu
ESKİ.musteri_puanlar         -> customer_loyalty_points          Puan bakiyesi doğrulama
```

### 3.5 Depo/Mağaza Yapısı

```
Kaynak                          Hedef Tablo                      Notlar
─────────────────────────────── ──────────────────────────────── ─────────────────────────
ESKİ.depolar                 -> warehouses                       Tip: merkez_depo
ESKİ.magazalar               -> stores                           Tip: magaza
ESKİ.kasa_tanimlari          -> pos_terminals                    Her mağazadaki kasa sayısı
ESKİ.magaza_calisanlari      -> store_employees                  Yetki rolleri eşleştirmesi
```

### 3.6 Stok ve Fiyat

```
Kaynak                          Hedef Tablo                      Notlar
─────────────────────────────── ──────────────────────────────── ─────────────────────────
ESKİ.stok_bakiyeleri         -> stock_balances                   Sayım tarihi kayıt edilecek
ESKİ.fiyat_listeleri         -> price_lists                      Geçerlilik tarihleri
ESKİ.fiyat_satirlari         -> price_list_items                 KDV dahil/hariç dönüşümü
```

### 3.7 Cari Hesaplar

```
Kaynak                          Hedef Tablo                      Notlar
─────────────────────────────── ──────────────────────────────── ─────────────────────────
ESKİ.cari_bakiyeler          -> account_balances                 Borç/alacak bakiyesi
                                                                  Açılış fişi oluşturulacak
```

---

## 4. Migrasyon Sırası (Bağımlılık Sırasına Göre)

### 4.1 Bağımlılık Diyagramı

```
Adım 1: Referans Veriler (bağımsız)
  |
  ├── units (birimler)
  ├── categories (kategoriler - kendi içinde hiyerarşik)
  ├── brands (markalar)
  ├── tax_profiles (vergi profilleri)
  └── payment_types (ödeme tipleri)

Adım 2: Tedarikçiler (bağımsız)
  |
  ├── suppliers
  ├── supplier_addresses
  ├── supplier_contacts
  └── supplier_bank_accounts

Adım 3: Ürünler (birim, kategori, marka, vergi profiline bağımlı)
  |
  ├── products              -> units, categories, brands, tax_profiles
  ├── product_barcodes      -> products
  ├── product_variants      -> products
  ├── product_images        -> products
  ├── product_categories    -> products, categories
  └── product_suppliers     -> products, suppliers

Adım 4: Müşteriler (bağımsız)
  |
  ├── customers
  ├── customer_cards        -> customers
  ├── customer_addresses    -> customers
  └── customer_loyalty_points -> customers

Adım 5: Depo/Mağaza Yapısı (bağımsız)
  |
  ├── warehouses
  ├── stores
  ├── pos_terminals         -> stores
  └── store_employees       -> stores

Adım 6: Stok Açılış Bakiyeleri (ürün + depo/mağazaya bağımlı)
  |
  └── stock_balances        -> products, warehouses/stores

Adım 7: Fiyat Listeleri (ürüne bağımlı)
  |
  ├── price_lists
  └── price_list_items      -> price_lists, products

Adım 8: Cari Hesap Açılış Bakiyeleri (tedarikçi + müşteriye bağımlı)
  |
  └── account_balances      -> suppliers, customers
```

### 4.2 Her Adım Detayı

#### Adım 1: Referans Veriler

```sql
-- Örnek migrasyon sırası
BEGIN;
  INSERT INTO units SELECT ... FROM migration_staging.birimler;
  INSERT INTO categories SELECT ... FROM migration_staging.kategoriler ORDER BY level ASC;
  INSERT INTO brands SELECT ... FROM migration_staging.markalar;
  INSERT INTO tax_profiles SELECT ... FROM migration_staging.kdv_oranlari;
  INSERT INTO payment_types SELECT ... FROM migration_staging.odeme_tipleri;
COMMIT;
```

**Dikkat noktaları:**
- Kategorilerde hiyerarşi sırası korunmalı (üst kategori önce, alt kategori sonra)
- Birim kodları standartlaştırılmalı (KG, AD, LT, MT, vb.)

#### Adım 2: Tedarikçiler

**Dikkat noktaları:**
- VKN (Vergi Kimlik Numarası) 10 haneli, TCKN 11 haneli olmalı
- Telefon numaraları `+90` ile başlayacak şekilde normalize edilmeli
- IBAN formatı: TR + 2 kontrol + 5 banka kodu + 17 hesap no = toplam 26 karakter

#### Adım 3: Ürünler + Barkodlar + Varyantlar

**Dikkat noktaları:**
- SKU benzersizliği mutlaka kontrol edilmeli
- Barkod formatı: EAN-13 (13 hane) veya dahili barkod (2 ile başlayan)
- Tartılı ürün barkodları: `2XXXXXCCCCCCC` formatı (X: ürün kodu, C: ağırlık/fiyat)
- Varyant kombinasyonları: Her ürün-renk-beden kombinasyonu için ayrı barkod

#### Adım 4: Müşteriler + Kartlar

**Dikkat noktaları:**
- KVKK uyumluluğu: Açık rıza olmayan müşteri verileri taşınmamalı
- Müşteri kart numarası benzersiz olmalı
- Puan bakiyeleri doğrulanmalı

#### Adım 5: Depo/Mağaza Yapısı

**Dikkat noktaları:**
- Merkez depo tipi: `MERKEZ_DEPO`
- Mağaza tipi: `MAGAZA`
- Her mağazanın benzersiz kodu olmalı (MAG-001 .. MAG-012)

#### Adım 6: Stok Açılış Bakiyeleri

**Dikkat noktaları:**
- Migrasyon öncesi mağazalarda fiziksel sayım yapılması önerilir
- Negatif stok bakiyesi taşınmamalı (sıfıra çekilmeli)
- Stok birimi ile ürün birimi uyumu kontrol edilmeli
- Açılış hareketi tipi: `MIGRASYON_ACILIS`

#### Adım 7: Fiyat Listeleri

**Dikkat noktaları:**
- KDV dahil/hariç fiyat tutarlılığı
- Geçerlilik tarihleri kontrol edilmeli (süresi geçmiş fiyatlar taşınmamalı)
- En az bir aktif fiyat listesi olmalı

#### Adım 8: Cari Hesap Açılış Bakiyeleri

**Dikkat noktaları:**
- Borç ve alacak bakiyeleri ayrı ayrı doğrulanmalı
- Açılış fişi oluşturularak kayıt altına alınmalı
- Dövizli bakiyeler varsa kur bilgisi ile birlikte taşınmalı

---

## 5. Veri Temizleme Kuralları

### 5.1 Duplikasyon Tespiti ve Çözümü

| Veri Tipi | Duplikasyon Kriteri | Çözüm |
|-----------|-------------------|-------|
| Ürünler | Aynı SKU | Birleştir (merge), en güncel kaydı kullan |
| Barkodlar | Aynı barkod numarası | Birden fazla ürüne atanmışsa manuel inceleme |
| Müşteriler | Aynı TCKN/VKN | Birleştir, tüm ilişkili kayıtları güncelle |
| Tedarikçiler | Aynı VKN | Birleştir, cari bakiyeleri topla |
| Kategoriler | Aynı isim farklı ID | Manuel eşleştirme tablosu |

### 5.2 Format Dönüşüm Kuralları

```
Telefon Numarası:
  Kaynak: "05321234567", "(532) 123 45 67", "532-123-4567"
  Hedef:  "+905321234567"

TCKN:
  Kaynak: "12345678901", "123 456 789 01"
  Hedef:  "12345678901" (11 haneli, başta sıfır olabilir)

VKN:
  Kaynak: "1234567890", "123-456-7890"
  Hedef:  "1234567890" (10 haneli)

IBAN:
  Kaynak: "TR12 3456 7890 1234 5678 9012 34", "TR123456789012345678901234"
  Hedef:  "TR12345678901234567890123456" (boşluksuz, 26 karakter)

Tarih:
  Kaynak: "25/03/2026", "2026-03-25", "25.03.2026"
  Hedef:  "2026-03-25T00:00:00Z" (ISO 8601, UTC)

Para Birimi:
  Kaynak: "1.234,56", "1234.56", "1234,56 TL"
  Hedef:  1234.56 (decimal, kuruş hassasiyetinde)

Barkod:
  Kaynak: "869 1234 56789 0", "8691234567890"
  Hedef:  "8691234567890" (13 haneli, boşluksuz)
```

### 5.3 Eksik Veri Yönetimi

| Alan | Eksiklik Durumu | Çözüm |
|------|----------------|-------|
| Ürün kategorisi | Kategori atanmamış | "Genel" kategorisine ata |
| Ürün birimi | Birim belirtilmemiş | "AD" (Adet) olarak varsayılan |
| Ürün vergi profili | KDV oranı yok | Ürün grubuna göre varsayılan KDV |
| Müşteri telefonu | Telefon boş | Boş bırak (zorunlu değil) |
| Müşteri adresi | Adres eksik | Boş bırak, sonradan tamamlansın |
| Tedarikçi IBAN | IBAN yok | Boş bırak, ödeme öncesi tamamlanmalı |
| Ürün fiyatı | Fiyat 0 veya boş | Uyarı listesine ekle, manuel düzeltme |
| Stok miktarı | Negatif değer | Sıfıra çek, uyarı listesine ekle |

### 5.4 Karakter ve Encoding Kuralları

- Kaynak encoding: Windows-1254 (Türkçe) veya UTF-8
- Hedef encoding: UTF-8
- Türkçe karakter dönüşümü kontrol: I/İ, ı/i, Ö/ö, Ü/ü, Ç/ç, Ş/ş, Ğ/ğ
- Büyük/küçük harf dönüşümü: `ToUpperInvariant()` yerine `ToUpper(new CultureInfo("tr-TR"))` kullanılmalı

---

## 6. Doğrulama Prosedürü

### 6.1 Kayıt Sayısı Kontrolü

Her migrasyon adımı sonrası otomatik kontrol scripti çalıştırılacaktır:

```sql
-- Kayıt sayısı karşılaştırma raporu
SELECT
    'units' AS tablo,
    (SELECT COUNT(*) FROM migration_staging.birimler) AS kaynak_sayi,
    (SELECT COUNT(*) FROM units) AS hedef_sayi,
    (SELECT COUNT(*) FROM migration_staging.birimler) - (SELECT COUNT(*) FROM units) AS fark
UNION ALL
SELECT
    'categories',
    (SELECT COUNT(*) FROM migration_staging.kategoriler),
    (SELECT COUNT(*) FROM categories),
    (SELECT COUNT(*) FROM migration_staging.kategoriler) - (SELECT COUNT(*) FROM categories)
UNION ALL
SELECT
    'products',
    (SELECT COUNT(*) FROM migration_staging.urunler),
    (SELECT COUNT(*) FROM products),
    (SELECT COUNT(*) FROM migration_staging.urunler) - (SELECT COUNT(*) FROM products)
-- ... diğer tablolar
;
```

**Kabul kriterleri:**
- Fark = 0 -> Başarılı
- Fark > 0 -> Kaynak fazla (filtrelenen/temizlenen kayıtlar belgelenmeli)
- Fark < 0 -> Hedef fazla (olmamalı, hata durumu)

### 6.2 Toplam Tutarlar Kontrolü

```sql
-- Stok bakiye toplamları karşılaştırması
SELECT
    w.name AS lokasyon,
    SUM(sb.quantity) AS toplam_stok_miktari,
    SUM(sb.quantity * p.cost_price) AS toplam_stok_maliyeti
FROM stock_balances sb
JOIN products p ON p.id = sb.product_id
JOIN warehouses w ON w.id = sb.warehouse_id
GROUP BY w.name;

-- Cari hesap bakiye toplamları
SELECT
    'Tedarikçi Borç' AS tip,
    SUM(CASE WHEN balance > 0 THEN balance ELSE 0 END) AS toplam
FROM account_balances WHERE account_type = 'SUPPLIER'
UNION ALL
SELECT
    'Tedarikçi Alacak',
    SUM(CASE WHEN balance < 0 THEN ABS(balance) ELSE 0 END)
FROM account_balances WHERE account_type = 'SUPPLIER';
```

### 6.3 Referans Bütünlük Kontrolü

```sql
-- Ürünlerin geçersiz referansları
SELECT 'Geçersiz kategori' AS sorun, COUNT(*) AS sayi
FROM products p
WHERE p.category_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM categories c WHERE c.id = p.category_id)
UNION ALL
SELECT 'Geçersiz marka', COUNT(*)
FROM products p
WHERE p.brand_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM brands b WHERE b.id = p.brand_id)
UNION ALL
SELECT 'Geçersiz birim', COUNT(*)
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM units u WHERE u.id = p.unit_id)
UNION ALL
SELECT 'Geçersiz vergi profili', COUNT(*)
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM tax_profiles t WHERE t.id = p.tax_profile_id)
UNION ALL
SELECT 'Stok - geçersiz ürün', COUNT(*)
FROM stock_balances sb
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.id = sb.product_id)
UNION ALL
SELECT 'Stok - geçersiz depo', COUNT(*)
FROM stock_balances sb
WHERE NOT EXISTS (SELECT 1 FROM warehouses w WHERE w.id = sb.warehouse_id);
```

**Kabul kriteri:** Tüm satırlarda `sayi = 0` olmalı.

### 6.4 Örnek Veri Doğrulama

Her tablodan rastgele seçilen kayıtlar kaynak ile karşılaştırılacaktır:

1. **Otomatik doğrulama:** Her tablodan rastgele 100 kayıt seçilip kaynak ile alan alan karşılaştırılır
2. **Manuel doğrulama:** İş birimi tarafından kritik kayıtlar kontrol edilir
   - En çok satan 50 ürün
   - En yüksek bakiyeli 20 tedarikçi
   - En aktif 30 müşteri
   - Her mağazanın stok toplamı

```
Doğrulama Raporu Formatı:
┌─────────────────────┬──────────┬──────────┬────────┐
│ Kontrol             │ Kaynak   │ Hedef    │ Sonuç  │
├─────────────────────┼──────────┼──────────┼────────┤
│ Toplam ürün sayısı  │ 15.234   │ 15.234   │ OK     │
│ Toplam barkod       │ 20.112   │ 20.112   │ OK     │
│ Toplam müşteri      │ 49.876   │ 49.850   │ UYARI  │
│ Stok değeri (TL)    │ 2.5M     │ 2.5M     │ OK     │
│ Tedarikçi bakiye    │ 450K     │ 450K     │ OK     │
└─────────────────────┴──────────┴──────────┴────────┘
```

---

## 7. Rollback Planı

### 7.1 Rollback Seviyeleri

| Seviye | Durum | Aksiyon |
|--------|-------|---------|
| **Seviye 1** | Belirli bir tablo hatalı | O tabloyu TRUNCATE edip tekrar migre et |
| **Seviye 2** | Birden fazla tablo hatalı | İlgili adımdan itibaren tekrar başla |
| **Seviye 3** | Tüm migrasyon hatalı | Tam rollback, veritabanını sıfırdan oluştur |
| **Seviye 4** | Go-live sonrası kritik hata | Eski sisteme geri dön |

### 7.2 Rollback Öncesi Yedekleme

```bash
# Migrasyon öncesi tam yedek
pg_dump -h localhost -U erp_admin -d market_erp -F c -f /backup/pre_migration_$(date +%Y%m%d_%H%M%S).dump

# Her adım öncesi artımlı yedek
pg_dump -h localhost -U erp_admin -d market_erp -t <tablo_adi> -F c -f /backup/step_N_$(date +%Y%m%d).dump
```

### 7.3 Tam Rollback Prosedürü

```bash
# 1. Uygulamayı durdur
docker-compose down

# 2. Veritabanını sıfırla
psql -h localhost -U erp_admin -c "DROP DATABASE market_erp;"
psql -h localhost -U erp_admin -c "CREATE DATABASE market_erp;"

# 3. Yedekten geri yükle
pg_restore -h localhost -U erp_admin -d market_erp /backup/pre_migration_XXXXXXXX.dump

# 4. Uygulamayı başlat
docker-compose up -d
```

### 7.4 Go-Live Sonrası Rollback (Eski Sisteme Dönüş)

- Eski sistem go-live tarihinden itibaren **minimum 2 hafta** çalışır durumda tutulacak
- Rollback kararı proje yönetim kurulu tarafından verilir
- Rollback süresi: maksimum 4 saat
- Yeni sistemde girilen veriler eski sisteme manuel aktarılacak (bu nedenle paralel çalışma dönemi kritik)

---

## 8. Go-Live Checklist

### 8.1 Migrasyon Öncesi (D-7 Gün)

- [ ] Tüm migrasyon scriptleri test ortamında en az 2 kez başarıyla çalıştırıldı
- [ ] Doğrulama raporları onaylandı
- [ ] Rollback prosedürü test edildi
- [ ] İş birimi temsilcileri bilgilendirildi
- [ ] Mağaza personeli eğitimi tamamlandı
- [ ] Kaynak sistem veritabanı yedeği alındı
- [ ] Hedef sistem veritabanı yedeği alındı
- [ ] Teknik ekip nöbet planı oluşturuldu

### 8.2 Migrasyon Günü (D-Day)

- [ ] Kaynak sistemde veri girişi durduruldu (freeze)
- [ ] Son kaynak veri dışa aktarımı yapıldı
- [ ] Hedef veritabanı temizlendi (önceki test verileri)
- [ ] Migrasyon scriptleri sırayla çalıştırıldı
- [ ] Her adım sonrası kayıt sayısı kontrolü yapıldı
- [ ] Toplam tutarlar kontrolü yapıldı
- [ ] Referans bütünlük kontrolü yapıldı
- [ ] Örnek veri doğrulaması (iş birimi) tamamlandı
- [ ] POS terminallerinde test satış yapıldı
- [ ] Admin panelden raporlar kontrol edildi
- [ ] Stok sorguları doğrulandı
- [ ] Fiyat kontrolleri yapıldı

### 8.3 Go-Live Sonrası (D+1 ... D+7)

- [ ] Tüm mağazalardan ilk gerçek satışlar başarıyla tamamlandı
- [ ] Gün sonu kapanış raporu doğru çalışıyor
- [ ] Stok hareketleri doğru kaydediliyor
- [ ] Tedarikçi siparişleri oluşturulabiliyor
- [ ] Müşteri kartı okutma/puan işlemleri çalışıyor
- [ ] Performans metrikleri kabul edilebilir seviyede
- [ ] Kritik hata sayısı: 0
- [ ] Yüksek öncelikli hata sayısı: <5

---

## 9. Paralel Çalışma Dönemi

### 9.1 Süre ve Kapsam

| Mağaza Grubu | Paralel Çalışma Başlangıcı | Paralel Çalışma Süresi | Eski Sistem Kapatma |
|-------------|---------------------------|----------------------|-------------------|
| Pilot (1 mağaza) | Hafta 8 | 2 hafta | Hafta 10 |
| Grup 2 (5 mağaza) | Hafta 10 | 1 hafta | Hafta 11 |
| Grup 3 (6 mağaza) | Hafta 11 | 1 hafta | Hafta 12 |

### 9.2 Paralel Çalışma Kuralları

1. **Birincil sistem:** Yeni sistem (tüm satışlar burada yapılır)
2. **İkincil sistem:** Eski sistem (salt okunur, sadece karşılaştırma için)
3. **Günlük karşılaştırma:** Her gün sonu aşağıdaki metrikler karşılaştırılır:
   - Günlük toplam satış tutarı
   - Satış adedi
   - Stok bakiyeleri (kritik ürünler)
   - Kasa kapanış tutarları

### 9.3 Paralel Çalışma Sırasında Karar Kriterleri

```
Yeni sisteme devam et (eski sistemi kapat):
  - 3 ardışık gün sapma < %0.1
  - Kritik hata sayısı: 0
  - Kullanıcı memnuniyet anketi > %80

Eski sisteme geri dön:
  - Satış kaybına neden olan hata
  - Veri bütünlüğü ihlali
  - Performans SLA'nın sürekli altında kalma
  - Kullanıcıların iş yapamaz duruma gelmesi
```

### 9.4 Eski Sistem Kapatma Sonrası

- Eski sistem veritabanı arşivlenir (salt okunur erişim, 5 yıl saklama)
- Geçmiş raporlara erişim için basit bir rapor arayüzü korunur
- Eski sistem sunucuları 1 ay sonra kapatılır
- Tüm migrasyon belgeleri arşivlenir
