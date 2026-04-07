# 025_CUSTOMER_MODULE

## Kapsam
Müşteri modülünü uygula: müşteri yönetimi, sadakat puanı, market kartı (ön ödemeli / hediye kartı) yönetimi.

---

## Entity'ler

### Müşteri
- **Customer**: Code (auto, CUS-000001), FullName, Phone (benzersiz), Email (nullable), TaxNumber (nullable), Type (enum: Individual, Corporate), IsActive, LoyaltyPoints, TotalPurchaseAmount, Notes
- **CustomerAddress**: CustomerId, Title, AddressLine, City, District, PostalCode, IsDefault

### Market Kartı
- **CardCategory**: Name, Description, DiscountRate (nullable — kategori bazlı otomatik indirim %), Color (hex — kart rengi/badge), IsReloadable (bool), DefaultExpiryMonths (nullable — null=süresiz), MinLoadAmount, MaxLoadAmount, MaxBalance, IsActive
- **Card**: CardNumber (benzersiz, auto veya manuel — barkodlu/QR'lı fiziksel kart veya dijital), CardCategoryId, CustomerId (nullable — anonim kart destekli), Status (enum: Active, Suspended, Expired, Cancelled), Balance, TotalLoaded, TotalSpent, ActivatedAt, ExpiresAt (nullable), Pin (nullable, hash'li — opsiyonel güvenlik), IssuedBy, IssuedAt, Notes
- **CardTransaction**: CardId, TransactionType (enum: Load, Purchase, Refund, Adjustment, Transfer, Expiry), Amount, BalanceBefore, BalanceAfter, ReferenceDocumentType (nullable — Sale, SaleReturn, ManualAdjustment), ReferenceDocumentId (nullable), StoreId (nullable), CashSessionId (nullable), TransactionDate, ProcessedBy, Notes
- **CardLoadRequest**: CardId, Amount, PaymentMethod (enum: Cash, CreditCard, DebitCard, BankTransfer), Status (enum: Pending, Completed, Cancelled, Failed), RequestedBy, ProcessedBy, ProcessedAt, Reference (makbuz/slip no), Notes

---

## Kart Kategorileri Örnekleri
```
| Kategori         | Yüklenebilir | İndirim | Süre     | Kullanım            |
|------------------|--------------|---------|----------|---------------------|
| Personel Kartı   | Evet         | %10     | Süresiz  | Çalışan alışverişi  |
| Hediye Kartı     | Hayır        | %0      | 12 ay    | Hediye olarak veril |
| VIP Müşteri      | Evet         | %5      | Süresiz  | Sadık müşteriler    |
| Kurumsal Kart    | Evet         | %3      | 12 ay    | Kurumsal anlaşma    |
| Yemek Kartı      | Evet         | %0      | Süresiz  | Yemek harcamaları   |
```

---

## İş Kuralları

### Müşteri
- Telefon numarası benzersiz (müşteri tanımlama anahtarı)
- Müşteri oluşturulduğunda otomatik CurrentAccount oluşturulur (Finance)
- POS'ta satışa müşteri bağlama opsiyonel (telefon ile hızlı arama)
- Sadakat puanı: her satışta belirli oranda puan kazanılır (SystemSetting'den oran)
- Puanlar bir sonraki satışta indirim olarak kullanılabilir

### Kart Genel
- Kart numarası benzersiz, barkod veya QR olarak basılabilir
- Kart müşteriye bağlanabilir veya anonim olabilir (hediye kartı)
- Anonim kart → müşteriye sonradan bağlanabilir
- Kart durumları:
  - **Active**: kullanılabilir
  - **Suspended**: geçici askı (kayıp/çalıntı bildirimi)
  - **Expired**: süresi dolmuş (ExpiresAt geçmiş)
  - **Cancelled**: iptal edilmiş (bakiye iade edilebilir)
- Pin koruması opsiyonel (kategori bazlı ayar)

### Bakiye Yükleme
- Yükleme **admin panel ve POS** üzerinden yapılabilir
- Admin panel: tam yükleme yetkisi (tüm ödeme yöntemleri, toplu yükleme)
- POS: nakit ve kart ile yükleme (kasiyer yetkisi dahilinde, SystemSetting `Cards.AllowPosLoading=true`)
- Yükleme yetkisi: Permission `Customer.LoadCard` (admin), `POS.LoadCard` (kasiyer)
- MinLoadAmount / MaxLoadAmount kontrolü (kategori bazlı)
- MaxBalance kontrolü: yükleme sonrası bakiye MaxBalance'ı aşamaz
- Yükleme ödeme yöntemi: nakit, kredi kartı, banka kartı, havale
- Her yükleme CardTransaction (Load) oluşturur
- Yükleme kaydı: kim, ne zaman, ne kadar, hangi ödeme yöntemiyle — tam izlenebilirlik
- Yüklenebilir olmayan kart (IsReloadable=false): sadece ilk yükleme, sonra yükleme engeli (hediye kartı)
- Toplu yükleme: birden fazla karta aynı anda yükleme (Excel import veya seçim + tutar)

### Kart ile Ödeme (POS)
- POS'ta ödeme yöntemi olarak "Market Kartı" seçilir
- Kart numarası barkod/QR okutma veya manuel giriş
- Pin gerekiyorsa → numpad ile pin girişi
- Bakiye kontrolü: yeterli bakiye yoksa → hata mesajı + kalan bakiye gösterimi
- Kısmi ödeme: kart bakiyesi yetmezse kalan tutar başka yöntemle ödenebilir (split payment)
- Satış tamamlandığında → CardTransaction (Purchase) oluşur
- Kategori indirimi: kart kategorisinde DiscountRate varsa → otomatik indirim uygulanır (promosyonlarla birlikte çalışır, MinPrice kontrolü geçerli)

### Kart ile İade
- Kart ile ödenen satışın iadesi → bakiye karta geri yüklenir
- CardTransaction (Refund) oluşur
- İade miktarı orijinal kart ödemesini aşamaz

### Kart Süresi Dolma
- Arka plan iş: günlük kontrol → ExpiresAt geçmiş kartlar → Status=Expired
- Expired kart ile ödeme yapılamaz
- Expired kartın bakiyesi: iş kuralına göre (SystemSetting)
  - Bakiye iade edilir VEYA
  - Bakiye sıfırlanır (CardTransaction: Expiry)

### Kart Transfer
- Bir karttan başka bir karta bakiye transferi (admin yetkili)
- CardTransaction (Transfer): kaynak karttan çıkış, hedef karta giriş

---

## API Endpoint'leri
```
# ── Müşteri ──
GET    /api/v1/customers              → sayfalı, AG Grid
GET    /api/v1/customers/{id}         → detay (address, cari bakiye, puan, kartlar dahil)
POST   /api/v1/customers              → 201
PUT    /api/v1/customers/{id}         → 200
DELETE /api/v1/customers/{id}         → soft delete → 204
GET    /api/v1/customers/search       → ?phone=xxx VEYA ?query=xxx (POS hızlı arama)
GET    /api/v1/customers/lookup       → Select2: { id, code, fullName, phone }
POST   /api/v1/customers/{id}/addresses → 201
GET    /api/v1/customers/{id}/purchase-history → satış geçmişi (sayfalı)
GET    /api/v1/customers/{id}/account-balance → cari bakiye

# ── Kart Kategorileri ──
GET    /api/v1/card-categories        → liste
POST   /api/v1/card-categories        → 201
PUT    /api/v1/card-categories/{id}   → 200
DELETE /api/v1/card-categories/{id}   → 204 (kart varsa 409)
GET    /api/v1/card-categories/lookup → Select2: { id, name, color, discountRate }

# ── Kart Yönetimi ──
GET    /api/v1/cards                  → sayfalı, AG Grid (category, status, customer filtre)
GET    /api/v1/cards/{id}             → detay (transactions dahil)
POST   /api/v1/cards                  → kart oluştur → 201
PUT    /api/v1/cards/{id}             → güncelle (müşteri bağlama, not)
PUT    /api/v1/cards/{id}/suspend     → askıya al
PUT    /api/v1/cards/{id}/activate    → aktifleştir (askıdan çıkar)
PUT    /api/v1/cards/{id}/cancel      → iptal et
POST   /api/v1/cards/{id}/link-customer → müşteriye bağla (anonim → müşterili)
GET    /api/v1/cards/by-number/{cardNumber} → kart numarası ile sorgula (POS için)

# ── Bakiye Yükleme ──
POST   /api/v1/cards/{id}/load         → bakiye yükle → 201 (Permission: Customer.LoadCard)
POST   /api/v1/cards/bulk-load         → toplu yükleme (cardIds[] + amount) → 200
GET    /api/v1/cards/{id}/load-history  → yükleme geçmişi (AG Grid, tarih/tutar/yükleyen/yöntem)

# ── Kart Hareketleri ──
GET    /api/v1/cards/{id}/transactions → sayfalı, AG Grid (type, tarih filtre)
GET    /api/v1/card-transactions       → tüm kart hareketleri (admin rapor)
    ?cardId&cardCategoryId&transactionType&storeId&dateFrom&dateTo

# ── Kart Transfer ──
POST   /api/v1/cards/transfer         → bakiye transfer (sourceCardId, destCardId, amount) → 201

# ── POS Hızlı Erişim ──
GET    /api/v1/pos/card-lookup         → ?cardNumber=xxx → kart bilgisi + bakiye + kategori indirim
POST   /api/v1/pos/card-validate-pin   → pin doğrulama
```

---

## Bağımlılıklar
- **Identity** → ICurrentUserService
- **Finance** → otomatik CurrentAccount oluşturma, kart yükleme CashTransaction
- **Pricing** → kart kategori indirimi (DiscountRate) uygulama
- **Sales/POS** → satışa müşteri bağlama, kart ile ödeme, puan kazanma/kullanma

---

## Admin Panel Ekranları

### Müşteri
- **Müşteri listesi**: AG Grid (kod, isim, telefon, tip badge, bakiye, puan)
- **Müşteri formu**: bilgi + adresler
- **Müşteri detay**: sekmeli → Bilgi | Adresler | Satış Geçmişi | Cari Hesap | Kartları | Puan Geçmişi

### Kart Kategorileri
- **Kategori listesi**: AG Grid (isim, renk badge, yüklenebilir, indirim %, max bakiye, durum)
- **Kategori formu**: isim, açıklama, renk seçici, indirim oranı, yüklenebilir toggle, min/max yükleme, max bakiye, süre

### Kart Yönetimi
- **Kart listesi**: AG Grid (kart no, kategori badge, müşteri, bakiye, durum badge, son işlem tarihi)
  - Filtreler: kategori, durum, bakiye aralığı
- **Kart oluşturma**: kategori Select2, müşteri Select2 (opsiyonel), ilk bakiye yükleme
- **Kart detay**: sekmeli
  - Bilgi: kart no, kategori, müşteri, durum, bakiye, toplam yüklenen/harcanan
  - Hareketler: AG Grid (tarih, tip badge, tutar, bakiye, mağaza, işlem yapan)
  - Yükleme: yükleme formu (tutar + ödeme yöntemi)
- **Toplu kart oluşturma**: kategori seç + adet gir → seri kart üretimi (hediye kartı senaryosu)

### Kart Raporları
- **Kart bakiye özeti**: kategori bazlı toplam bakiye, aktif kart sayısı
- **Kart hareket raporu**: AG Grid (tarih aralığı, kategori, mağaza filtre)
- **Süresi dolacak kartlar**: AG Grid (kalan gün, bakiye)

---

## POS Akışları

### Kart ile Ödeme
```
1. Ödeme ekranında "Market Kartı" butonu
2. Kart numarası okutma (barkod/QR) veya manuel giriş
3. Kart bilgisi gösterilir: kategori, bakiye, müşteri (varsa)
4. Pin gerekiyorsa → numpad pin girişi
5. Ödeme tutarı girişi (varsayılan: kalan tutar)
   - Bakiye yeterliyse → tam ödeme
   - Bakiye yetersizse → kart bakiyesi kadar ödeme + kalan split
6. Kart kategori indirimi varsa → otomatik uygulanır (sepette gösterilir)
7. Satış tamamlandığında → CardTransaction (Purchase)
```

### POS'ta Bakiye Yükleme
```
1. POS ana ekranda "Kart İşlemleri" butonu (F9)
2. Kart okutma
3. "Bakiye Yükle" seç
4. Tutar gir (min/max kontrolü)
5. Ödeme yöntemi seç (nakit/kart)
6. Onayla → CardTransaction (Load) + CashTransaction oluşur
7. Yeni bakiye gösterilir
```

### POS'ta Bakiye Sorgulama
```
1. F9 → kart okutma → bakiye + son 5 hareket gösterimi
```

---

## Kabul Kriterleri

### Müşteri
- [ ] Müşteri CRUD çalışıyor
- [ ] Telefon benzersizliği
- [ ] Müşteri oluşturulunca otomatik cari hesap
- [ ] POS'ta telefon ile hızlı arama <50ms

### Kart Kategorileri
- [ ] Kategori CRUD çalışıyor
- [ ] İndirim oranı tanımlanabiliyor
- [ ] Yüklenebilir/süre ayarları çalışıyor
- [ ] Kart bağlı kategorisi silinemez

### Kart Yönetimi
- [ ] Kart oluşturma (anonim + müşterili)
- [ ] Kart numarası benzersiz
- [ ] Durum geçişleri doğru (Active, Suspended, Expired, Cancelled)
- [ ] Anonim kart → müşteriye bağlama
- [ ] Toplu kart oluşturma çalışıyor

### Bakiye Yükleme
- [ ] Min/max yükleme kontrolü
- [ ] MaxBalance kontrolü
- [ ] Yüklenebilir olmayan karta tekrar yükleme engeli
- [ ] Yükleme → CardTransaction (Load) oluşuyor
- [ ] Yükleme → CashTransaction (Finance) oluşuyor

### Kart ile Ödeme (POS)
- [ ] Kart barkod okutma ile tanıma
- [ ] Bakiye kontrolü
- [ ] Kısmi ödeme (split payment) çalışıyor
- [ ] Pin doğrulama (pin korumalı kartlarda)
- [ ] Kategori indirimi otomatik uygulanıyor
- [ ] Satış → CardTransaction (Purchase) oluşuyor
- [ ] Suspended/Expired/Cancelled kart ile ödeme engeli

### Kart ile İade
- [ ] İade → bakiye karta geri yükleniyor
- [ ] CardTransaction (Refund) oluşuyor
- [ ] İade miktarı kart ödemesini aşamıyor

### Süre/Expiry
- [ ] Süresi dolan kart otomatik Expired
- [ ] Expired kart ile ödeme engeli

### Genel
- [ ] Kart hareketleri AG Grid ile filtrelenebilir
- [ ] Select2 lookup'lar çalışıyor
- [ ] Testler geçiyor
