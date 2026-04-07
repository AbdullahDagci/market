# 314 - Yasal Uyumluluk ve Mevzuat Gereksinimleri

> **Proje:** Market Zinciri ERP + POS Sistemi
> **Kapsam:** 1 Merkez Depo + 14 Mağaza
> **Teknoloji:** ASP.NET Core 8, PostgreSQL, Redis, Docker, Nginx
> **Ülke:** Türkiye
> **Son Güncelleme:** 2026-03-25

---

## 1. e-Fatura / e-Arşiv Fatura Entegrasyonu

### 1.1 GİB (Gelir İdaresi Başkanlığı) Entegrasyon Gereksinimleri

#### Gereksinim

Türkiye'de belirli ciro eşiğini aşan işletmeler e-fatura ve e-arşiv fatura düzenleme zorunluluğuna tabidir. Market zinciri olarak tüm B2B ve B2C satış işlemleri için GİB sistemleri ile entegrasyon sağlanmalıdır. 213 sayılı VUK ve ilgili tebliğler kapsamında elektronik belge düzenleme, iletme ve saklama yükümlülükleri eksiksiz karşılanmalıdır.

#### Uygulama Detayı

**Zorunluluk Kapsamı:**

| Fatura Türü | Muhatap | Koşul | Açıklama |
|-------------|---------|-------|----------|
| **e-Fatura** | e-Fatura mükellefi olan firmalar | B2B satışlar | GİB üzerinden gönderim/alım |
| **e-Arşiv Fatura** | e-Fatura mükellefi olmayan firmalar ve bireysel müşteriler | B2C ve B2B | Elektronik ortamda oluşturulur, müşteriye iletilir |

**GİB Entegrasyon Adımları:**

```
1. GİB e-Fatura başvurusu (https://portal.efatura.gov.tr)
2. Mali mühür sertifikası temini (TÜBİTAK Kamu SM veya e-Güven)
3. Test ortamında (efatura-test.gib.gov.tr) entegrasyon testleri
4. GİB onayı alındıktan sonra canlı ortama geçiş
5. Entegratör sözleşmesi (özel entegratör seçildiyse)
6. e-Arşiv fatura uygulamasına geçiş
```

**Sistem Gereksinimleri:**

| Gereksinim | Açıklama |
|------------|----------|
| Mali mühür (e-imza) | XAdES-BES formatında dijital imza |
| Sertifika yönetimi | Sertifika yenileme takibi (2 yıllık) |
| UBL-TR XML | Versiyon 1.2.1, GİB Schematron kurallarına uygun |
| Fatura numarası | GİB formatında: ABC2026000000001 (3 harf + yıl + 9 basamak) |
| Saklama | 10 yıl zorunlu arşivleme (VUK md.253) |
| Zaman damgası | e-Faturada zaman damgası zorunlu |

#### API / Entegrasyon Notları

**GİB Web Servisleri:**

| Servis | URL (Test) | Protokol |
|--------|-----------|----------|
| e-Fatura Gönderim | `https://efabortaltest.gib.gov.tr/EFaturaOIB` | SOAP (WSDL) |
| e-Fatura Sorgulama | `https://efabortaltest.gib.gov.tr/EFaturaOIB` | SOAP |
| e-Arşiv Portal | `https://earsivportaltest.efatura.gov.tr` | REST |
| Mükellef Sorgulama | `https://mersis.gtb.gov.tr` | REST |

**ASP.NET Core Entegrasyon Arayüzü:**

```csharp
public interface IEInvoiceService
{
    // e-Fatura İşlemleri
    Task<InvoiceResult> SendEInvoiceAsync(EInvoice invoice);
    Task<InvoiceResult> SendEArchiveAsync(EArchiveInvoice invoice);
    Task<InvoiceStatus> CheckStatusAsync(string uuid);
    Task<List<EInvoice>> GetIncomingInvoicesAsync(DateTime from, DateTime to);
    Task<byte[]> GetInvoicePdfAsync(string uuid);
    Task<bool> CancelInvoiceAsync(string uuid, string reason);

    // Mükellef Sorgulama
    Task<bool> IsEInvoiceTaxpayerAsync(string vkn);
    Task<TaxpayerInfo> GetTaxpayerInfoAsync(string vkn);
}
```

#### Kontrol Listesi

- [ ] GİB e-Fatura başvurusu yapıldı ve onaylandı
- [ ] Mali mühür sertifikası temin edildi ve yüklendi
- [ ] Sertifika yenileme takvimi oluşturuldu (son kullanma -60 gün uyarısı)
- [ ] Test ortamında gönderim/alım testleri başarılı
- [ ] Fatura numarası seri yönetimi (ABC serisi) implementasyonu tamamlandı
- [ ] 10 yıllık arşivleme altyapısı hazır
- [ ] GİB Schematron doğrulama kuralları entegre edildi

---

### 1.2 UBL-TR Format

#### Gereksinim

Türkiye'deki e-fatura sistemi UBL (Universal Business Language) 2.1 standardının Türkiye uyarlaması olan UBL-TR 1.2.1 formatını kullanır. Tüm faturalar bu formata uygun XML olarak oluşturulmalı, imzalanmalı ve doğrulanmalıdır.

#### Uygulama Detayı

**UBL-TR Fatura XML Ana Yapısı:**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">

  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>TR1.2.1</cbc:CustomizationID>
  <cbc:ProfileID>TICARIFATURA</cbc:ProfileID>
  <cbc:ID>MRK2026000000001</cbc:ID>
  <cbc:CopyIndicator>false</cbc:CopyIndicator>
  <cbc:IssueDate>2026-03-25</cbc:IssueDate>
  <cbc:IssueTime>14:30:00</cbc:IssueTime>
  <cbc:InvoiceTypeCode>SATIS</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>TRY</cbc:DocumentCurrencyCode>
  <cbc:LineCountNumeric>3</cbc:LineCountNumeric>

  <!-- Dijital İmza Referansı -->
  <cac:Signature>
    <cbc:ID>SignatureId</cbc:ID>
    <cac:SignatoryParty>
      <cac:PartyIdentification>
        <cbc:ID schemeID="VKN">1234567890</cbc:ID>
      </cac:PartyIdentification>
    </cac:SignatoryParty>
    <cac:DigitalSignatureAttachment>
      <cac:ExternalReference>
        <cbc:URI>#Signature</cbc:URI>
      </cac:ExternalReference>
    </cac:DigitalSignatureAttachment>
  </cac:Signature>

  <!-- Satıcı Bilgileri -->
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyIdentification>
        <cbc:ID schemeID="VKN">1234567890</cbc:ID>
      </cac:PartyIdentification>
      <cac:PartyName>
        <cbc:Name>Market Zinciri A.S.</cbc:Name>
      </cac:PartyName>
      <cac:PostalAddress>
        <cbc:CitySubdivisionName>Cankaya</cbc:CitySubdivisionName>
        <cbc:CityName>Ankara</cbc:CityName>
        <cac:Country>
          <cbc:Name>Turkiye</cbc:Name>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cac:TaxScheme>
          <cbc:Name>Cankaya VD</cbc:Name>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>

  <!-- KDV Toplami -->
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="TRY">180.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="TRY">900.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="TRY">180.00</cbc:TaxAmount>
      <cbc:Percent>20</cbc:Percent>
      <cac:TaxCategory>
        <cac:TaxScheme>
          <cbc:Name>KDV</cbc:Name>
          <cbc:TaxTypeCode>0015</cbc:TaxTypeCode>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>

  <!-- Fatura Kalemi -->
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="NIU">10</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="TRY">900.00</cbc:LineExtensionAmount>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="TRY">180.00</cbc:TaxAmount>
    </cac:TaxTotal>
    <cac:Item>
      <cbc:Name>Aycicek Yagi 5L</cbc:Name>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="TRY">90.00</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
</Invoice>
```

**Fatura Profil Turleri:**

| Profil | Kod | Kullanim |
|--------|-----|----------|
| Temel Fatura | TEMELFATURA | Kabul/red akisi olmayan |
| Ticari Fatura | TICARIFATURA | Ticari kabul/red akisli |
| e-Arsiv | EARSIVFATURA | Bireysel musteriler (B2C) |
| Iade Fatura | IADE | Iade islemleri |
| Istisna Fatura | ISTISNA | KDV istisna kapsaminda |
| Ozel Matrah | OZELMATRAH | Ozel matrah uygulamasi |

#### API / Entegrasyon Notlari

```csharp
public class UblTrInvoiceBuilder
{
    public XmlDocument BuildInvoice(SaleTransaction sale, InvoiceProfile profile)
    {
        var doc = new XmlDocument();

        // 1. Fatura baslik bilgileri (ID, tarih, profil)
        // 2. Satici/Alici bilgileri (VKN, unvan, adres)
        // 3. Kalem detaylari (urun, miktar, fiyat)
        // 4. KDV hesaplamalari (oran bazli TaxSubtotal)
        // 5. Toplam tutarlar (LegalMonetaryTotal)
        // 6. UBL-TR sema dogrulama
        // 7. Mali muhur ile XAdES-BES imzalama

        return SignWithMaliMuhur(doc);
    }

    public ValidationResult ValidateUblTr(XmlDocument invoice)
    {
        var results = new List<ValidationError>();

        // 1. XSD sema dogrulama (UBL-TR 1.2.1 semalari)
        results.AddRange(ValidateAgainstXsd(invoice));

        // 2. GIB Schematron kurallari kontrolu
        results.AddRange(ValidateSchematronRules(invoice));

        // 3. Is kurallari dogrulama (zorunlu alanlar, tutarlar)
        results.AddRange(ValidateBusinessRules(invoice));

        return new ValidationResult(results);
    }
}
```

#### Kontrol Listesi

- [ ] UBL-TR 1.2.1 sema dosyalari projeye dahil edildi
- [ ] XML olusturma servisi implementasyonu tamamlandi
- [ ] GIB Schematron dogrulama kurallari entegre edildi
- [ ] Tum fatura profilleri (TEMEL, TICARI, EARSIV, IADE) destekleniyor
- [ ] XAdES-BES dijital imzalama calisiyor
- [ ] XSLT ile goruntulenebilir fatura (HTML/PDF) donusumu yapiliyor
- [ ] Birim kodlari (unitCode) GIB listesine uygun

---

### 1.3 Entegrator Secimi (Ozel Entegrator vs GIB Portal)

#### Gereksinim

e-Fatura gonderimi icin GIB'e dogrudan entegrasyon veya ozel entegrator kullanimi arasinda secim yapilmasi. Her iki yontemin avantaj ve dezavantajlari degerlendirilmelidir.

#### Uygulama Detayi

**Karsilastirma Tablosu:**

| Kriter | GIB Dogrudan Entegrasyon | Ozel Entegrator |
|--------|--------------------------|-----------------|
| **Maliyet** | Dusuk (sadece mali muhur) | Orta (aylik/islem basi ucret) |
| **Gelistirme Suresi** | Uzun (6-8 hafta, SOAP) | Kisa (2-3 hafta, REST API) |
| **Bakim Yuku** | Yuksek (GIB degisikliklerini takip) | Dusuk (entegrator gunceller) |
| **Teknik Destek** | Sinirli (GIB cagri merkezi) | 7/24 teknik destek |
| **Esneklik** | Tam kontrol | Entegrator API'sine bagimli |
| **Olceklenebilirlik** | Sinirli | Yuksek |
| **Ek Ozellikler** | Yok | PDF olusturma, arsivleme, raporlama |
| **Uyumluluk Takibi** | Kendiniz | Entegrator yapar |

**Oneri:** 12 magazali market zinciri icin **ozel entegrator** kullanimi onerilir. Gerekce: Gelistirme suresi kisa, bakim yuku dusuk, 7/24 destek mevcut.

**Degerlendirilen Entegratorler:**

| Entegrator | API Turu | Ozellikler | Fiyatlandirma |
|------------|---------|------------|---------------|
| Foriba (Sovos) | REST | Genis API, arsivleme | Islem bazli |
| Logo (Izibiz) | REST + SOAP | ERP entegrasyonu | Paket |
| Uyumsoft | REST | Kolay entegrasyon | Islem bazli |
| QNB e-Fatura | REST | Banka entegrasyonu | Paket |

#### API / Entegrasyon Notlari

```csharp
// Entegrator soyutlama katmani - marka bagimsiz calisma
public interface IInvoiceIntegrator
{
    Task<SendResult> SendInvoiceAsync(UblInvoice invoice);
    Task<InvoiceStatus> GetStatusAsync(string uuid);
    Task<List<InvoiceEnvelope>> GetInboxAsync(DateTime from, DateTime to);
    Task<byte[]> DownloadPdfAsync(string uuid);
    Task<bool> CancelInvoiceAsync(string uuid, string reason);
    Task<bool> IsEInvoiceTaxpayerAsync(string vkn);
}

// Foriba implementasyonu ornegi
public class ForibaIntegrator : IInvoiceIntegrator
{
    private readonly HttpClient _client;
    private readonly ForibaSettings _settings;

    public async Task<SendResult> SendInvoiceAsync(UblInvoice invoice)
    {
        var request = new
        {
            fileName = $"{invoice.Id}.xml",
            document = Convert.ToBase64String(invoice.XmlContent),
            documentType = invoice.Profile == "EARSIVFATURA"
                ? "E_ARCHIVE" : "E_INVOICE"
        };

        var response = await _client.PostAsJsonAsync(
            $"{_settings.BaseUrl}/einvoice/send", request);
        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<SendResult>();
    }
}

// DI kaydi - entegrator degistirme kolayligi
services.AddScoped<IInvoiceIntegrator, ForibaIntegrator>();
// Entegrator degisirse sadece bu satir guncellenir:
// services.AddScoped<IInvoiceIntegrator, UyumsoftIntegrator>();
```

#### Kontrol Listesi

- [ ] Entegrator secimi yapildi ve sozlesme imzalandi
- [ ] Entegrator API dokumantasyonu incelendi
- [ ] Test hesabi acildi ve baglanti test edildi
- [ ] Soyutlama katmani (IInvoiceIntegrator) ile entegrator bagimsizligi saglandi
- [ ] Entegrator SLA'si degerlendirildi (%99.9 uptime)
- [ ] Entegrator fiyatlandirma modeli (islem basi vs paket) belirlendi

---

### 1.4 e-Fatura Gonderme / Alma Akisi

#### Gereksinim

B2B satislarda tedarikcilere e-fatura gonderimi ve tedarikci/is ortaklarindan gelen e-faturalarin alinmasi, islenmesi ve muhasebe sistemine aktarilmasi.

#### Uygulama Detayi

**e-Fatura Gonderme Akisi:**

```
Satis Tamamlandi (B2B)
    |
    v
Alici e-Fatura mukellefi mi? -- Hayir --> e-Arsiv Fatura (Bolum 1.5)
    |
    Evet
    v
UBL-TR XML olustur
    |
    v
Sema + Schematron dogrulama
    |
    v
Mali muhur ile imzala
    |
    v
Outbox tablosuna yaz (transactional outbox pattern)
    |
    v
Background service: Entegrator API'sine gonder
    |
    v
GIB'e iletildi (UUID alindi)
    |
    v
Durum takibi basla (polling veya webhook)
    |
    +-> KABUL --> Muhasebe kaydi kesinlestir
    +-> RED --> Iade/duzeltme sureci baslat, kullaniciyi bilgilendir
    +-> ZAMAN ASIMI (8 gun) --> Otomatik kabul sayilir (Ticari Fatura)
```

**e-Fatura Alma Akisi:**

```
Entegrator inbox kontrol (her 15 dk - background service)
    |
    v
Yeni fatura var mi?
    |
    Evet
    v
UBL-TR XML parse et
    |
    v
Dogrulama (imza, sema, tutarlar)
    |
    v
Otomatik eslestirme (siparis numarasi / tedarikci)
    |
    +-> Eslesti --> Otomatik onay kuyruquna al
    +-> Eslesmedi --> Manuel inceleme kuyruquna al
    |
    v
Muhasebe kaydi olustur (yevmiye fisi)
    |
    v
Kabul/Red yaniti gonder (Ticari Fatura profili ise, 8 gun icinde)
```

**Veritabani Semasi:**

```sql
CREATE TABLE e_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number VARCHAR(20) NOT NULL UNIQUE,
    uuid VARCHAR(36) NOT NULL UNIQUE,           -- GIB UUID
    direction VARCHAR(10) NOT NULL,             -- 'OUTGOING' | 'INCOMING'
    profile VARCHAR(20) NOT NULL,               -- 'TEMELFATURA' | 'TICARIFATURA'
    invoice_type VARCHAR(10) NOT NULL,          -- 'SATIS' | 'IADE'
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    -- Durum: DRAFT, QUEUED, SENDING, SENT, DELIVERED, ACCEPTED, REJECTED, CANCELLED, ERROR
    sender_vkn VARCHAR(11) NOT NULL,
    sender_name VARCHAR(200) NOT NULL,
    receiver_vkn VARCHAR(11) NOT NULL,
    receiver_name VARCHAR(200) NOT NULL,
    issue_date DATE NOT NULL,
    total_amount DECIMAL(18,2) NOT NULL,        -- KDV haric
    tax_amount DECIMAL(18,2) NOT NULL,          -- KDV tutari
    payable_amount DECIMAL(18,2) NOT NULL,      -- KDV dahil toplam
    currency_code VARCHAR(3) DEFAULT 'TRY',
    xml_content TEXT,                            -- Orijinal UBL-TR XML
    pdf_content BYTEA,                           -- PDF goruntusu
    envelope_id VARCHAR(36),                     -- Zarf UUID
    sale_id UUID REFERENCES sales(id),
    purchase_order_id UUID,
    error_message TEXT,
    retry_count INT DEFAULT 0,
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    response_at TIMESTAMPTZ,
    response_type VARCHAR(10),                   -- 'KABUL' | 'RED'
    response_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_einvoices_status ON e_invoices(status);
CREATE INDEX idx_einvoices_direction ON e_invoices(direction);
CREATE INDEX idx_einvoices_date ON e_invoices(issue_date);
CREATE INDEX idx_einvoices_sender ON e_invoices(sender_vkn);
CREATE INDEX idx_einvoices_receiver ON e_invoices(receiver_vkn);

-- Outbox tablosu (transactional outbox pattern)
CREATE TABLE invoice_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES e_invoices(id),
    payload TEXT NOT NULL,                       -- Gonderilecek XML
    status VARCHAR(10) DEFAULT 'PENDING',       -- PENDING, PROCESSING, SENT, FAILED
    retry_count INT DEFAULT 0,
    max_retries INT DEFAULT 3,
    next_retry_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);
```

#### API / Entegrasyon Notlari

```csharp
// Gelen fatura kontrol servisi (Background Service)
public class IncomingInvoicePollingService : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var invoices = await _integrator.GetInboxAsync(
                    DateTime.UtcNow.AddHours(-1), DateTime.UtcNow);

                foreach (var invoice in invoices)
                {
                    await _invoiceProcessor.ProcessIncomingAsync(invoice);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Gelen fatura kontrol hatasi");
            }

            await Task.Delay(TimeSpan.FromMinutes(15), stoppingToken);
        }
    }
}

// Outbox isleyici (giden faturalar)
public class InvoiceOutboxProcessor : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            var pending = await _dbContext.InvoiceOutbox
                .Where(o => o.Status == "PENDING" || (o.Status == "FAILED" && o.RetryCount < o.MaxRetries && o.NextRetryAt <= DateTime.UtcNow))
                .OrderBy(o => o.CreatedAt)
                .Take(10)
                .ToListAsync(stoppingToken);

            foreach (var item in pending)
            {
                await ProcessOutboxItemAsync(item);
            }

            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);
        }
    }
}
```

#### Kontrol Listesi

- [ ] e-Fatura gonderme akisi (outbox pattern) implementasyonu tamamlandi
- [ ] e-Fatura alma ve isleme akisi implementasyonu tamamlandi
- [ ] Ticari fatura kabul/red akisi calisiyor (8 gun suresi)
- [ ] Gelen fatura otomatik eslestirme calisiyor
- [ ] Fatura durumu takip ve alarm mekanizmasi aktif
- [ ] Basarisiz gonderimler icin retry mekanizmasi aktif
- [ ] Muhasebe entegrasyonu (yevmiye fisi olusturma) calisiyor

---

### 1.5 e-Arsiv Fatura Olusturma (B2C Satislar)

#### Gereksinim

Bireysel musterilere (B2C) yapilan satislarda e-arsiv fatura duzenlenmesi. POS'tan yapilan perakende satislarda fatura limiti uzerindeki satislar icin e-arsiv fatura zorunludur; altindaki satislarda musteri talep ederse duzenlenir.

#### Uygulama Detayi

**e-Arsiv Fatura Kurallari:**

| Durum | Islem |
|-------|-------|
| Musteri TCKN/VKN bildirdi ve tutar >= fatura limiti | e-Arsiv fatura duzenle |
| Musteri TCKN/VKN bildirmedi ve tutar >= fatura limiti | 11111111111 TCKN ile e-Arsiv duzenle |
| Tutar < fatura limiti | Perakende satis fisi (OKC fisi) yeterli |
| Musteri fatura istedi (tutardan bagimsiz) | e-Arsiv fatura duzenle |
| Internet satisi (e-ticaret) | Her durumda e-Arsiv fatura zorunlu |

**POS Entegrasyonu:**

```csharp
public class EArchiveService
{
    public async Task<EArchiveResult> CreateFromPosAsync(PosSale sale)
    {
        // 1. Fatura zorunlulugu kontrolu
        var faturaLimit = await _parameterService.GetAsync<decimal>("FATURA_LIMIT");
        bool isRequired = sale.TotalAmount >= faturaLimit
                       || sale.CustomerRequestedInvoice
                       || sale.Channel == SaleChannel.Online;

        if (!isRequired)
            return EArchiveResult.NotRequired();

        // 2. Musteri bilgileri
        var customerIdentity = sale.CustomerTckn ?? "11111111111";

        // 3. e-Arsiv fatura olustur
        var invoice = new EArchiveInvoice
        {
            InvoiceNumber = await _sequenceService.GetNextAsync("EAR"),
            IssueDate = DateTime.Now,
            CustomerIdentity = customerIdentity,
            CustomerName = sale.CustomerName ?? "NIHAI TUKETICI",
            Lines = sale.Items.Select(i => new InvoiceLine
            {
                ProductName = i.ProductName,
                Quantity = i.Quantity,
                UnitCode = i.UnitCode,
                UnitPrice = i.UnitPrice,
                TaxRate = i.KdvRate,
                TaxAmount = i.KdvAmount,
                LineTotal = i.TotalAmount
            }).ToList(),
            PaymentType = MapPaymentType(sale.PaymentMethod),
            // Internet satisi ise ek bilgiler
            IsSaleViaInternet = sale.Channel == SaleChannel.Online,
            WebAddress = sale.Channel == SaleChannel.Online ? "https://market.com.tr" : null,
            SendMethod = sale.CustomerEmail != null
                ? EArchiveSendMethod.Email : EArchiveSendMethod.Paper
        };

        // 4. Entegratare gonder
        var result = await _integrator.SendEArchiveAsync(invoice);

        // 5. PDF olustur (musteriye iletilecek)
        var pdf = await _integrator.DownloadPdfAsync(result.Uuid);

        return new EArchiveResult
        {
            Success = true,
            Uuid = result.Uuid,
            InvoiceNumber = invoice.InvoiceNumber,
            PdfContent = pdf
        };
    }
}
```

**e-Arsiv Iletim Yontemleri:**

| Yontem | Kullanim | Uygulama |
|--------|---------|----------|
| E-posta | Musteri e-postasi varsa | SMTP ile PDF gonderimi |
| SMS | Musteri telefonu varsa | SMS ile PDF link |
| QR Kod | Magaza fisinde | QR ile PDF indirme linki |
| Kagit | Diger durumlar | POS yazicisindan cikti |

#### Kontrol Listesi

- [ ] e-Arsiv fatura olusturma servisi implementasyonu tamamlandi
- [ ] POS'tan e-arsiv fatura tetikleme akisi calisiyor
- [ ] Fatura limiti parametrik olarak yonetilebiliyor
- [ ] Toplu e-arsiv fatura gonderimi (gun sonu) calisiyor
- [ ] e-Arsiv faturalarin musteriye iletim yontemi (e-posta/SMS/QR) calisiyor
- [ ] Internet satisi icin zorunlu e-arsiv kontrolu aktif

---

### 1.6 Fatura Durumlari ve Hata Yonetimi

#### Gereksinim

Fatura yasam dongusunun eksiksiz takibi, hata durumlarinin yonetimi, otomatik tekrar deneme mekanizmalari ve kullaniciya acik hata bilgilendirmesi.

#### Uygulama Detayi

**Fatura Durum Makinesi:**

```
DRAFT --> VALIDATING --> SIGNING --> QUEUED --> SENDING --> SENT --> DELIVERED
                |            |          |          |                    |
                v            v          v          v              +--> ACCEPTED
            VALIDATION   SIGN_ERROR  QUEUE_    SEND_             |
            _ERROR                   ERROR     ERROR        +--> REJECTED
                |            |          |          |              |
                v            v          v          v              v
            MANUAL       MANUAL     RETRY     RETRY(3x)    CORRECTION
            _FIX         _FIX                     |         _REQUIRED
                                              FAILED
                                                  |
                                              MANUAL_REVIEW
```

**Hata Turleri ve Mudahale:**

| Hata Kodu | Aciklama | Otomatik Cozum | Manuel Mudahale |
|-----------|----------|----------------|----------------|
| GIB-1001 | Alici VKN bulunamadi | e-Arsiv'e yonlendir | Alici bilgisi guncelle |
| GIB-1002 | Sema dogrulama hatasi | - | XML icerigini duzelt |
| GIB-1003 | Mukerrer fatura numarasi | - | Fatura numarasi kontrol |
| GIB-1004 | Imza dogrulama hatasi | Yeniden imzala ve gonder | Sertifika kontrolu |
| GIB-1005 | Profil uyumsuzlugu | - | Profil tipini duzelt |
| INT-5001 | Entegrator baglanti hatasi | 3 kez tekrar dene (2,4,8 dk) | Entegratorle iletisim |
| INT-5002 | Timeout | 3 kez tekrar dene | Islem boyutunu kontrol et |
| INT-5003 | Rate limit asildi | Bekle ve tekrar dene | Entegrator limitini artir |

**Retry Mekanizmasi:**

```csharp
public class InvoiceRetryPolicy
{
    public static IAsyncPolicy<HttpResponseMessage> CreatePolicy()
    {
        return Policy<HttpResponseMessage>
            .Handle<HttpRequestException>()
            .OrResult(r => r.StatusCode == HttpStatusCode.ServiceUnavailable
                        || r.StatusCode == HttpStatusCode.GatewayTimeout)
            .WaitAndRetryAsync(
                retryCount: 3,
                sleepDurationProvider: attempt =>
                    TimeSpan.FromMinutes(Math.Pow(2, attempt)), // 2, 4, 8 dakika
                onRetry: (outcome, timeSpan, retryCount, context) =>
                {
                    Log.Warning("Fatura gonderimi tekrar deneniyor. " +
                        "Deneme: {RetryCount}/{MaxRetry}, Bekleme: {TimeSpan}, " +
                        "Hata: {Error}",
                        retryCount, 3, timeSpan,
                        outcome.Exception?.Message ?? outcome.Result.StatusCode.ToString());
                });
    }
}
```

**Basarisiz Fatura Izleme Dashboard:**

```csharp
public class InvoiceMonitoringService
{
    public async Task<InvoiceHealthReport> GetHealthReportAsync()
    {
        return new InvoiceHealthReport
        {
            PendingCount = await _db.EInvoices.CountAsync(i => i.Status == "QUEUED"),
            FailedCount = await _db.EInvoices.CountAsync(i => i.Status == "FAILED"),
            StuckCount = await _db.EInvoices.CountAsync(i =>
                i.Status == "SENDING" && i.UpdatedAt < DateTime.UtcNow.AddHours(-1)),
            TodaySent = await _db.EInvoices.CountAsync(i =>
                i.SentAt >= DateTime.Today && i.Status == "SENT"),
            TodayAccepted = await _db.EInvoices.CountAsync(i =>
                i.ResponseAt >= DateTime.Today && i.ResponseType == "KABUL"),
            TodayRejected = await _db.EInvoices.CountAsync(i =>
                i.ResponseAt >= DateTime.Today && i.ResponseType == "RED")
        };
    }
}
```

#### Kontrol Listesi

- [ ] Fatura durum makinesi implementasyonu tamamlandi
- [ ] Retry mekanizmasi aktif (ustel geri cekilme: 2, 4, 8 dk)
- [ ] Hata loglari ve izleme dashboard'u hazir
- [ ] Basarisiz faturalar icin alarm mekanizmasi aktif (Slack/SMS)
- [ ] Manuel mudahale kuyrugu ve UI'i mevcut
- [ ] Gunluk basarisiz fatura raporu otomatik olusturuluyor
- [ ] Stuck fatura tespiti ve otomatik escalation calisiyor

---

## 2. OKC (Odeme Kaydedici Cihaz) Uyumlulugu

### 2.1 Yeni Nesil OKC Gereksinimleri

#### Gereksinim

Tum magazalarda kullanilan yazar kasalarin (OKC) GIB'in yeni nesil OKC tebligine uygun olmasi ve POS yazilimi ile entegre calismasi. 483 ve 507 sira numarali VUK Genel Tebligi kapsamindaki yükümlülükler karsilanmalidir.

#### Uygulama Detayi

**Yeni Nesil OKC Ozellikleri:**

| Ozellik | Aciklama |
|---------|----------|
| **TSM (Teknik Servis Merkezi) baglantisi** | Cihaz yazilim guncellemeleri ve konfigurasyonu TSM uzerinden |
| **GIB online baglanti** | Satis verilerinin GIB'e anlik aktarimi |
| **EFT-POS entegrasyonu** | Banka POS cihazi ile entegre calisma |
| **e-Arsiv fatura destegi** | Cihaz uzerinden e-arsiv fatura tetikleme |
| **Mali hafiza** | Degistirilemez elektronik kayit ortami |
| **Elektronik journal (EJ)** | Gunluk islem kayitlari elektronik ortamda |
| **QR kod** | Her fiste QR kod zorunlu |
| **KDV kirilimi** | Kalem bazli KDV orani ve tutari |

**OKC - POS Yazilimi Entegrasyon Mimarisi:**

```
    +------------------+
    |  POS Yazilimi    |
    |  (ASP.NET Core)  |
    +--------+---------+
             | TCP/IP veya Serial (RS232/USB)
             |
    +--------v---------+         +--------------+
    |  OKC Cihaz       | ------> |  GIB Sunucu  |
    |  (Yeni Nesil)    | Online  |  (OKC Veri   |
    |                  | Baglanti|   Aktarim)   |
    +--------+---------+         +--------------+
             |
    +--------v---------+
    |  EFT-POS         |
    |  Terminal         |
    +------------------+
```

**OKC Komut Arayuzu:**

```csharp
public interface IOkcDriver
{
    // Fis islemleri
    Task<OkcResult> OpenReceiptAsync();
    Task<OkcResult> AddItemAsync(OkcItem item);
    Task<OkcResult> AddSubtotalAsync();
    Task<OkcResult> AddDiscountAsync(decimal amount, DiscountType type, string description);
    Task<OkcResult> AddSurchargeAsync(decimal amount, string description);
    Task<OkcResult> AddPaymentAsync(PaymentType type, decimal amount);
    Task<OkcResult> CloseReceiptAsync();
    Task<OkcResult> VoidReceiptAsync();
    Task<OkcResult> VoidItemAsync(int lineNumber);

    // Raporlar
    Task<OkcResult> PrintXReportAsync();     // X raporu (ara rapor)
    Task<ZReportResult> PrintZReportAsync();  // Z raporu (gun sonu)

    // Durum ve bilgi
    Task<OkcStatus> GetStatusAsync();
    Task<FiscalInfo> GetFiscalInfoAsync();    // Mali bellek bilgileri
    Task<EjInfo> GetElectronicJournalInfoAsync(); // EJ durumu

    // Baglanti
    Task<bool> ConnectAsync();
    Task DisconnectAsync();
    bool IsConnected { get; }
}

// OKC kalemi
public class OkcItem
{
    public string Name { get; set; }           // Max 20-40 karakter (cihaza bagli)
    public decimal Quantity { get; set; }
    public decimal UnitPrice { get; set; }     // KDV dahil
    public int KdvRate { get; set; }           // 1, 10, 20
    public string Barcode { get; set; }
    public string DepartmentCode { get; set; } // Departman kodu
}
```

**OKC Driver Factory (marka bagimsiz calisma):**

```csharp
public class OkcDriverFactory
{
    public IOkcDriver Create(OkcBrand brand, OkcConnectionSettings settings)
    {
        return brand switch
        {
            OkcBrand.Ingenico => new IngenicoOkcDriver(settings),
            OkcBrand.Hugin => new HuginOkcDriver(settings),
            OkcBrand.Profilo => new ProfiloOkcDriver(settings),
            OkcBrand.Bimeks => new BimeksOkcDriver(settings),
            _ => throw new NotSupportedException($"OKC markasi desteklenmiyor: {brand}")
        };
    }
}
```

#### API / Entegrasyon Notlari

- OKC iletisimi genellikle **TCP/IP** (ethernet OKC) veya **seri port** (USB/RS232) uzerinden yapilir.
- Her OKC markasinin kendi komut protokolu vardir; soyutlama katmani ile marka bagimsizlik saglanir.
- OKC cihaz seri numarasi, mali bellek numarasi ve magaza eslestirmesi yapilmalidir.
- Cihaz baglanti durumu surekli izlenmeli, kopma durumunda uyari verilmelidir.

**Veritabani:**

```sql
CREATE TABLE okc_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id),
    register_id UUID NOT NULL REFERENCES registers(id),
    brand VARCHAR(20) NOT NULL,               -- 'INGENICO', 'HUGIN', 'PROFILO'
    model VARCHAR(50) NOT NULL,
    serial_number VARCHAR(50) NOT NULL UNIQUE,
    fiscal_id VARCHAR(50) NOT NULL UNIQUE,    -- Mali sicil no
    connection_type VARCHAR(10) NOT NULL,     -- 'TCP', 'SERIAL'
    ip_address INET,
    port INT,
    serial_port VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_z_report_date DATE,
    last_z_number INT,
    fiscal_memory_usage_percent DECIMAL(5,2),
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Kontrol Listesi

- [ ] Yeni nesil OKC cihazlari tum magazalara temin edildi
- [ ] OKC driver implementasyonlari tamamlandi (marka bazli)
- [ ] GIB online baglanti testi basarili
- [ ] EFT-POS entegrasyonu test edildi
- [ ] X ve Z raporu akislari calisiyor
- [ ] OKC ariza durumu icin yedek cihaz plani mevcut
- [ ] QR kod fise ekleniyor
- [ ] KDV kirilimi kalem bazinda dogru hesaplaniyor

---

### 2.2 GIB'e Online Veri Aktarimi

#### Gereksinim

Yeni nesil OKC cihazlarinin satis verilerini GIB sunucularina anlik olarak iletmesi; baglanti kesintilerinde verilerin tamponlanarak baglanti geldiginde iletilmesi.

#### Uygulama Detayi

**Veri Aktarim Akisi:**

```
Satis Tamamlandi
    |
    v
OKC fis kesildi (mali hafizaya yazildi)
    |
    v
OKC --> GIB sunucusuna veri gonderimi (otomatik, cihaz firmware)
    |
    +-> Basarili: Islem tamamlandi
    |
    +-> Baglanti yok: Dahili tampona yaz
                        |
                        v
                    Baglanti geldiginde
                    tampondaki verileri
                    sirayla gonder (FIFO)
```

**Izleme ve Alarm Servisi:**

```csharp
public class OkcOnlineStatusMonitor : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            var stores = await _storeRepo.GetAllActiveAsync();

            foreach (var store in stores)
            {
                foreach (var okc in store.OkcDevices.Where(d => d.IsActive))
                {
                    try
                    {
                        var driver = _driverFactory.Create(okc.Brand, okc.ConnectionSettings);
                        var status = await driver.GetStatusAsync();

                        // Cevrimdisi kontrolu
                        if (!status.IsOnline)
                        {
                            await _alertService.SendAsync(new Alert
                            {
                                Level = AlertLevel.Warning,
                                Message = $"Magaza {store.Name} - OKC {okc.SerialNumber} cevrimdisi",
                                StoreId = store.Id
                            });
                        }

                        // Bekleyen islem kontrolu
                        if (status.PendingTransactions > 100)
                        {
                            await _alertService.SendAsync(new Alert
                            {
                                Level = AlertLevel.Critical,
                                Message = $"OKC {okc.SerialNumber} - {status.PendingTransactions} bekleyen islem",
                                StoreId = store.Id
                            });
                        }

                        // Mali hafiza doluluk kontrolu
                        if (status.FiscalMemoryUsagePercent > 80)
                        {
                            await _alertService.SendAsync(new Alert
                            {
                                Level = AlertLevel.Warning,
                                Message = $"OKC {okc.SerialNumber} - Mali hafiza %{status.FiscalMemoryUsagePercent} dolu",
                                StoreId = store.Id
                            });
                        }
                    }
                    catch (OkcConnectionException ex)
                    {
                        _logger.LogError(ex, "OKC baglanti hatasi: {Serial}", okc.SerialNumber);
                    }
                }
            }

            await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
        }
    }
}
```

#### Kontrol Listesi

- [ ] Tum OKC cihazlari GIB'e online bagli
- [ ] Baglanti durumu izleme mekanizmasi aktif (her 5 dk)
- [ ] Tamponlanan islem sayisi izleniyor (alarm: >100)
- [ ] Uzun sureli cevrimdisi durumlar icin alarm tanimli (>1 saat)
- [ ] GIB veri aktarim logları izleniyor

---

### 2.3 Mali Hafiza Kurallari

#### Gereksinim

OKC mali hafizasinin yasal gereksinimlere uygun kullanilmasi, Z raporu zorunluluklarinin karsilanmasi, mali belge butunlugunun saglanmasi.

#### Uygulama Detayi

**Mali Hafiza Kurallari:**

| Kural | Aciklama |
|-------|----------|
| **Z Raporu zorunlulugu** | Her gun satis yapilsin veya yapilmasin Z raporu alinmali |
| **Z Raporu saati** | Gece 00:00'dan once alinmali (gun degismeden) |
| **Mali hafiza doluluk** | Doluluk orani izlenmeli, %80'de uyari |
| **Mali hafiza degisimi** | Yalnizca yetkili servis tarafindan yapilabilir |
| **Saklama suresi** | Mali hafiza ve elektronik journal 10 yil saklanmali |
| **Ardisik numaralama** | Z raporu ve fis numaralari ardisik olmali |

**Otomatik Z Raporu Servisi:**

```csharp
public class AutoZReportService : BackgroundService
{
    // Her gun 23:30'da otomatik Z raporu
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            var now = DateTime.Now;
            var targetTime = now.Date.AddHours(23).AddMinutes(30);

            if (now > targetTime)
                targetTime = targetTime.AddDays(1);

            var delay = targetTime - now;
            await Task.Delay(delay, stoppingToken);

            await ProcessZReportsAsync();
        }
    }

    private async Task ProcessZReportsAsync()
    {
        var stores = await _storeRepo.GetActiveStoresAsync();

        foreach (var store in stores)
        {
            foreach (var okc in store.OkcDevices.Where(d => d.IsActive))
            {
                try
                {
                    var driver = _driverFactory.Create(okc.Brand, okc.ConnectionSettings);
                    var result = await driver.PrintZReportAsync();

                    await _zReportRepo.SaveAsync(new ZReport
                    {
                        StoreId = store.Id,
                        OkcDeviceId = okc.Id,
                        OkcSerialNo = okc.SerialNumber,
                        ReportDate = DateTime.Today,
                        ZNumber = result.ZNumber,
                        TotalSales = result.TotalSales,
                        TotalReturns = result.TotalReturns,
                        TotalTax = result.TotalTax,
                        TransactionCount = result.TransactionCount,
                        KdvBreakdown = result.KdvBreakdown, // Oran bazli KDV dokumu
                        PaymentBreakdown = result.PaymentBreakdown, // Odeme yontemi dokumu
                        GrandTotal = result.GrandTotal,
                        RawContent = result.RawData,
                        TakenAt = DateTime.Now
                    });

                    // OKC son Z raporu bilgisini guncelle
                    okc.LastZReportDate = DateTime.Today;
                    okc.LastZNumber = result.ZNumber;
                    await _okcDeviceRepo.UpdateAsync(okc);

                    _logger.LogInformation(
                        "Z Raporu basarili: Magaza={Store}, OKC={Serial}, Z#{ZNumber}",
                        store.Name, okc.SerialNumber, result.ZNumber);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Z raporu alinamadi: Magaza={Store}, OKC={Serial}",
                        store.Name, okc.SerialNumber);

                    await _alertService.SendCriticalAsync(
                        $"ACIL: Z raporu alinamadi! {store.Name} - OKC {okc.SerialNumber} - {ex.Message}");
                }
            }
        }
    }
}
```

**Z Raporu Eksiklik Kontrolu (Sabah 08:00):**

```csharp
public class ZReportComplianceChecker : BackgroundService
{
    // Her sabah 08:00 - onceki gun Z raporu alinmis mi kontrolu
    private async Task CheckYesterdayZReportsAsync()
    {
        var yesterday = DateTime.Today.AddDays(-1);
        var stores = await _storeRepo.GetActiveStoresAsync();

        foreach (var store in stores)
        {
            foreach (var okc in store.OkcDevices.Where(d => d.IsActive))
            {
                var hasZReport = await _zReportRepo.ExistsAsync(okc.Id, yesterday);

                if (!hasZReport)
                {
                    await _alertService.SendCriticalAsync(
                        $"YASAL UYARI: {yesterday:dd.MM.yyyy} tarihi icin Z raporu ALINMAMIS! " +
                        $"Magaza: {store.Name}, OKC: {okc.SerialNumber}");
                }
            }
        }
    }
}
```

#### Kontrol Listesi

- [ ] Otomatik Z raporu servisi aktif (her gun 23:30)
- [ ] Z raporu alinamamasi durumunda acil alarm tanimli
- [ ] Sabah Z raporu eksiklik kontrolu calisiyor
- [ ] Mali hafiza doluluk orani izleniyor (%80 uyari)
- [ ] Z raporu verileri veritabaninda arsivleniyor
- [ ] 10 yillik elektronik journal saklama altyapisi hazir
- [ ] Z raporu numaralari ardsik ve sureksizlik kontrolu yapiliyor

---

## 3. KVKK (Kisisel Verilerin Korunmasi)

### 3.1 Kisisel Veri Envanteri (Musteri, Calisan)

#### Gereksinim

6698 sayili KVKK kapsaminda islenen tum kisisel verilerin envanterlenmesi, isleme amaclarinin belirlenmesi, hukuki dayanaklarin tanimlanmasi ve veri akis haritasinin cikarilmasi.

#### Uygulama Detayi

**Musteri Kisisel Verileri:**

| Veri Kategorisi | Veri Alanlari | Isleme Amaci | Hukuki Dayanak | Saklama Suresi |
|----------------|---------------|---------------|----------------|----------------|
| **Kimlik** | Ad, soyad, TCKN | Fatura duzenleme | Kanuni zorunluluk (VUK) | 10 yil |
| **Iletisim** | Telefon, e-posta, adres | Fatura iletimi, kampanya | Acik riza (kampanya icin) | Uyelik suresince |
| **Alisveris** | Satis gecmisi, sepet | Hizmet sunumu, analiz | Mesru menfaat | 3 yil |
| **Sadakat** | Kart no, puan, segment | Sadakat programi | Sozlesme | Uyelik suresince |
| **Odeme** | Kredi karti son 4 hane | Iade islemleri | Kanuni zorunluluk | 10 yil |
| **Konum** | Tercih edilen magaza | Hizmet iyilestirme | Acik riza | 1 yil |
| **Goruntu** | Kamera kaydi (magaza) | Guvenlik | Mesru menfaat | 30 gun |

**Calisan Kisisel Verileri:**

| Veri Kategorisi | Veri Alanlari | Isleme Amaci | Hukuki Dayanak | Saklama Suresi |
|----------------|---------------|---------------|----------------|----------------|
| **Kimlik** | Ad, soyad, TCKN, dogum tarihi | IK surecleri | Kanuni zorunluluk | Is iliskisi + 10 yil |
| **Iletisim** | Telefon, e-posta, adres | Iletisim | Sozlesme | Is iliskisi suresince |
| **Ozluk** | Maas, izin, performans | IK yonetimi | Sozlesme | Is iliskisi + 10 yil |
| **Saglik** | Saglik raporu | ISG mevzuati | Kanuni zorunluluk | Is iliskisi + 15 yil |
| **Biyometrik** | Parmak izi (giris/cikis) | Puantaj | Acik riza | Is iliskisi suresince |
| **Erisim** | Login gecmisi, IP adresi | Bilgi guvenligi | Mesru menfaat | 2 yil |
| **Islem** | Audit log (yapilan islemler) | Denetim | Mesru menfaat | 5 yil |

**Veritabaninda Kisisel Veri Isaretleme:**

```sql
-- Kisisel veri iceren kolonlarin metadata'da isaretlenmesi
COMMENT ON COLUMN customers.tckn IS 'PII:IDENTITY:TCKN:ENCRYPTED';
COMMENT ON COLUMN customers.first_name IS 'PII:IDENTITY:NAME';
COMMENT ON COLUMN customers.phone IS 'PII:CONTACT:PHONE';
COMMENT ON COLUMN customers.email IS 'PII:CONTACT:EMAIL';
COMMENT ON COLUMN employees.salary IS 'PII:FINANCIAL:SALARY:ENCRYPTED';

-- Kisisel veri envanter tablosu
CREATE TABLE personal_data_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(100) NOT NULL,
    column_name VARCHAR(100) NOT NULL,
    data_category VARCHAR(50) NOT NULL,       -- 'IDENTITY', 'CONTACT', 'FINANCIAL', 'HEALTH'
    data_subject_type VARCHAR(20) NOT NULL,   -- 'CUSTOMER', 'EMPLOYEE', 'SUPPLIER'
    processing_purpose TEXT NOT NULL,
    legal_basis VARCHAR(50) NOT NULL,         -- 'CONSENT', 'LEGAL', 'CONTRACT', 'LEGITIMATE'
    retention_days INT NOT NULL,
    is_encrypted BOOLEAN DEFAULT FALSE,
    is_anonymizable BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### API / Entegrasyon Notlari

```csharp
// Kisisel veri erisim log middleware
public class PersonalDataAccessMiddleware
{
    public async Task InvokeAsync(HttpContext context, PersonalDataAccessLogger logger)
    {
        // API endpointlerinde kisisel veri erisimleri loglanir
        if (IsPersonalDataEndpoint(context.Request.Path))
        {
            await logger.LogAccessAsync(new PersonalDataAccess
            {
                AccessedBy = context.User.FindFirst("sub")?.Value,
                DataSubjectType = GetDataSubjectType(context.Request.Path),
                DataCategory = GetDataCategory(context.Request.Path),
                AccessType = MapHttpMethodToAccessType(context.Request.Method),
                IpAddress = context.Connection.RemoteIpAddress?.ToString(),
                UserAgent = context.Request.Headers.UserAgent.ToString(),
                AccessedAt = DateTime.UtcNow
            });
        }

        await _next(context);
    }
}
```

#### Kontrol Listesi

- [ ] Kisisel veri envanteri olusturuldu ve veritabanina kaydedildi
- [ ] Her veri kategorisi icin isleme amaci ve hukuki dayanak belirlendi
- [ ] Saklama sureleri tanimlandı
- [ ] Veri erisim loglamasi aktif (middleware)
- [ ] Hassas veriler sifrelenmis (TCKN, maas, saglik)
- [ ] Veri akis haritasi cikarildi (hangi veri nereye aktariliyor)

---

### 3.2 Acik Riza Yonetimi

#### Gereksinim

Acik riza gerektiren veri isleme faaliyetleri icin musteri ve calisanlardan KVKK'ya uygun sekilde riza alinmasi, saklanmasi ve geri cekilebilmesi. Acik riza: belirli bir konuya iliskin, bilgilendirmeye dayanan ve ozgur iradeyle aciklanan riza.

#### Uygulama Detayi

**Riza Gerektiren Islemler:**

| Islem | Riza Metni Ozeti | Kanal |
|-------|-----------------|-------|
| Sadakat programi uyeligi | Kisisel verileriniz sadakat programi kapsaminda islenecektir | Magaza tablet / Web |
| SMS pazarlama | Ticari elektronik ileti gonderimi icin onay | IYS entegrasyonu |
| E-posta pazarlama | Ticari elektronik ileti gonderimi icin onay | IYS entegrasyonu |
| Konum bazli bildirim | Konum bilginiz magaza yakininda bildirim icin kullanilacaktir | Mobil uygulama |
| Calisan biyometrik | Parmak izi ile giris/cikis kaydi icin acik rizaniz | IK formu |
| Ucuncu tarafla paylasim | Verileriniz is ortaklariyla paylasilabilir | Web / Magaza |

**Riza Veritabani Semasi:**

```sql
CREATE TABLE consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL,               -- Musteri veya calisan ID
    subject_type VARCHAR(20) NOT NULL,      -- 'CUSTOMER' | 'EMPLOYEE'
    consent_type VARCHAR(50) NOT NULL,
    -- 'DATA_PROCESSING', 'MARKETING_SMS', 'MARKETING_EMAIL',
    -- 'LOYALTY_PROGRAM', 'LOCATION_TRACKING', 'BIOMETRIC', 'THIRD_PARTY_SHARING'
    is_granted BOOLEAN NOT NULL,
    consent_text TEXT NOT NULL,              -- Gosterilen tam riza metni
    consent_version VARCHAR(10) NOT NULL,   -- Metin versiyonu (v1.0, v1.1)
    granted_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    channel VARCHAR(20) NOT NULL,           -- 'WEB', 'MOBILE', 'STORE_TABLET', 'CALL_CENTER', 'HR_FORM'
    ip_address INET,
    user_agent TEXT,
    store_id UUID,                          -- Magaza'da alindiysa
    collected_by UUID,                      -- Toplayan calisan (magaza icin)
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_consent_subject ON consent_records(subject_id, subject_type);
CREATE INDEX idx_consent_type ON consent_records(consent_type, is_granted);
CREATE INDEX idx_consent_active ON consent_records(subject_id, consent_type)
    WHERE is_granted = TRUE AND revoked_at IS NULL;
```

**Riza Yonetim API:**

```csharp
[ApiController]
[Route("api/v1/consent")]
public class ConsentController : ControllerBase
{
    [HttpPost("grant")]
    public async Task<IActionResult> GrantConsent([FromBody] GrantConsentRequest request)
    {
        // 1. Mevcut rizayi kontrol et (ayni tip icin aktif riza var mi?)
        var existing = await _consentRepo.GetActiveAsync(
            request.SubjectId, request.ConsentType);

        // 2. Yeni riza kaydi olustur
        var consent = new ConsentRecord
        {
            SubjectId = request.SubjectId,
            SubjectType = request.SubjectType,
            ConsentType = request.ConsentType,
            IsGranted = true,
            ConsentText = await _consentTextService.GetCurrentTextAsync(request.ConsentType),
            ConsentVersion = await _consentTextService.GetCurrentVersionAsync(request.ConsentType),
            GrantedAt = DateTime.UtcNow,
            Channel = request.Channel,
            IpAddress = HttpContext.Connection.RemoteIpAddress,
            UserAgent = HttpContext.Request.Headers.UserAgent
        };
        await _consentRepo.AddAsync(consent);

        // 3. IYS'ye bildir (pazarlama rizasi ise)
        if (request.ConsentType.StartsWith("MARKETING_"))
        {
            await _iysService.RegisterConsentAsync(consent);
        }

        // 4. Audit log
        await _auditLog.LogAsync("CONSENT_GRANTED", consent);

        return Ok(new { message = "Riza kaydedildi", consentId = consent.Id });
    }

    [HttpPost("revoke")]
    public async Task<IActionResult> RevokeConsent([FromBody] RevokeConsentRequest request)
    {
        // 1. Aktif rizayi bul
        var consent = await _consentRepo.GetActiveAsync(
            request.SubjectId, request.ConsentType);
        if (consent == null)
            return NotFound("Aktif riza bulunamadi");

        // 2. Rizayi geri cek
        consent.RevokedAt = DateTime.UtcNow;
        consent.IsGranted = false;
        await _consentRepo.UpdateAsync(consent);

        // 3. IYS'ye bildir
        if (request.ConsentType.StartsWith("MARKETING_"))
        {
            await _iysService.RevokeConsentAsync(consent);
        }

        // 4. Ilgili veri isleme sureclerini durdur
        await _dataProcessingService.StopProcessingAsync(
            request.SubjectId, request.ConsentType);

        return Ok(new { message = "Riza geri cekildi" });
    }

    [HttpGet("{subjectId}")]
    public async Task<IActionResult> GetConsents(Guid subjectId)
    {
        var consents = await _consentRepo.GetAllBySubjectAsync(subjectId);
        return Ok(consents);
    }
}
```

**IYS (Ileti Yonetim Sistemi) Entegrasyonu:**

```csharp
public interface IIysService
{
    // Ticari elektronik ileti izni kaydi
    Task<bool> RegisterConsentAsync(ConsentRecord consent);
    Task<bool> RevokeConsentAsync(ConsentRecord consent);
    Task<IysConsentStatus> CheckConsentAsync(string phone, string type);
}
```

#### Kontrol Listesi

- [ ] Riza metinleri hukuk danismani tarafindan onaylandi
- [ ] Riza toplama mekanizmalari tum kanallarda aktif (web, mobil, magaza)
- [ ] Riza geri cekme ozelligi calisiyor
- [ ] IYS (Ileti Yonetim Sistemi) entegrasyonu tamamlandi
- [ ] Riza kayitlari degistirilemez sekilde saklaniyor
- [ ] Riza versiyonlama aktif (metin degistiginde yeni versiyon)
- [ ] Riza durumu sorgulanabiliyor (hangi musterinin hangi rizasi var)

---

### 3.3 Veri Saklama Sureleri

#### Gereksinim

Kisisel verilerin yasal zorunluluklar ve is gereksinimleri dogrultusunda belirlenen surelerde saklanmasi; sure doldugunda silinmesi veya anonimlestirilmesi. KVKK md.7: "Islenmesini gerektiren sebeplerin ortadan kalkmasi halinde kisisel veriler silinir, yok edilir veya anonim hale getirilir."

#### Uygulama Detayi

**Saklama Sureleri Tablosu:**

| Veri Turu | Saklama Suresi | Yasal Dayanak | Sure Sonrasi Islem |
|-----------|----------------|---------------|-------------------|
| Fatura verileri | 10 yil | VUK md.253 | Anonimleştir |
| Satis islem kayitlari | 10 yil | VUK md.253 | Sil |
| Musteri kimlik bilgileri | Uyelik + 10 yil | VUK, TTK | Sil |
| Musteri iletisim bilgileri | Uyelik suresince | KVKK | Sil |
| Pazarlama riza kayitlari | Riza + 3 yil | KVKK, IYS | Sil |
| Calisan ozluk dosyasi | Is iliskisi + 10 yil | Is Kanunu, SGK | Sil |
| Calisan saglik kayitlari | Is iliskisi + 15 yil | ISG Kanunu | Sil |
| Kamera kayitlari | 30 gun | KVKK, mesru menfaat | Uzerine yaz |
| Erisim loglari | 2 yil | 5651 sayili Kanun | Sil |
| Audit loglari | 5 yil | Ic politika | Sil |
| Backup verileri | 90 gun | Ic politika | Sil |

**Otomatik Saklama Suresi Yonetim Servisi:**

```csharp
public class DataRetentionService : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            // Her gece 03:00'te calis
            await WaitUntilAsync(new TimeOnly(3, 0), stoppingToken);
            await ProcessRetentionPoliciesAsync();
            await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
        }
    }

    private async Task ProcessRetentionPoliciesAsync()
    {
        var policies = await _retentionPolicyRepo.GetAllActiveAsync();

        foreach (var policy in policies)
        {
            var cutoffDate = DateTime.UtcNow.AddDays(-policy.RetentionDays);

            int processedCount = policy.Action switch
            {
                RetentionAction.Delete =>
                    await DeleteExpiredDataAsync(policy, cutoffDate),
                RetentionAction.Anonymize =>
                    await AnonymizeExpiredDataAsync(policy, cutoffDate),
                _ => 0
            };

            _logger.LogInformation(
                "Retention islendi: {Table} - {Action} - {Count} kayit - Kesim: {Cutoff}",
                policy.TableName, policy.Action, processedCount, cutoffDate);

            // Islem logu
            await _retentionLogRepo.AddAsync(new RetentionLog
            {
                PolicyId = policy.Id,
                ProcessedCount = processedCount,
                CutoffDate = cutoffDate,
                ProcessedAt = DateTime.UtcNow
            });
        }
    }
}
```

#### Kontrol Listesi

- [ ] Tum veri turleri icin saklama sureleri belirlenmis
- [ ] Otomatik veri silme/anonimestirme servisi aktif
- [ ] Silme islemleri loglaniyor
- [ ] Yedeklerdeki suresi dolan veriler de temizleniyor
- [ ] Saklama sureleri yillik olarak gozden geciriliyor
- [ ] Retention politikasi veritabaninda parametrik yonetiliyor

---

### 3.4 Silme / Anonimleştirme Proseduru

#### Gereksinim

Veri sahibinin talebi veya saklama suresi doldugunda kisisel verilerin geri donulemez sekilde silinmesi veya anonim hale getirilmesi. KVKK md.11/e: "Kisisel verilerin silinmesini veya yok edilmesini isteme hakki."

#### Uygulama Detayi

**Silme Yontemleri:**

| Yontem | Kullanim | Aciklama |
|--------|----------|----------|
| **Fiziksel silme** | Iletisim bilgileri, adres | `DELETE FROM` + `VACUUM` |
| **Anonimleştirme** | Satis gecmisi, fatura | Kisisel alanlari hash/mask'le |
| **Uzerine yazma** | Kamera kayitlari | Dongusal kayit ile otomatik |
| **Sifreleme anahtari imhasi** | Backup'lar | Anahtari sil, veri okunamaz |

**Anonimleştirme SQL:**

```sql
-- Musteri anonimleştirme (satis gecmisini koruyarak)
CREATE OR REPLACE FUNCTION anonymize_customer(p_customer_id UUID)
RETURNS VOID AS $$
BEGIN
    -- Ana musteri tablosu
    UPDATE customers
    SET
        first_name = 'ANONIM',
        last_name = 'MUSTERI#' || LEFT(id::text, 8),
        tckn = NULL,
        phone = NULL,
        email = NULL,
        address = NULL,
        birth_date = NULL,
        anonymized_at = NOW(),
        is_anonymized = TRUE
    WHERE id = p_customer_id;

    -- Adres tablosu
    UPDATE customer_addresses
    SET
        address_line = 'ANONIM',
        city = NULL,
        district = NULL,
        postal_code = NULL
    WHERE customer_id = p_customer_id;

    -- Sadakat karti
    UPDATE loyalty_cards
    SET
        card_holder_name = 'ANONIM'
    WHERE customer_id = p_customer_id;

    -- Riza kayitlarindaki kisisel veriyi temizle (kayit korunur)
    -- Not: Riza kayitlari yasal zorunluluk icin saklanir

    -- Log
    INSERT INTO data_deletion_logs (subject_id, subject_type, action, performed_at)
    VALUES (p_customer_id, 'CUSTOMER', 'ANONYMIZE', NOW());
END;
$$ LANGUAGE plpgsql;
```

**Veri Sahibi Silme Talebi API:**

```csharp
[ApiController]
[Route("api/v1/data-subject")]
public class DataSubjectController : ControllerBase
{
    // KVKK md.13: Basvuru uzerine 30 gun icinde yanit
    [HttpPost("erasure-request")]
    public async Task<IActionResult> RequestErasure([FromBody] ErasureRequest request)
    {
        // 1. Kimlik dogrulama
        var verified = await _identityService.VerifyIdentityAsync(
            request.Tckn, request.VerificationCode);
        if (!verified) return Unauthorized("Kimlik dogrulama basarisiz");

        // 2. Yasal saklama zorunlulugu kontrolu
        var legalHolds = await _retentionService.CheckLegalHoldsAsync(request.SubjectId);

        // 3. Silme talebini kaydet
        var ticket = new ErasureTicket
        {
            SubjectId = request.SubjectId,
            SubjectType = request.SubjectType,
            RequestedAt = DateTime.UtcNow,
            Deadline = DateTime.UtcNow.AddDays(30), // KVKK 30 gun
            Status = ErasureStatus.Pending,
            LegalHolds = legalHolds,
            RequestChannel = request.Channel,
            RequestReason = request.Reason
        };
        await _erasureRepo.AddAsync(ticket);

        // 4. DPO'ya bildirim
        await _notificationService.NotifyDpoAsync(
            $"Yeni veri silme talebi: {ticket.Id}");

        return Ok(new
        {
            ticketId = ticket.Id,
            status = legalHolds.Any() ? "PARTIAL" : "ACCEPTED",
            message = legalHolds.Any()
                ? "Yasal zorunluluk nedeniyle bazi veriler saklanmaya devam edecektir"
                : "Talebiniz 30 gun icinde islenecektir",
            legalHolds = legalHolds.Select(h => h.Description),
            estimatedCompletion = ticket.Deadline
        });
    }

    // Veri tasima hakki (KVKK md.11/c)
    [HttpGet("{subjectId}/export")]
    public async Task<IActionResult> ExportData(Guid subjectId)
    {
        var data = await _dataExportService.ExportAllDataAsync(subjectId);
        return File(data, "application/json", $"personal_data_{subjectId}.json");
    }
}
```

#### Kontrol Listesi

- [ ] Silme ve anonimleştirme prosedürleri belgelenmis
- [ ] Otomatik anonimleştirme fonksiyonlari implementasyonu tamamlandi
- [ ] Veri sahibi silme talebi API'si calisiyor
- [ ] Yasal saklama zorunlulugu kontrolu aktif
- [ ] Silme islemleri 30 gun icinde tamamlaniyor
- [ ] Silme loglari tutuluyor (ne zaman, ne silindi)
- [ ] Veri tasima (export) ozelligi calisiyor

---

### 3.5 Veri Ihlali Bildirim Sureci (72 Saat)

#### Gereksinim

KVKK md.12/5 uyarinca kisisel veri ihlali durumunda Kisisel Verileri Koruma Kurulu'na **en kisa surede** ve ilgili kisilere bildirim yapilmasi. En iyi uygulama olarak **72 saat** suresi hedeflenir.

#### Uygulama Detayi

**Ihlal Mudahale Akisi:**

```
Veri Ihlali Tespit Edildi
    |
    v
SAATI KAYDET (T=0)
    |
    v
[T+0 - 2 saat] ILK DEGERLENDIRME
+-- Ihlalin kapsamini belirle
+-- Etkilenen veri turlerini tespit et
+-- Etkilenen kisi sayisini tahmin et
+-- IT Muduru + DPO bilgilendir
+-- Ihlali durdur / sinirla
    |
    v
[T+2 - 12 saat] DETAYLI ANALIZ
+-- Ihlal vektorunu belirle (nasil gerceklesti?)
+-- Tam etki analizini tamamla
+-- Risk degerlendirmesi yap (yuksek/orta/dusuk)
+-- Hukuk danismanini bilgilendir
+-- Kanit muhafaza et (forensic)
    |
    v
[T+12 - 48 saat] BILDIRIM HAZIRLIGI
+-- KVKK Kurul bildirim formunu doldur
+-- Ilgili kisilere bildirim metni hazirla
+-- Yonetim onayini al
+-- Duzeltici aksiyonlari planla
    |
    v
[T+48 - 72 saat] BILDIRIMLER
+-- KVKK Kurulu'na bildirim (https://ihlalbildirim.kvkk.gov.tr)
+-- Ilgili kisilere bildirim (SMS/e-posta/web sitesi)
+-- Gerekirse kamuoyu aciklamasi
    |
    v
[T+72 saat+] TAKIP
+-- Duzeltici aksiyonlari uygula
+-- Olay sonrasi rapor hazirla
+-- Guvenlik iyilestirmelerini planla
+-- Kurul'a ek bilgi/belge sun (istenirse)
```

**Veri Ihlali Bildirim Servisi:**

```csharp
public class DataBreachService
{
    public async Task<BreachTicket> ReportBreachAsync(BreachReport report)
    {
        var ticket = new BreachTicket
        {
            Id = Guid.NewGuid(),
            DetectedAt = report.DetectedAt,
            ReportedBy = report.ReportedBy,
            Description = report.Description,
            AffectedDataTypes = report.AffectedDataTypes,
            EstimatedAffectedCount = report.EstimatedAffectedCount,
            Severity = CalculateSeverity(report),
            Status = BreachStatus.Detected,
            KvkkNotificationDeadline = report.DetectedAt.AddHours(72),
            SubjectNotificationDeadline = report.DetectedAt.AddHours(72)
        };

        await _dbContext.BreachTickets.AddAsync(ticket);
        await _dbContext.SaveChangesAsync();

        // Otomatik bildirimler
        await _notificationService.NotifyDpoAsync(ticket);
        await _notificationService.NotifyItManagerAsync(ticket);
        await _notificationService.NotifyLegalAsync(ticket);
        await _notificationService.NotifyCtoAsync(ticket);

        // 72 saat geri sayim baslat
        await _countdownService.StartAsync(
            ticket.Id, "KVKK_NOTIFICATION", TimeSpan.FromHours(72));

        // Escalation zamanlayicilari
        await _countdownService.StartAsync(
            ticket.Id, "ESCALATION_12H", TimeSpan.FromHours(12));
        await _countdownService.StartAsync(
            ticket.Id, "ESCALATION_48H", TimeSpan.FromHours(48));

        return ticket;
    }

    private BreachSeverity CalculateSeverity(BreachReport report)
    {
        // Ozel nitelikli veri (saglik, biyometrik) varsa --> KRITIK
        if (report.AffectedDataTypes.Any(t =>
            t is "HEALTH" or "BIOMETRIC" or "CRIMINAL"))
            return BreachSeverity.Critical;

        // Kimlik bilgisi + 1000'den fazla kisi --> YUKSEK
        if (report.AffectedDataTypes.Contains("IDENTITY")
            && report.EstimatedAffectedCount > 1000)
            return BreachSeverity.High;

        // Finansal veri --> YUKSEK
        if (report.AffectedDataTypes.Contains("FINANCIAL"))
            return BreachSeverity.High;

        return BreachSeverity.Medium;
    }
}
```

**KVKK Kurul Bildirim Formu Icerigi:**

| Alan | Aciklama |
|------|----------|
| Veri sorumlusu kimlik bilgileri | Sirket adi, VKN, adres |
| Irtibat kisisi | DPO adi, telefon, e-posta |
| Ihlalin ne zaman gerceklestigi | Tarih ve saat |
| Ihlalin ne zaman tespit edildigi | Tarih ve saat |
| Etkilenen kisisel veri kategorileri | Kimlik, iletisim, finansal vb. |
| Etkilenen kisi gruplari ve tahmini sayisi | Musteri: ~5000, Calisan: ~200 |
| Ihlalin olasi sonuclari | Kimlik hirsizigi riski, finansal kayip |
| Alinan ve alinacak onlemler | Sifre sifirlama, erişim engelleme, vb. |
| Ilgili kisilere bildirim durumu | Yapildi / Yapilacak tarih |

#### Kontrol Listesi

- [ ] Veri ihlali mudahale plani hazir ve onayli
- [ ] DPO (Irtibat kisisi) atanmis ve KVKK Kuruluna bildirilmis
- [ ] 72 saat bildirim surecinin tum ekipce bilindigi dogrulandi
- [ ] Ihlal bildirim sistemi implementasyonu tamamlandi
- [ ] KVKK ihlal bildirim portali erisim bilgileri hazir
- [ ] Yilda 1 kez veri ihlali tatbikati yapiliyor
- [ ] Ihlal sonrasi duzeltici aksiyon takip mekanizmasi mevcut

---

### 3.6 VERBIS Kaydi

#### Gereksinim

Veri Sorumlulari Sicil Bilgi Sistemi'ne (VERBIS) kayit yukumlulugunun yerine getirilmesi. Yillik cirosu 25 milyon TL'yi asan sirketler icin VERBIS kaydi zorunludur.

#### Uygulama Detayi

**VERBIS Kayit Bilgileri:**

```
Veri Sorumlusu: Market Zinciri A.S.
VKN: XXXXXXXXXX
Irtibat Kisisi: [Ad Soyad] - [Unvan]
Irtibat E-posta: dpo@market.com.tr
Irtibat Telefon: +90 312 XXX XX XX

Kisisel Veri Isleme Amaclari:
  - Mal/hizmet satis sureclerinin yurutulmesi
  - Musteri iliskileri yonetimi
  - Calisanlarin haklarin duzenlenesi islemlerinin yurutulmesi
  - Yasal yukumluluklerin yerine getirilmesi
  - Finans ve muhasebe islerinin yurutulmesi
  - Lojistik faaliyetlerin yurutulmesi
  - Bilgi guvenligi sureclerinin yurutulmesi
  - Pazarlama ve kampanya yonetimi

Veri Aktarimi Yapilan Taraflar:
  - Gelir Idaresi Baskanligi (e-Fatura, e-Defter)
  - SGK (calisan bilgileri)
  - Bankalar (odeme islemleri)
  - Kargo/lojistik firmalari
  - Ozel entegrator (e-Fatura)
  - Bulut hizmet saglayici (veri isleyen)

Alinan Teknik ve Idari Tedbirler:
  - Veri sifreleme (TLS 1.3 transit, AES-256 at rest)
  - Erisim kontrolu (RBAC)
  - Log yonetimi ve izleme
  - Guvenlik duvari ve WAF
  - Yillik sizma testleri
  - Yedekleme ve felaket kurtarma
  - Calisan farkındalik egitimleri
  - Veri isleme sozlesmeleri (veri isleyenler ile)
```

#### Kontrol Listesi

- [ ] VERBIS kaydi tamamlandi (https://verbis.kvkk.gov.tr)
- [ ] Kayit bilgileri guncel
- [ ] Irtibat kisisi atanmis ve VERBIS'te tanimli
- [ ] Veri isleme envanteri VERBIS ile uyumlu
- [ ] Yillik guncelleme yapiliyor
- [ ] Veri isleme sozlesmeleri (veri isleyenler ile) imzalandi

---

## 4. BA/BS Formlari

### 4.1 Aylik BA/BS Bildirimi Olusturma

#### Gereksinim

396 Sira No.lu VUK Genel Tebligi uyarinca, bir kisi/kurumdan mal/hizmet alim veya satiminin KDV dahil toplam tutarinin **5.000 TL**'yi asmasi halinde Ba (alim) ve Bs (satim) formlarinin aylik olarak duzenlenmesi ve e-beyanname sistemi uzerinden bildirilmesi.

#### Uygulama Detayi

**BA Formu (Mal/Hizmet Alimlari):**

```sql
-- Aylik BA formu verisi olusturma
SELECT
    s.tax_number AS tedarikci_vkn,
    s.name AS tedarikci_unvan,
    'TR' AS ulke_kodu,
    SUM(CASE WHEN pi.invoice_type = 'NORMAL' THEN pi.total_amount_with_tax
             WHEN pi.invoice_type = 'IADE' THEN -pi.total_amount_with_tax
             ELSE 0 END) AS toplam_tutar,
    COUNT(DISTINCT pi.id) AS belge_sayisi
FROM purchase_invoices pi
JOIN suppliers s ON pi.supplier_id = s.id
WHERE pi.invoice_date >= @period_start
  AND pi.invoice_date < @period_end
  AND pi.status = 'approved'
GROUP BY s.tax_number, s.name
HAVING SUM(CASE WHEN pi.invoice_type = 'NORMAL' THEN pi.total_amount_with_tax
                WHEN pi.invoice_type = 'IADE' THEN -pi.total_amount_with_tax
                ELSE 0 END) >= 5000
ORDER BY toplam_tutar DESC;
```

**BS Formu (Mal/Hizmet Satimlari):**

```sql
-- Aylik BS formu verisi olusturma
SELECT
    c.tax_number AS musteri_vkn,
    COALESCE(c.company_name, c.first_name || ' ' || c.last_name) AS musteri_unvan,
    'TR' AS ulke_kodu,
    SUM(CASE WHEN si.invoice_type = 'SATIS' THEN si.total_amount_with_tax
             WHEN si.invoice_type = 'IADE' THEN -si.total_amount_with_tax
             ELSE 0 END) AS toplam_tutar,
    COUNT(DISTINCT si.id) AS belge_sayisi
FROM sales_invoices si
JOIN customers c ON si.customer_id = c.id
WHERE si.invoice_date >= @period_start
  AND si.invoice_date < @period_end
  AND si.status = 'completed'
  AND c.tax_number IS NOT NULL       -- VKN/TCKN olan musteriler
  AND c.tax_number != '11111111111'  -- Genel tuketici haric
GROUP BY c.tax_number, COALESCE(c.company_name, c.first_name || ' ' || c.last_name)
HAVING SUM(CASE WHEN si.invoice_type = 'SATIS' THEN si.total_amount_with_tax
                WHEN si.invoice_type = 'IADE' THEN -si.total_amount_with_tax
                ELSE 0 END) >= 5000
ORDER BY toplam_tutar DESC;
```

**BA/BS Veritabani Semasi:**

```sql
CREATE TABLE babs_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_type VARCHAR(2) NOT NULL,        -- 'BA' | 'BS'
    period_year INT NOT NULL,
    period_month INT NOT NULL,
    total_records INT NOT NULL,
    total_amount DECIMAL(18,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'DRAFT',     -- DRAFT, REVIEWED, APPROVED, SUBMITTED, ACCEPTED
    reviewed_by UUID,
    approved_by UUID,
    submitted_at TIMESTAMPTZ,
    submission_reference VARCHAR(50),        -- e-Beyanname referans no
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(report_type, period_year, period_month)
);

CREATE TABLE babs_report_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES babs_reports(id),
    counterparty_vkn VARCHAR(11) NOT NULL,
    counterparty_name VARCHAR(200) NOT NULL,
    country_code VARCHAR(3) DEFAULT 'TR',
    document_count INT NOT NULL,
    total_amount DECIMAL(18,2) NOT NULL,     -- KDV dahil
    notes TEXT
);
```

#### API / Entegrasyon Notlari

```csharp
[ApiController]
[Route("api/v1/babs")]
public class BaBsController : ControllerBase
{
    [HttpPost("generate")]
    public async Task<IActionResult> GenerateReport([FromBody] BaBsGenerateRequest request)
    {
        // 1. Belirtilen donem icin verileri topla
        // 2. 5.000 TL esigini uygula
        // 3. Iade faturalarini dikkate al (negatif)
        // 4. BA veya BS formunu olustur
        // 5. Taslak olarak kaydet
        var report = await _baBsService.GenerateAsync(
            request.Year, request.Month, request.ReportType);
        return Ok(report);
    }

    [HttpGet("{id}/preview")]
    public async Task<IActionResult> PreviewReport(Guid id)
    {
        var report = await _baBsService.GetDetailedReportAsync(id);
        return Ok(report);
    }

    [HttpPost("{id}/approve")]
    [Authorize(Policy = "AccountingManager")]
    public async Task<IActionResult> ApproveReport(Guid id)
    {
        await _baBsService.ApproveAsync(id, User.GetUserId());
        return Ok(new { message = "BA/BS raporu onaylandi" });
    }

    [HttpGet("{id}/export/xml")]
    public async Task<IActionResult> ExportToXml(Guid id)
    {
        // e-Beyanname formatinda XML disari aktarim
        var xmlContent = await _baBsService.ExportToEBeyanameXmlAsync(id);
        return File(xmlContent, "application/xml", $"babs_{id}.xml");
    }
}
```

- BA/BS formlari **e-Beyanname** sistemi uzerinden (https://ebeyanname.gib.gov.tr) gonderilir.
- Sistem, XML formatinda disa aktarim yaparak e-Beyanname'ye yukleme imkani sunar.
- Son gun: takip eden ayin sonuna kadar bildirim zorunlulugu.

#### Kontrol Listesi

- [ ] BA/BS raporu olusturma servisi implementasyonu tamamlandi
- [ ] 5.000 TL esik degeri parametrik olarak yonetilebiliyor
- [ ] Iade faturalari hesaplamaya dahil ediliyor (negatif)
- [ ] XML disa aktarim e-Beyanname formatina uygun
- [ ] Aylik otomatik rapor olusturma hatirlaticisi aktif
- [ ] Tedarikci/musteri VKN dogrulama yapiliyor
- [ ] Onay akisi (taslak -> inceleme -> onay -> gonderim) calisiyor

---

### 4.2 Tedarikci / Musteri Bazli Toplam Hesaplama

#### Gereksinim

BA/BS formlari icin tedarikci ve musteri bazli toplam tutarlarin dogru hesaplanmasi; fatura, iade ve duzeltme islemlerinin dikkate alinmasi; ayni VKN'ye sahip farkli subelerin birlestirilmesi.

#### Uygulama Detayi

**Hesaplama Kurallari:**

| Durum | BA Etkisi | BS Etkisi |
|-------|-----------|-----------|
| Normal alis faturasi | + Toplama ekle | - |
| Normal satis faturasi | - | + Toplama ekle |
| Alis iade faturasi | - Toplamdan dus | - |
| Satis iade faturasi | - | - Toplamdan dus |
| KDV dahil toplam kullanilir | Evet | Evet |
| Yurt disi islemler | Ayri bildirilir (ulke kodu) | Ayri bildirilir (ulke kodu) |
| Ayni VKN farkli subeler | Birlestirilir | Birlestirilir |

**Hesaplama Servisi:**

```csharp
public class BaBsCalculationService
{
    public async Task<List<BaBsLine>> CalculateBaAsync(int year, int month)
    {
        var periodStart = new DateTime(year, month, 1);
        var periodEnd = periodStart.AddMonths(1);

        var lines = await _dbContext.PurchaseInvoices
            .Where(i => i.InvoiceDate >= periodStart && i.InvoiceDate < periodEnd)
            .Where(i => i.Status == InvoiceStatus.Approved)
            .GroupBy(i => new { i.Supplier.TaxNumber, i.Supplier.Name, i.Supplier.CountryCode })
            .Select(g => new BaBsLine
            {
                CounterpartyVkn = g.Key.TaxNumber,
                CounterpartyName = g.Key.Name,
                CountryCode = g.Key.CountryCode ?? "TR",
                TotalAmount = g.Sum(i =>
                    i.InvoiceType == InvoiceType.Normal
                        ? i.TotalAmountWithTax
                        : -i.TotalAmountWithTax),
                DocumentCount = g.Count()
            })
            .Where(l => Math.Abs(l.TotalAmount) >= 5000) // Esik
            .OrderByDescending(l => l.TotalAmount)
            .ToListAsync();

        return lines;
    }

    public async Task<BaBsReconciliation> ReconcileAsync(int year, int month)
    {
        var ba = await CalculateBaAsync(year, month);
        var bs = await CalculateBsAsync(year, month);

        // Muhasebe kayitlari ile karsilastirma
        var accountingTotals = await _accountingService.GetPeriodTotalsAsync(year, month);

        return new BaBsReconciliation
        {
            BaTotalAmount = ba.Sum(l => l.TotalAmount),
            BsTotalAmount = bs.Sum(l => l.TotalAmount),
            AccountingPurchaseTotal = accountingTotals.Purchases,
            AccountingSalesTotal = accountingTotals.Sales,
            BaDifference = ba.Sum(l => l.TotalAmount) - accountingTotals.Purchases,
            BsDifference = bs.Sum(l => l.TotalAmount) - accountingTotals.Sales,
            BelowThresholdPurchases = accountingTotals.Purchases - ba.Sum(l => l.TotalAmount),
            BelowThresholdSales = accountingTotals.Sales - bs.Sum(l => l.TotalAmount)
        };
    }
}
```

#### Kontrol Listesi

- [ ] Iade faturalari hesaplamaya dahil ediliyor
- [ ] KDV dahil tutarlar kullaniliyor
- [ ] Ayni VKN'li farkli subelerin birlestirilmesi kontrol ediliyor
- [ ] Yurt disi islemler ayri raporlaniyor (ulke kodu)
- [ ] Hesaplama sonuclari muhasebe ile karsilastiriliyor (reconciliation)
- [ ] Esik altinda kalan islemler de takip ediliyor

---

### 4.3 e-Defter Entegrasyonu

#### Gereksinim

e-Defter uygulamasi kapsaminda yevmiye defteri ve defter-i kebir'in XBRL-GL formatinda olusturulmasi ve GIB'e iletilmesi.

#### Uygulama Detayi

**e-Defter Akisi:**

```
Muhasebe Kayitlari (Yevmiye fisleri)
    |
    v
XBRL-GL formatinda XML olustur
    |
    v
Mali muhur ile imzala
    |
    v
Berat dosyasi olustur
    |
    v
GIB e-Defter uygulamasina yukle
    |
    v
GIB onay berati al ve sakla
```

**e-Defter Verileri:**

| Defter | Icerik | Format | Donem |
|--------|--------|--------|-------|
| Yevmiye Defteri | Tum muhasebe kayitlari (kronolojik) | XBRL-GL (XML) | Aylik |
| Defter-i Kebir | Hesap bazli dokum | XBRL-GL (XML) | Aylik |
| Berat | Dogrulama dosyasi (hash + imza) | XML | Aylik |

**Entegrasyon Arayuzu:**

```csharp
public interface IELedgerService
{
    // Defter olusturma
    Task<XmlDocument> GenerateJournalAsync(int year, int month);   // Yevmiye
    Task<XmlDocument> GenerateLedgerAsync(int year, int month);    // Kebir
    Task<byte[]> GenerateBeratAsync(int year, int month);          // Berat

    // GIB gonderim
    Task<SubmitResult> SubmitToGibAsync(int year, int month);

    // Dogrulama
    Task<ValidationResult> ValidateAsync(int year, int month);
}
```

#### API / Entegrasyon Notlari

- e-Defter olusturma genellikle muhasebe yazilimi veya ozel entegrator tarafindan yapilir.
- ERP sistemi muhasebe verilerini uygun formatta disa aktarmalidir.
- BA/BS verileri ile e-Defter kayitlari arasinda tutarlilik saglanmalidir.
- GIB e-Defter uygulamasi: https://edefter.gib.gov.tr
- Berat son gonderim tarihi: ilgili ayin son gunundan itibaren 3 ay.

#### Kontrol Listesi

- [ ] Muhasebe kayitlari e-Defter formatina uygun olusturuluyor
- [ ] XBRL-GL XML semalari projeye dahil edildi
- [ ] Berat dosyasi olusturma ve imzalama calisiyor
- [ ] BA/BS ile e-Defter tutarliligi kontrol ediliyor
- [ ] Aylik e-Defter gonderim takvimi takip ediliyor
- [ ] GIB onay berati alinip arsivleniyor

---

## 5. KDV Beyanname Destegi

### 5.1 KDV Oranlari Yonetimi (%1, %10, %20)

#### Gereksinim

Turkiye'deki farkli KDV oranlarinin urun bazli yonetilmesi; oran degisikliklerinin sisteme hizla yansitilmasi; gecmis oranlarin korunmasi.

#### Uygulama Detayi

**KDV Oranlari (Guncel):**

| Oran | Kapsam (Market Ilgili) | Ornekler |
|------|----------------------|----------|
| **%1** | Temel gida maddeleri | Ekmek, un, sut, peynir, pirinc, bulgur, mercimek, nohut, kuru fasulye, taze meyve-sebze, yumurta, cay |
| **%10** | Diger gida, temel ihtiyac | Et, balik, islenmis gida, su, gazete, temizlik malzemeleri (bazilari) |
| **%20** | Genel oran | Alkolsuz icecek, atistirmalik, kozmetik, elektronik, kirtasiye |

**KDV Profil Yonetimi Semasi:**

```sql
CREATE TABLE tax_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL,               -- 'KDV_01', 'KDV_10', 'KDV_20'
    name VARCHAR(100) NOT NULL,
    tax_type VARCHAR(10) DEFAULT 'KDV',
    rate DECIMAL(5,2) NOT NULL,
    gib_tax_code VARCHAR(4) NOT NULL,        -- GIB vergi turu kodu: '0015'
    effective_from DATE NOT NULL,
    effective_to DATE,                        -- NULL = hala gecerli
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(code, effective_from)
);

CREATE TABLE product_tax_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    tax_profile_id UUID NOT NULL REFERENCES tax_profiles(id),
    effective_from DATE NOT NULL,
    effective_to DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID
);

-- Kategori bazli varsayilan KDV orani
CREATE TABLE category_tax_defaults (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES categories(id),
    tax_profile_id UUID NOT NULL REFERENCES tax_profiles(id),
    effective_from DATE NOT NULL,
    effective_to DATE
);

-- Ornek veriler
INSERT INTO tax_profiles (code, name, rate, gib_tax_code, effective_from) VALUES
('KDV_01', 'KDV %1 - Temel Gida', 1.00, '0015', '2024-01-01'),
('KDV_10', 'KDV %10 - Indirimli', 10.00, '0015', '2024-01-01'),
('KDV_20', 'KDV %20 - Genel', 20.00, '0015', '2024-01-01');
```

**KDV Oran Degisikligi Yonetimi:**

```csharp
public class TaxRateChangeService
{
    public async Task<TaxRateChangeResult> ApplyRateChangeAsync(TaxRateChangeRequest request)
    {
        using var transaction = await _dbContext.Database.BeginTransactionAsync();

        // 1. Mevcut profili sonlandir
        var currentProfile = await _dbContext.TaxProfiles
            .FirstAsync(t => t.Code == request.TaxProfileCode && t.IsActive);

        currentProfile.EffectiveTo = request.EffectiveDate.AddDays(-1);
        currentProfile.IsActive = false;

        // 2. Yeni profil olustur
        var newProfile = new TaxProfile
        {
            Code = request.TaxProfileCode,
            Name = currentProfile.Name,
            Rate = request.NewRate,
            GibTaxCode = currentProfile.GibTaxCode,
            EffectiveFrom = request.EffectiveDate,
            IsActive = true
        };
        _dbContext.TaxProfiles.Add(newProfile);
        await _dbContext.SaveChangesAsync();

        // 3. Etkilenen urunlerin mapping'lerini guncelle
        var affectedMappings = await _dbContext.ProductTaxMappings
            .Where(m => m.TaxProfileId == currentProfile.Id && m.EffectiveTo == null)
            .ToListAsync();

        foreach (var mapping in affectedMappings)
        {
            mapping.EffectiveTo = request.EffectiveDate.AddDays(-1);
            _dbContext.ProductTaxMappings.Add(new ProductTaxMapping
            {
                ProductId = mapping.ProductId,
                TaxProfileId = newProfile.Id,
                EffectiveFrom = request.EffectiveDate
            });
        }

        // 4. Fiyat listelerini guncelle (KDV dahil fiyatlar)
        int priceUpdateCount = 0;
        if (request.UpdateRetailPrices)
        {
            priceUpdateCount = await _pricingService
                .RecalculatePricesForTaxChangeAsync(currentProfile.Rate, newProfile.Rate, affectedMappings);
        }

        await _dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        // 5. POS terminallerine bildirim (Redis pub/sub)
        await _posNotificationService.NotifyTaxRateChangeAsync(
            request.TaxProfileCode, request.NewRate, request.EffectiveDate);

        _logger.LogWarning(
            "KDV oran degisikligi uygulandi: {Code} %{OldRate} -> %{NewRate}, " +
            "Etkilenen urun: {Count}, Gecerlilik: {Date}",
            request.TaxProfileCode, currentProfile.Rate, newProfile.Rate,
            affectedMappings.Count, request.EffectiveDate);

        return new TaxRateChangeResult
        {
            AffectedProducts = affectedMappings.Count,
            PricesUpdated = priceUpdateCount,
            EffectiveDate = request.EffectiveDate
        };
    }
}
```

#### API / Entegrasyon Notlari

- KDV oranlari **parametrik** yonetilir; kod icinde sabit deger (hardcoded) bulunmaz.
- Oran degisiklikleri **gecerlilik tarihi** ile uygulanir; gecmis satislar etkilenmez.
- POS terminallerine oran degisikligi **anlik** bildirilir (Redis pub/sub veya SignalR).
- e-Faturada KDV bilgileri UBL-TR `TaxTotal` / `TaxSubtotal` alanlarina yazilir.
- Satis kalemlerinde KDV orani ve tutari **ayri kolonlarda** kaydedilir.

#### Kontrol Listesi

- [ ] KDV oranlari veritabaninda parametrik yonetiliyor (hardcoded degil)
- [ ] Tum urunler bir KDV profiline atanmis
- [ ] Oran degisikligi proseduru belgelenmis ve test edilmis
- [ ] POS terminallerine anlik oran bildirimi calisiyor
- [ ] e-Faturada KDV bilgileri dogru yaziliyor
- [ ] Gecerlilik tarihi bazli oran yonetimi aktif
- [ ] Oran degisikligi gecmisi saklanıyor

---

### 5.2 Indirilecek / Hesaplanan KDV Takibi

#### Gereksinim

Alis faturalarindaki KDV'nin (indirilecek KDV) ve satis faturalarindaki KDV'nin (hesaplanan KDV) ayri takip edilmesi; KDV beyannamesi icin gerekli verilerin hazirlanmasi.

#### Uygulama Detayi

**KDV Hesap Yapisi:**

```
Hesaplanan KDV (Satislardan)           Indirilecek KDV (Alislardan)
+-- 391.01 - Hesaplanan KDV %1         +-- 191.01 - Indirilecek KDV %1
+-- 391.10 - Hesaplanan KDV %10        +-- 191.10 - Indirilecek KDV %10
+-- 391.20 - Hesaplanan KDV %20        +-- 191.20 - Indirilecek KDV %20

Sonuc:
+-- Hesaplanan > Indirilecek --> Odenecek KDV (360 hesap)
+-- Hesaplanan < Indirilecek --> Sonraki aya devreden KDV (190 hesap)
```

**Aylik KDV Ozet Sorgusu:**

```sql
WITH hesaplanan AS (
    SELECT
        sil.tax_rate AS kdv_orani,
        SUM(sil.line_amount) AS matrah,
        SUM(sil.tax_amount) AS kdv_tutari
    FROM sales_invoice_lines sil
    JOIN sales_invoices si ON sil.invoice_id = si.id
    WHERE si.invoice_date >= @period_start
      AND si.invoice_date < @period_end
      AND si.status IN ('completed', 'accepted')
    GROUP BY sil.tax_rate
),
indirilen AS (
    SELECT
        pil.tax_rate AS kdv_orani,
        SUM(pil.line_amount) AS matrah,
        SUM(pil.tax_amount) AS kdv_tutari
    FROM purchase_invoice_lines pil
    JOIN purchase_invoices pi ON pil.invoice_id = pi.id
    WHERE pi.invoice_date >= @period_start
      AND pi.invoice_date < @period_end
      AND pi.status = 'approved'
    GROUP BY pil.tax_rate
),
onceki_donem_devreden AS (
    SELECT carry_over_amount
    FROM kdv_period_summary
    WHERE period_year = @year AND period_month = @month - 1
)
SELECT
    COALESCE(h.kdv_orani, i.kdv_orani) AS kdv_orani,
    COALESCE(h.matrah, 0) AS satis_matrahi,
    COALESCE(h.kdv_tutari, 0) AS hesaplanan_kdv,
    COALESCE(i.matrah, 0) AS alis_matrahi,
    COALESCE(i.kdv_tutari, 0) AS indirilen_kdv,
    COALESCE(h.kdv_tutari, 0) - COALESCE(i.kdv_tutari, 0) AS fark
FROM hesaplanan h
FULL OUTER JOIN indirilen i ON h.kdv_orani = i.kdv_orani
ORDER BY COALESCE(h.kdv_orani, i.kdv_orani);
```

**KDV Donem Ozet Tablosu:**

```sql
CREATE TABLE kdv_period_summary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    period_year INT NOT NULL,
    period_month INT NOT NULL,
    calculated_kdv_1 DECIMAL(18,2) DEFAULT 0,    -- %1 hesaplanan
    calculated_kdv_10 DECIMAL(18,2) DEFAULT 0,   -- %10 hesaplanan
    calculated_kdv_20 DECIMAL(18,2) DEFAULT 0,   -- %20 hesaplanan
    total_calculated_kdv DECIMAL(18,2) NOT NULL,
    deductible_kdv_1 DECIMAL(18,2) DEFAULT 0,    -- %1 indirilecek
    deductible_kdv_10 DECIMAL(18,2) DEFAULT 0,   -- %10 indirilecek
    deductible_kdv_20 DECIMAL(18,2) DEFAULT 0,   -- %20 indirilecek
    total_deductible_kdv DECIMAL(18,2) NOT NULL,
    previous_carry_over DECIMAL(18,2) DEFAULT 0,  -- Onceki donemden devreden
    payable_kdv DECIMAL(18,2) DEFAULT 0,          -- Odenecek KDV
    carry_over_amount DECIMAL(18,2) DEFAULT 0,    -- Sonraki doneme devreden
    status VARCHAR(20) DEFAULT 'CALCULATED',       -- CALCULATED, REVIEWED, FINAL
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(period_year, period_month)
);
```

#### API / Entegrasyon Notlari

```csharp
public class KdvTrackingService
{
    public async Task<KdvPeriodSummary> CalculateMonthlySummaryAsync(int year, int month)
    {
        var calculated = await GetCalculatedKdvByRateAsync(year, month);
        var deductible = await GetDeductibleKdvByRateAsync(year, month);
        var previousCarryOver = await GetPreviousCarryOverAsync(year, month);

        var totalCalculated = calculated.Sum(c => c.TaxAmount);
        var totalDeductible = deductible.Sum(d => d.TaxAmount);
        var netKdv = totalCalculated - totalDeductible - previousCarryOver;

        return new KdvPeriodSummary
        {
            Year = year,
            Month = month,
            CalculatedByRate = calculated,
            DeductibleByRate = deductible,
            TotalCalculatedKdv = totalCalculated,
            TotalDeductibleKdv = totalDeductible,
            PreviousCarryOver = previousCarryOver,
            PayableKdv = netKdv > 0 ? netKdv : 0,
            CarryOverAmount = netKdv < 0 ? Math.Abs(netKdv) : 0
        };
    }
}
```

#### Kontrol Listesi

- [ ] Hesaplanan ve indirilecek KDV ayri takip ediliyor
- [ ] Devreden KDV otomatik hesaplaniyor (onceki donemden)
- [ ] KDV oran bazli matrah ve vergi tutarlari izleniyor
- [ ] Muhasebe hesap plani (191, 391, 360, 190) ile uyumlu
- [ ] Aylik KDV mutabakati yapiliyor
- [ ] Iade islemlerinde KDV duzeltmesi dogru yapiliyor

---

### 5.3 KDV Beyanname Raporu

#### Gereksinim

Aylik KDV beyannamesi (KDV-1) icin gerekli verilerin sistematik olarak hazirlanmasi, raporlanmasi ve muhasebe muesaviri/danismanina iletilmesi.

#### Uygulama Detayi

**KDV-1 Beyanname Rapor Ornegi:**

```
================================================================
KDV-1 BEYANNAME RAPORU
================================================================
Donem:     Mart 2026
Mukellef:  Market Zinciri A.S.
VKN:       XXXXXXXXXX

----------------------------------------------------------------
HESAPLANAN KDV (Satislardan)
----------------------------------------------------------------
KDV Orani    Matrah (TL)         KDV Tutari (TL)
%1           1.250.000,00        12.500,00
%10          3.800.000,00        380.000,00
%20          2.150.000,00        430.000,00
----------------------------------------------------------------
TOPLAM       7.200.000,00        822.500,00

----------------------------------------------------------------
INDIRILECEK KDV (Alislardan)
----------------------------------------------------------------
KDV Orani    Matrah (TL)         KDV Tutari (TL)
%1           1.100.000,00        11.000,00
%10          3.200.000,00        320.000,00
%20          1.800.000,00        360.000,00
----------------------------------------------------------------
TOPLAM       6.100.000,00        691.000,00

----------------------------------------------------------------
SONUC
----------------------------------------------------------------
Hesaplanan KDV:                  822.500,00
Indirilecek KDV:                -691.000,00
Onceki Donem Devreden:                0,00
----------------------------------------------------------------
ODENECEK KDV:                    131.500,00
================================================================
```

**Rapor Servisi:**

```csharp
[ApiController]
[Route("api/v1/kdv")]
public class KdvController : ControllerBase
{
    [HttpGet("report/{year}/{month}")]
    public async Task<IActionResult> GetKdvReport(int year, int month)
    {
        var report = await _kdvService.CalculateMonthlySummaryAsync(year, month);
        return Ok(report);
    }

    [HttpGet("report/{year}/{month}/export")]
    public async Task<IActionResult> ExportKdvReport(
        int year, int month, [FromQuery] string format = "pdf")
    {
        var report = await _kdvService.CalculateMonthlySummaryAsync(year, month);

        return format switch
        {
            "pdf" => File(
                await _exportService.ToPdfAsync(report),
                "application/pdf",
                $"kdv_rapor_{year}_{month:D2}.pdf"),
            "excel" => File(
                await _exportService.ToExcelAsync(report),
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                $"kdv_rapor_{year}_{month:D2}.xlsx"),
            "xml" => File(
                await _exportService.ToBeyanameXmlAsync(report),
                "application/xml",
                $"kdv_beyanname_{year}_{month:D2}.xml"),
            _ => BadRequest("Gecersiz format. Desteklenen: pdf, excel, xml")
        };
    }

    [HttpGet("reconciliation/{year}/{month}")]
    public async Task<IActionResult> GetReconciliation(int year, int month)
    {
        // KDV mutabakat raporu
        // Satis toplamlari vs KDV hesaplama karsilastirmasi
        var reconciliation = await _kdvService.ReconcileAsync(year, month);
        return Ok(reconciliation);
    }

    [HttpGet("trend")]
    public async Task<IActionResult> GetTrend([FromQuery] int months = 12)
    {
        // Son X ayin KDV trendi
        var trend = await _kdvService.GetTrendAsync(months);
        return Ok(trend);
    }
}
```

#### API / Entegrasyon Notlari

- KDV beyannamesi **e-Beyanname** sistemi uzerinden verilir.
- Sistem, beyanname verilerini hazirlar; beyanname gonderimi genellikle SMMM/YMM tarafindan yapilir.
- XML formatinda disa aktarim ile muhasebe yazilimina veri aktarilabilir.
- Beyanname son gun: takip eden ayin 28'i (genellikle).
- Odenecek KDV son odeme tarihi: takip eden ayin 28'i.

#### Kontrol Listesi

- [ ] KDV beyanname raporu servisi implementasyonu tamamlandi
- [ ] PDF, Excel ve XML disa aktarim destekleniyor
- [ ] KDV mutabakat raporu calisiyor
- [ ] Aylik beyanname hatirlaticisi aktif (20. gun uyari, 25. gun acil)
- [ ] Muhasebe musaviri ile veri formati uyumu saglandi
- [ ] Onceki donemden devreden KDV otomatik aktariliyor
- [ ] KDV trend raporu (son 12 ay) calisiyor

---

## 6. Vergi Mevzuati

### 6.1 Fatura Zorunlulugu Limitleri

#### Gereksinim

VUK uyarinca belirli tutarin uzerindeki satislarda fatura duzenleme zorunlulugunun karsilanmasi; altindaki satislarda perakende satis fisi (OKC fisi) duzenlenmesi. Limit her yil GIB tarafindan guncellenir.

#### Uygulama Detayi

**Fatura Duzenleme Kurallari:**

| Durum | Belge Turu | Aciklama |
|-------|-----------|----------|
| Tutar < Fatura limiti, musteri fatura istemedi | OKC fisi | Yazar kasa fisi yeterli |
| Tutar < Fatura limiti, musteri fatura istedi | e-Arsiv fatura | Tutardan bagimsiz, talep halinde fatura kesilmeli |
| Tutar >= Fatura limiti | e-Arsiv fatura | Zorunlu fatura duzenleme |
| B2B satis (kurumsal musteri, VKN bilgisi var) | e-Fatura / e-Arsiv | Her durumda fatura |
| Internet satisi | e-Arsiv fatura | Her durumda zorunlu |

**Sistem Parametresi:**

```sql
INSERT INTO system_parameters (key, value, description, category, updated_at)
VALUES (
    'FATURA_LIMIT',
    '6900.00',
    '2024 yili fatura duzenleme limiti (VUK)',
    'TAX',
    '2024-01-01'
);
-- Not: Her yil Ocak ayinda GIB duyurusuna gore guncellenir
```

**Belge Turu Belirleme Servisi:**

```csharp
public class InvoiceRequirementService
{
    public async Task<DocumentTypeResult> DetermineDocumentTypeAsync(Sale sale)
    {
        var limit = await _parameterService.GetAsync<decimal>("FATURA_LIMIT");

        // B2B satis (kurumsal musteri)
        if (sale.Customer?.TaxNumber != null && sale.Customer.IsCompany)
        {
            var isEInvoiceTaxpayer = await _gibService
                .IsEInvoiceTaxpayerAsync(sale.Customer.TaxNumber);

            return new DocumentTypeResult
            {
                DocumentType = isEInvoiceTaxpayer
                    ? DocumentType.EInvoice
                    : DocumentType.EArchiveInvoice,
                Reason = isEInvoiceTaxpayer
                    ? "Alici e-Fatura mukellefi"
                    : "Alici kurumsal musteri (e-Arsiv)"
            };
        }

        // Internet satisi
        if (sale.Channel == SaleChannel.Online)
        {
            return new DocumentTypeResult
            {
                DocumentType = DocumentType.EArchiveInvoice,
                Reason = "Internet satisi - e-Arsiv zorunlu"
            };
        }

        // B2C satis - tutar veya musteri talebi kontrolu
        if (sale.TotalAmount >= limit || sale.CustomerRequestedInvoice)
        {
            return new DocumentTypeResult
            {
                DocumentType = DocumentType.EArchiveInvoice,
                Reason = sale.TotalAmount >= limit
                    ? $"Tutar fatura limitini asiyor ({limit:N2} TL)"
                    : "Musteri fatura talep etti"
            };
        }

        return new DocumentTypeResult
        {
            DocumentType = DocumentType.OkcReceipt,
            Reason = "Tutar fatura limiti altinda, OKC fisi yeterli"
        };
    }
}
```

#### API / Entegrasyon Notlari

- Fatura limiti `system_parameters` tablosunda saklanir ve yillik guncellenir.
- GIB e-Fatura mukellef sorgulama servisi ile alicinin e-fatura mukellefi olup olmadigi kontrol edilir.
- POS ekraninda kasiyere belge turu otomatik gosterilir.
- Limit guncelleme hatirlaticisi her yil Ocak ayinda DevOps/muhasebe ekibine gonderilir.

#### Kontrol Listesi

- [ ] Fatura limiti parametrik olarak yonetiliyor
- [ ] B2B/B2C ayrimi otomatik yapiliyor
- [ ] GIB mukellef sorgulama entegrasyonu calisiyor
- [ ] Musteri fatura talebi POS'tan alinabiliyor
- [ ] Internet satislarinda zorunlu e-Arsiv kontrolu aktif
- [ ] Yillik limit guncelleme hatirlaticisi tanimli

---

### 6.2 Perakende Satis Vesikasi Kurallari

#### Gereksinim

OKC fislerinin VUK ve ilgili teblilere uygun duzenlenmesi; fis uzerinde bulunmasi gereken bilgilerin eksiksiz olmasi.

#### Uygulama Detayi

**OKC Fisi Zorunlu Bilgileri:**

| Bilgi | Aciklama | Ornk |
|-------|----------|------|
| Isletme adi/unvani | Market Zinciri A.S. | Baslik |
| Magaza adresi | Magaza tam adresi | Baslik |
| VKN/TCKN | Vergi kimlik numarasi | Baslik |
| Vergi dairesi | Bagli vergi dairesi | Baslik |
| Fis numarasi | Otomatik artan sira no | Baslik |
| Tarih ve saat | Islem tarihi ve saati | Baslik |
| Urun adi ve miktari | Her kalem icin | Gövde |
| Birim fiyat | KDV dahil | Gövde |
| KDV orani | Her kalem icin (%, %1, %10, %20) | Gövde |
| KDV tutari | Toplam KDV (oran bazli kirilim) | Alt |
| Genel toplam | KDV dahil toplam tutar | Alt |
| Odeme sekli | Nakit, Kredi karti, vb. | Alt |
| OKC sicil numarasi | Cihaz mali sicil no | Alt |
| Mali belge isareti (MF) | Mali fis oldugunu gosterir | Alt |
| QR Kod | GIB dogrulama QR kodu | Alt |

**Fis Formati:**

```csharp
public class ReceiptFormatter
{
    public string FormatReceipt(Sale sale, StoreInfo store, OkcInfo okc)
    {
        var sb = new StringBuilder();

        // Baslik
        sb.AppendLine(CenterText(store.CompanyName, 40));
        sb.AppendLine(CenterText(store.Name, 40));
        sb.AppendLine(CenterText(store.Address, 40));
        sb.AppendLine($"  VKN: {store.TaxNumber}  VD: {store.TaxOffice}");
        sb.AppendLine(new string('=', 40));
        sb.AppendLine($"  Fis No: {sale.ReceiptNumber}");
        sb.AppendLine($"  {sale.Date:dd.MM.yyyy}  {sale.Date:HH:mm:ss}");
        sb.AppendLine($"  Kasiyer: {sale.CashierName}");
        sb.AppendLine(new string('-', 40));

        // Kalemler
        foreach (var item in sale.Items)
        {
            sb.AppendLine($"  {TruncateOrPad(item.Name, 24)}");
            sb.AppendLine($"    {item.Quantity:N3} x {item.UnitPrice:N2}" +
                         $"  *{item.KdvRate}  {item.TotalPrice:N2}");
        }

        sb.AppendLine(new string('-', 40));

        // KDV kirilimi
        sb.AppendLine("  KDV KIRILIMI:");
        foreach (var kdvGroup in sale.Items.GroupBy(i => i.KdvRate))
        {
            var matrah = kdvGroup.Sum(i => i.TotalPrice / (1 + kdvGroup.Key / 100m));
            var kdvTutar = kdvGroup.Sum(i => i.TotalPrice) - matrah;
            sb.AppendLine($"    %{kdvGroup.Key:N0}  Matrah:{matrah:N2}  KDV:{kdvTutar:N2}");
        }

        sb.AppendLine(new string('-', 40));
        sb.AppendLine($"  TOPLAM KDV:        {sale.TotalTax:N2} TL");
        sb.AppendLine($"  GENEL TOPLAM:      {sale.TotalAmount:N2} TL");
        sb.AppendLine(new string('=', 40));

        // Odeme bilgisi
        foreach (var payment in sale.Payments)
        {
            sb.AppendLine($"  {payment.Method}:   {payment.Amount:N2} TL");
        }

        if (sale.ChangeAmount > 0)
            sb.AppendLine($"  PARA USTU:         {sale.ChangeAmount:N2} TL");

        sb.AppendLine(new string('-', 40));
        sb.AppendLine($"  {okc.SerialNumber}");
        sb.AppendLine($"  MF  Z:{okc.LastZNumber}  EKU:{sale.EkuNumber}");
        sb.AppendLine($"  [QR KOD]");

        return sb.ToString();
    }
}
```

#### Kontrol Listesi

- [ ] OKC fisi tum zorunlu bilgileri iceriyor
- [ ] KDV orani kalem bazinda gosteriliyor
- [ ] KDV kirilimi (oran bazli matrah ve tutar) fiste yer aliyor
- [ ] Mali belge isareti (MF) basiliyor
- [ ] QR kod fise ekleniyor (GIB dogrulama)
- [ ] Fis numarasi surekli ve ardisik
- [ ] Iade fisi formati ayri tanimlanmis
- [ ] Urun adi kisaltmalari anlasilir duzeyde

---

### 6.3 Urun Bazli Vergi Profili Yonetimi

#### Gereksinim

Her urunun dogru KDV orani ile satilmasinin garanti altina alinmasi; yeni urun girislerinde varsayilan KDV atamasinin yapilmasi; OTV, ek vergi gibi ilave vergi gereksinimlerinin yonetilmesi.

#### Uygulama Detayi

**Vergi Profili Atama Hiyerarsisi:**

```
Urun Bazli Vergi Profili (Oncelik 1 - en yuksek)
    |
    +-- Tanimli degilse --> Alt Kategori Varsayilani (Oncelik 2)
                                |
                                +-- Tanimli degilse --> Ana Kategori Varsayilani (Oncelik 3)
                                                            |
                                                            +-- Tanimli degilse --> Genel Oran %20 (Oncelik 4)
```

**Vergi Profili Servisi:**

```csharp
public class ProductTaxService
{
    public async Task<TaxProfile> GetEffectiveTaxProfileAsync(Guid productId, DateTime? date = null)
    {
        var effectiveDate = date ?? DateTime.Today;

        // 1. Urun bazli profil
        var productTax = await _dbContext.ProductTaxMappings
            .Where(m => m.ProductId == productId
                && m.EffectiveFrom <= effectiveDate
                && (m.EffectiveTo == null || m.EffectiveTo >= effectiveDate))
            .Include(m => m.TaxProfile)
            .OrderByDescending(m => m.EffectiveFrom) // En guncel
            .FirstOrDefaultAsync();

        if (productTax != null)
            return productTax.TaxProfile;

        // 2. Kategori varsayilani (alt -> ust hiyerarsi)
        var product = await _dbContext.Products
            .Include(p => p.Category).ThenInclude(c => c.ParentCategory)
            .FirstAsync(p => p.Id == productId);

        var categoryId = product.CategoryId;
        while (categoryId != null)
        {
            var categoryTax = await _dbContext.CategoryTaxDefaults
                .Where(c => c.CategoryId == categoryId
                    && c.EffectiveFrom <= effectiveDate
                    && (c.EffectiveTo == null || c.EffectiveTo >= effectiveDate))
                .Include(c => c.TaxProfile)
                .FirstOrDefaultAsync();

            if (categoryTax != null)
                return categoryTax.TaxProfile;

            // Ust kategoriye cik
            var category = await _dbContext.Categories.FindAsync(categoryId);
            categoryId = category?.ParentCategoryId;
        }

        // 3. Genel oran (%20)
        return await _dbContext.TaxProfiles
            .FirstAsync(t => t.Code == "KDV_20" && t.IsActive);
    }

    // Vergi profili atanmamis veya hatali urunleri tespit et
    public async Task<List<TaxMismatchReport>> FindMismatchesAsync()
    {
        var allProducts = await _dbContext.Products
            .Include(p => p.Category)
            .Include(p => p.TaxMappings).ThenInclude(m => m.TaxProfile)
            .Where(p => p.IsActive)
            .ToListAsync();

        var mismatches = new List<TaxMismatchReport>();

        foreach (var product in allProducts)
        {
            var currentMapping = product.TaxMappings
                .FirstOrDefault(m => m.EffectiveTo == null);

            if (currentMapping == null)
            {
                mismatches.Add(new TaxMismatchReport
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    Category = product.Category.Name,
                    Issue = "Vergi profili atanmamis",
                    Severity = "HIGH"
                });
            }
        }

        return mismatches;
    }
}
```

**Toplu KDV Atama (Kategori Bazli):**

```csharp
public class BulkTaxAssignmentService
{
    public async Task<BulkAssignResult> AssignTaxByCategoryAsync(
        Guid categoryId, Guid taxProfileId, bool includeSubCategories = true)
    {
        var categoryIds = new List<Guid> { categoryId };

        if (includeSubCategories)
        {
            categoryIds.AddRange(await GetAllSubCategoryIdsAsync(categoryId));
        }

        // Hali hazirda aktif profili olan urunleri atla
        var productsWithoutTax = await _dbContext.Products
            .Where(p => categoryIds.Contains(p.CategoryId))
            .Where(p => p.IsActive)
            .Where(p => !p.TaxMappings.Any(m => m.EffectiveTo == null))
            .ToListAsync();

        foreach (var product in productsWithoutTax)
        {
            _dbContext.ProductTaxMappings.Add(new ProductTaxMapping
            {
                ProductId = product.Id,
                TaxProfileId = taxProfileId,
                EffectiveFrom = DateTime.Today,
                CreatedBy = _currentUser.Id
            });
        }

        await _dbContext.SaveChangesAsync();

        return new BulkAssignResult
        {
            AssignedCount = productsWithoutTax.Count,
            SkippedCount = 0,
            CategoryName = (await _dbContext.Categories.FindAsync(categoryId))?.Name
        };
    }
}
```

**Ilave Vergi Yonetimi (OTV, Ek Vergi):**

```sql
CREATE TABLE product_additional_taxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id),
    tax_type VARCHAR(20) NOT NULL,          -- 'OTV', 'EK_VERGI', 'CEVRE_VERGISI'
    tax_name VARCHAR(100) NOT NULL,
    calculation_type VARCHAR(10) NOT NULL,   -- 'PERCENT', 'FIXED'
    rate DECIMAL(5,2),                       -- Yuzde oran (PERCENT icin)
    fixed_amount DECIMAL(18,2),              -- Sabit tutar (FIXED icin)
    gib_tax_code VARCHAR(4),                 -- GIB vergi turu kodu
    effective_from DATE NOT NULL,
    effective_to DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### API / Entegrasyon Notlari

```csharp
[ApiController]
[Route("api/v1/tax")]
public class TaxManagementController : ControllerBase
{
    [HttpGet("product/{productId}/effective")]
    public async Task<IActionResult> GetEffectiveTax(Guid productId, [FromQuery] DateTime? date)
    {
        var taxProfile = await _taxService.GetEffectiveTaxProfileAsync(
            productId, date ?? DateTime.Today);
        var additionalTaxes = await _taxService.GetAdditionalTaxesAsync(productId);
        return Ok(new { kdv = taxProfile, additionalTaxes });
    }

    [HttpPost("bulk-assign")]
    [Authorize(Policy = "ProductManager")]
    public async Task<IActionResult> BulkAssign([FromBody] BulkTaxAssignRequest request)
    {
        var result = await _bulkService.AssignTaxByCategoryAsync(
            request.CategoryId, request.TaxProfileId, request.IncludeSubCategories);
        return Ok(result);
    }

    [HttpGet("mismatches")]
    public async Task<IActionResult> GetMismatches()
    {
        var mismatches = await _taxService.FindMismatchesAsync();
        return Ok(new { count = mismatches.Count, items = mismatches });
    }

    [HttpGet("unassigned-products")]
    public async Task<IActionResult> GetUnassignedProducts()
    {
        // Vergi profili atanmamis urunler
        var products = await _dbContext.Products
            .Where(p => p.IsActive)
            .Where(p => !p.TaxMappings.Any(m => m.EffectiveTo == null))
            .Select(p => new { p.Id, p.Name, p.Barcode, Category = p.Category.Name })
            .ToListAsync();
        return Ok(products);
    }

    [HttpGet("rates/history")]
    public async Task<IActionResult> GetRateHistory([FromQuery] string taxCode)
    {
        var history = await _dbContext.TaxProfiles
            .Where(t => t.Code == taxCode)
            .OrderByDescending(t => t.EffectiveFrom)
            .ToListAsync();
        return Ok(history);
    }
}
```

#### Kontrol Listesi

- [ ] Tum urunler bir vergi profiline atanmis
- [ ] Kategori bazli varsayilan vergi profilleri tanimli
- [ ] Yeni urun eklemede otomatik vergi profili ataniyor (hiyerarsi)
- [ ] Vergi profili atanmamis urun raporu mevcut ve dzenli kontrol ediliyor
- [ ] OTV/ek vergi gerektiren urunler icin ilave vergi tanimlanmis
- [ ] KDV orani degisiklik gecmisi saklaniyor
- [ ] Toplu KDV atama/guncelleme fonksiyonu calisiyor
- [ ] Mevzuat degisikliklerini takip edecek sorumlu kisi atanmis
- [ ] Yillik KDV oran guncelleme proseduru belgelenmis
