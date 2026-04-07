# 170_BUSINESS_RULES

Perakende ERP + POS Sistemi (1 merkez depo, 12 magaza) icin tum is kurallarini icerir.

---

## 1. Stok Kurallari

### 1.1 Altin Kural: Hareket Bazli Stok Yonetimi

**Kural Tanimi:** Stok bakiyesi (InventoryBalance) asla dogrudan guncellenemez. Tum stok degisiklikleri InventoryMovement + InventoryMovementLine kayitlari uzerinden gerceklesir. InventoryBalance, hareket sonucu guncellenen bir projeksiyondur.

**Kosullar:**
- Her hareketin belge referansi zorunludur (DocumentType + DocumentId).
- Her hareket satirinda ProductId, miktar (pozitif = giris, negatif = cikis), birim maliyet ve toplam maliyet bulunur.
- Hareket olustugunda InventoryBalance atomik olarak guncellenir.

**Istisnalar:** Yok. Bu kural hicbir kosula bagli olmaksizin her zaman gecerlidir.

**Ornek Senaryo:** Mal kabul islemi gerceklestiginde, GoodsReceipt belgesiyle bir InventoryMovement olusturulur. Hareket satirlarinda her urun icin +miktar ile giris kaydi yapilir. Akabinde InventoryBalance otomatik artar.

---

### 1.2 Stok Hareketi Tipleri ve Etkileri

| DocumentType | Yonu | Aciklama |
|---|---|---|
| GoodsReceipt | Giris (+) | Satin alma mal kabul |
| TransferShipment | Cikis (-) | Transfer sevkiyat (kaynak lokasyondan cikis) |
| TransferReceipt | Giris (+) | Transfer teslim alma (hedef lokasyona giris) |
| InternalTransfer | Cikis+Giris | Depo ici lokasyon transferi (atomik) |
| SaleComplete | Cikis (-) | Satis tamamlama |
| SaleReturn | Giris (+) | Satis iadesi |
| CountAdjustmentPlus | Giris (+) | Sayim fazlasi |
| CountAdjustmentMinus | Cikis (-) | Sayim eksigi |
| WastePosting | Cikis (-) | Fire (manuel / tutarsizlik) |
| ManualAdjustment | Giris/Cikis | Admin tarafindan manuel duzeltme |
| OpeningStock | Giris (+) | Sistem ilk kurulumunda stok acilis fisi |
| ConsignmentReceive | Giris (+) | Konsiye mal kabul |
| ConsignmentReturn | Cikis (-) | Konsiye mal iade |
| ConsignmentSale | Cikis (-) | Konsiye mal satis |
| ExpiryWriteOff | Cikis (-) | SKT bazli otomatik fire |
| DiscrepancyAdjustment | Giris/Cikis | Tutarsizlik duzeltme |

**Ornek Senaryo:** Depodan magazaya 50 adet urun sevk edilir. Depoda TransferShipment ile -50 hareket olusur. Magaza teslim aldiginda TransferReceipt ile +50 hareket olusur.

---

### 1.3 Lot / SKT Yonetimi Kurallari

**Kural Tanimi:** Urun bazinda lot ve son kullanma tarihi (SKT) takibi zorunlu veya opsiyonel olarak ayarlanir.

**Kosullar:**
- ProductStockPolicy.LotTrackingRequired = true ise; mal kabul, transfer ve satista lot bilgisi zorunludur.
- ProductStockPolicy.ExpiryTrackingRequired = true ise; lot kaydinda ExpiryDate alani zorunludur.
- Lot durumlari: Active, Quarantine (inceleme, satilamaz/sevk edilemez), Expired (suresi dolmus, otomatik blokaj), Blocked (manuel blokaj).

**SKT Aksiyonlari (urun bazli ExpiryAction):**
- **Block:** Lot Expired olarak isaretlenir. Satis ve sevkiyat engellenir.
- **Warn:** Uyari olusur ancak satis ve sevk izinlidir (POS'ta kasiyer uyarilir).
- **AutoDiscount:** Pricing modulune indirim tetiklenir (domain event uzerinden).
- **AutoWaste:** Otomatik fire kaydi olusturulur (DocumentType: ExpiryWriteOff).

**Arka Plan Isleri (gunluk):**
- SKT'ye ShelfLifeWarningDays kala: StockAlert (ExpiringLot, Warning) olusur.
- SKT gecmis: InventoryLot.Status = Expired olarak guncellenir + StockAlert (ExpiredLot, Critical) olusur.

**Istisnalar:** LotTrackingRequired = false olan urunlerde lot bilgisi girilmez ve kontrol yapilmaz.

**Ornek Senaryo:** Bir sut urununde ExpiryTrackingRequired = true, ExpiryAction = Block olarak tanimli. SKT 2026-03-20 olan lot, 2026-03-21'de arka plan isi tarafindan Expired olarak isaretlenir. Bu lot'tan satis yapilmak istendiginde sistem engeller ve "Son kullanma tarihi gecmis urun satisi engellendi" mesaji gosterir.

---

### 1.4 Negatif Stok Politikasi

**Kural Tanimi:** Urun bazinda negatif stok izni ProductStockPolicy.NegativeStockAllowed alaniyla kontrol edilir. Varsayilan deger: false (negatif stok engeli).

**Kosullar:**
- NegativeStockAllowed = false: stok 0'in altina dusemez. Stok yetersizligi durumunda islem engellenir.
- NegativeStockAllowed = true: stok 0'in altina dusebilir, ancak StockAlert (NegativeStock, Critical) olusur.
- Negatif stok durumunda maliyet hesaplamada son bilinen maliyet kullanilir.

**Istisnalar:** Bundle urun satisinda bilesenlerden herhangi birinin stogu yoksa NegativeStockAllowed'dan bagimsiz olarak satis engellenir.

**Ornek Senaryo:** Bir magazada 3 adet kalan bir urun icin 5 adetlik satis yapilmak istenir. NegativeStockAllowed = false ise satis engellenir. NegativeStockAllowed = true ise satis tamamlanir, stok -2 olur ve Critical alarm uretilir.

---

### 1.5 Transit Stok Kurallari

**Kural Tanimi:** Sevk edilmis ancak teslim alinmamis mallar InventoryTransit tablosunda ayrica izlenir.

**Kosullar:**
- Sevkiyat olusturuldugunda: kaynak InventoryBalance azalir + InventoryTransit kaydi olusur.
- Teslim alindiginda: hedef InventoryBalance artar + InventoryTransit.Status = Received olarak guncellenir.
- Bakiye sorgusunda transit stok ayri gosterilir: Quantity, TransitQuantity, AvailableQuantity.
- Uzun sure transit kalan mal icin StockAlert olusturulur (belirlenebilir gun esigi).

**Transit Durumlar:**
- **InTransit:** Yolda, teslim bekleniyor.
- **Received:** Teslim alindi, satir kapatildi.
- **Lost:** Kayip, sorusturma baslatilir.

**Ornek Senaryo:** Depodan Magaza-03'e 100 adet urun sevk edilir. Depoda stok 100 azalir, InventoryTransit'te 100 adet InTransit olarak gorunur. Magaza-03 bakiye sorgusunda TransitQuantity = 100 gosterilir. Magaza teslim aldiginda 95 adet sayar; 95 adet giris yapilir, kalan 5 icin tutarsizlik kaydi olusur.

---

### 1.6 Konsiye Stok Kurallari

**Kural Tanimi:** Tedarikciye ait olup bizim lokasyonumuzda (depo/magaza) bulunan urunler ConsignmentStock tablosunda ayrica takip edilir.

**Kosullar:**
- Konsiye stok normal InventoryBalance'a dahil edilmez (ayri sorgu).
- Satildiginda: ConsignmentStockMovement (Sold) + tedarikci cari hesabina borc yazilir.
- Satilmayanlar tedarikciye iade edilebilir: ConsignmentStockMovement (Returned).
- Konsiye stok durumlari: InStock, PartiallySold, FullySold, Returned.

**Istisnalar:** Konsiye urunler icin maliyet hesaplamasi farklidir; AgreedPrice (anlasilan fiyat) uzerinden yapilir.

**Ornek Senaryo:** Bir tedarikci 200 adet urununu magazamiza konsiye olarak birakir. 150 adedi satilir, tedarikci cari hesabina 150 x AgreedPrice tutarinda borc yazilir. Kalan 50 adet tedarikciye iade edilir.

---

### 1.7 Rezervasyon Kurallari

**Kural Tanimi:** Belli islemler icin stok rezerve edilebilir. Rezerve edilen miktar AvailableQuantity'den duser.

**Kosullar:**
- Rezervasyon tipleri: SaleOrder, TransferOrder, CustomerOrder.
- Her rezervasyonun bir ReferenceDocumentId (bagli belge) ve ExpiresAt (son gecerlilik) alani vardir.
- Durum gecisleri: Active, Released (serbest birakildi), Expired (suresi doldu).
- AvailableQuantity = Quantity - ReservedQuantity.
- Suresi dolan rezervasyonlar otomatik serbest birakilir (arka plan isi).

**Istisnalar:** Rezerve edilen stok baska islem icin kullanilamaz; ancak admin yetkisiyle manuel olarak serbest birakilabilir.

**Ornek Senaryo:** Bir musteri siparisi icin 10 adet urun rezerve edilir. Stok bakiyesi 50 adet, ReservedQuantity = 10, AvailableQuantity = 40 olur. Siparis 24 saat icinde tamamlanmazsa rezervasyon Expired olarak serbest birakilir ve AvailableQuantity tekrar 50 olur.

---

### 1.8 Stok Dusme Sirasi

**Kural Tanimi:** Stok cikisi yapilirken urun bazli maliyet metoduna gore farkli siralama uygulanir.

**Kosullar:**
- **FIFO (First In, First Out):** En eski giris partisinden (InventoryFIFOLayer, ReceivedDate ASC) baslanarak stok dusulur. RemainingQuantity = 0 olunca sonraki layer'a gecilir.
- **WeightedAverage:** Ortalama maliyet kullanilir, lot/parti ayrimi yapilmaz (maliyet bazinda).
- **Lot bazli (SKT kontrollü urunler):** Satista en eski lot (en yakin SKT) once satilir (FIFO prensibi).

**Ornek Senaryo:** FIFO metodlu bir urunde 3 giris partisi var: Parti-A (50 adet, 10 TL), Parti-B (30 adet, 12 TL), Parti-C (20 adet, 15 TL). 60 adetlik satis yapildiginda: Parti-A'dan 50 adet (maliyet: 500 TL) + Parti-B'den 10 adet (maliyet: 120 TL) dusulur. Toplam maliyet: 620 TL.

---

## 2. Maliyet Kurallari

### 2.1 WeightedAverage (Agirlikli Ortalama) Hesaplama

**Kural Tanimi:** Varsayilan maliyet metodudur. Her giris hareketi sonrasi yeni ortalama maliyet hesaplanir. Cikislarda mevcut ortalama maliyet kullanilir.

**Formul:**
```
YeniOrtalama = ((MevcutMiktar x MevcutOrtalama) + (GelenMiktar x GelenBirimMaliyet)) / (MevcutMiktar + GelenMiktar)
```

**Kosullar:**
- Giris hareketi: yeni ortalama hesaplanir ve InventoryBalance.AverageCost guncellenir.
- Cikis hareketi: mevcut AverageCost kullanilir, ortalama degismez (miktar azalir).
- Her degisiklik InventoryCostHistory'ye kaydedilir.

**Istisnalar:** Stok sifirken yeni giris yapilirsa ortalama = gelen birim maliyettir.

**Ornek Senaryo:** Depoda 100 adet urun var, AverageCost = 10.00 TL. 50 adet daha 12.00 TL birim maliyetle gelir. Yeni ortalama = ((100 x 10) + (50 x 12)) / (100 + 50) = 1600 / 150 = 10.6667 TL.

---

### 2.2 FIFO Maliyet Hesaplama

**Kural Tanimi:** Ilk giren ilk cikar mantigi. Her giris hareketi bir "layer" (InventoryFIFOLayer) olusturur. Cikislarda en eski layer'dan baslanarak maliyet hesaplanir.

**Kosullar:**
- Her mal kabul/giris hareketi icin yeni bir layer olusturulur: OriginalQuantity, RemainingQuantity, UnitCost.
- Cikislarda ReceivedDate ASC sirasina gore en eski layer'dan baslayarak dusulur.
- RemainingQuantity = 0 olan layer tukenmis sayilir.
- Maliyet = her layer'dan dusulen miktar x o layer'in UnitCost toplami.

**Istisnalar:** Yok. Tum giris ve cikislar layer bazinda izlenir.

**Ornek Senaryo:**
- Layer-1: 100 adet, 10 TL/adet, 01.01.2026
- Layer-2: 50 adet, 12 TL/adet, 15.01.2026
- 120 adetlik satis yapilir: Layer-1'den 100 adet (maliyet: 1000 TL) + Layer-2'den 20 adet (maliyet: 240 TL) = toplam maliyet 1240 TL.
- Layer-1 kapanir (RemainingQuantity = 0), Layer-2'de 30 adet kalir.

---

### 2.3 LastCost Hesaplama

**Kural Tanimi:** Son alis maliyeti tum stoka uygulanir. Basit yontem, kucuk isletmeler icindir.

**Kosullar:**
- Her giris hareketi sonrasi InventoryBalance.LastCost guncellenir.
- Cikislarda LastCost kullanilir.
- Stok degeri = Quantity x LastCost.

**Istisnalar:** Daha once girmis partilerin maliyeti goz ardi edilir; tum stok son maliyet uzerinden degerlendirilir.

**Ornek Senaryo:** Depoda 200 adet urun var, onceki alis 10 TL/adet. 50 adet yeni mal kabul 15 TL/adet ile yapilir. Artik tum 250 adetlik stok 15 TL/adet uzerinden degerlendirilir. Stok degeri = 250 x 15 = 3750 TL.

---

### 2.4 Maliyet Guncelleme Tetikleyicileri

**Kural Tanimi:** Asagidaki islemler maliyet guncellemesini tetikler ve InventoryCostHistory'ye kayit olusturur.

| Tetikleyici | Aciklama |
|---|---|
| GoodsReceipt (Mal kabul) | Satin alma ile gelen urunun birim maliyeti |
| TransferReceipt (Transfer teslim alma) | Kaynak lokasyonun maliyeti hedef lokasyona tasinir |
| SaleComplete (Satis) | Cikis maliyeti hesaplanir (metoda gore) |
| SaleReturn (Iade) | Geri giren urunun maliyeti |
| CountAdjustmentPlus (Sayim fazlasi) | Mevcut ortalama maliyet ile giris |
| WastePosting / ExpiryWriteOff (Fire) | Cikis maliyeti hesaplanir |
| OpeningStock (Acilis fisi) | Ilk maliyet girisi |
| ConsignmentSale (Konsiye satis) | AgreedPrice uzerinden maliyet |

**Kosullar:**
- InventoryCostHistory kaydinda: QuantityBefore, QuantityAfter, CostBefore, CostAfter, UnitCost bilgileri saklanir.
- Maliyet metodu urun bazli tanimlanir (ProductStockPolicy.CostingMethod).

---

### 2.5 Stok Degerleme Kurallari

**Kural Tanimi:** Stok degeri her lokasyon ve urun bazinda hesaplanir.

**Kosullar:**
- WeightedAverage: Stok Degeri = Quantity x AverageCost.
- FIFO: Stok Degeri = Toplam(Her Layer'in RemainingQuantity x UnitCost).
- LastCost: Stok Degeri = Quantity x LastCost.
- Gunluk stok snapshot'u alinir (InventorySnapshot): urun, lokasyon, tarih, miktar, maliyet, toplam deger.
- Stok yaslama raporu: 30/60/90/180/365 gun dilimlerine gore stok dagilimiyla raporlanir.
- Konsiye stok normal degerlemeye dahil edilmez.

**Ornek Senaryo:** Depo stok degerleme raporu calistirildiginda: WeightedAverage urunler icin Quantity x AverageCost, FIFO urunler icin layer bazli toplam, LastCost urunler icin Quantity x LastCost hesaplanarak genel stok degeri bulunur.

---

## 3. Fiyatlandirma Kurallari

### 3.1 Fiyat Cozumleme Oncelik Sirasi

**Kural Tanimi:** Bir urunun satis fiyati asagidaki oncelik sirasina gore cozumlenir. Ilk eslesen fiyat kullanilir.

```
1. Aktif Promosyon (Priority sirasina gore en yuksek oncelikli)
2. Aktif StorePriceOverride (magaza bazli gecersiz kilma)
3. Varsayilan PriceList fiyati
4. Hicbiri yoksa: HATA - urun fiyatsiz satilamaz
```

**Varyant Fiyat Cozumleme:**
```
1. PriceListItem'da ProductVariantId eslesen kayit varsa: varyant fiyati
2. Yoksa: ProductId ile eslesen kayit (ana urun fiyati tum varyantlara uygulanir)
3. StorePriceOverride da ayni mantik: once varyant, yoksa ana urun
```

**Aktiflik Kontrolu:**
- IsActive = true
- EffectiveFrom <= bugun
- EffectiveTo IS NULL VEYA EffectiveTo >= bugun

**Ornek Senaryo:** Magaza-05'te bir urun icin: merkezi fiyat 50 TL, magaza override 45 TL, aktif %20 promosyon var. Promosyon oncelikli oldugu icin fiyat = 50 x 0.80 = 40 TL uygulanir. MinPrice = 35 TL ise 40 TL gecerlidir. MinPrice = 42 TL olsaydi fiyat 42 TL olurdu.

---

### 3.2 Promosyon Tipleri ve Uygulama Kurallari

**Desteklenen Promosyon Tipleri:**

| Tip | Aciklama | Ornek |
|---|---|---|
| PercentageDiscount | Yuzde indirim | %20 indirim |
| FixedAmountDiscount | Sabit tutar indirim | 10 TL indirim |
| BuyXGetYFree | X al Y bedava | 3 al 1 bedava |
| BuyXGetYDiscount | X al Y'ye indirim | 2 al 3.'ye %50 |
| BundleSpecialPrice | Paket ozel fiyat | Set fiyati 99 TL |
| SecondItemDiscount | Ikinci urune indirim | 2. urun %50 |

**Kosullar:**
- Promosyonlar Priority (dusuk sayi = yuksek oncelik) sirasina gore uygulanir.
- Ayni urune birden fazla promosyon uygulanmaz; en yuksek oncelikli kazanir.
- MinPrice kontrolu: promosyon indirimi sonrasi fiyat MinPrice'in altina dusemez.
- MinCartTotal: minimum sepet tutari kosulu (nullable).
- MaxUsageCount: toplam kullanim limiti; asilinca promosyon otomatik deaktif olur.
- MaxDiscountAmount: indirim ust siniri (nullable).
- ApplicableStoreIds: uygulanacak magazalar (bos = tum magazalar).
- Promosyon onay gerektirir (Permission: Pricing.ApprovePromotion).
- Suresi dolan promosyonlar otomatik Expired (arka plan isi).

**Durum Akisi:**
```
Draft -> Active -> Expired (sure doldu) / Cancelled (iptal edildi)
Active -> Paused (gecici durdurma) -> Active
```

**Istisnalar:** Kasiyer manuel indirim yapabilir (Permission: Sales.ApplyManualDiscount) ancak MinPrice kontrolu yine gecerlidir.

**Ornek Senaryo:** "3 Al 1 Bedava" promosyonu: MinQuantity = 3, FreeQuantity = 1. Musteri 3 adet urun alir, en ucuz olan 1 tanesi bedava olarak uygulanir. Ancak indirim sonrasi birim fiyat MinPrice'in altina dusuyorsa, MinPrice uygulanir.

---

### 3.3 Minimum Fiyat Kontrolu

**Kural Tanimi:** Her urun icin PriceListItem.MinPrice tanimlanabilir. Hicbir indirim veya promosyon bu fiyatin altina dusuremez.

**Kosullar:**
- Promosyon uygulamasinda MinPrice kontrolu yapilir.
- Kasiyer manuel indiriminde MinPrice kontrolu yapilir.
- Kart kategorisi indirimi uygulamasinda MinPrice kontrolu yapilir.
- Fiyat 0 veya negatif olamaz.

**Ornek Senaryo:** Urun fiyati 100 TL, MinPrice = 70 TL. %40 promosyon uygulanmak istenir. Hesaplanan fiyat 60 TL olur ancak MinPrice 70 TL oldugu icin 70 TL uygulanir.

---

### 3.4 Fiyat Degisikligi Onay Sureci

**Kural Tanimi:** Tum fiyat degisiklikleri loga kaydedilir ve belirli durumlarda onay gerektirir.

**Kosullar:**
- PriceChangeLog'a kaydedilen bilgiler: eski fiyat, yeni fiyat, degistiren kullanici, tarih, degisiklik sebebi, degisiklik kaynagi (Manual, Promotion, Import, ExpiryDiscount).
- Magaza gecersiz kilmasi onay gerektirir (ApprovedBy alani).
- Promosyon olusturma ve aktiflesirme onay gerektirir (Permission: Pricing.ApprovePromotion).
- Toplu fiyat guncelleme desteklenir (Excel import).
- Gecerlilik tarihi cakismasi engellenir (ayni urun + varyant + magaza icin tarih overlap'i).

**Ornek Senaryo:** Magaza muduru X magazasi icin A urunune ozel fiyat tanimlamak ister. StorePriceOverride kaydi olusturur. Merkez yetkilisi onaylar (ApprovedBy). PriceChangeLog'a "Magaza bazli fiyat gecersiz kilma" olarak kayit duser.

---

### 3.5 Kupon / Voucher Sistemi

**Kural Tanimi:** POS'ta kullanilmak uzere indirim kuponlari tanimlanabilir. Kuponlar benzersiz kodlarla takip edilir.

**Kupon Tipleri:**

| Tip | Aciklama | Ornek |
|---|---|---|
| PercentageDiscount | Yuzde indirim kuponu | %15 indirim kuponu |
| FixedAmountDiscount | Sabit tutar indirim kuponu | 50 TL indirim kuponu |
| FreeProduct | Ucretsiz urun kuponu | 1 adet X urun bedava |

**Kullanim Tipleri:**

| Tip | Aciklama |
|---|---|
| SingleUse | Tek kullanimlik; kullanildiktan sonra gecersiz olur |
| MultiUse | Birden fazla kez kullanilabilir (MaxUsageCount ile sinirlanabilir) |
| PerCustomer | Her musteri icin bir kez kullanilabilir (musteri/kart eslesmesi gerekir) |

**Kosullar:**
- Her kupon kodu (CouponCode) sistem genelinde benzersiz olmalidir.
- MinCartTotal (minimum sepet tutari) tanimlanabilir: sepet tutari bu degerin altindaysa kupon uygulanamaz.
- Kuponun gecerlilik tarihi vardir (ValidFrom, ValidTo); tarih disinda kullanilamaz.
- Kupon ve promosyon birlikte kullanimi (stacking) SystemSetting uzerinden yapilandirilabilir:
  - AllowCouponPromotionStacking = true: kupon indirimi promosyon indirimiyle birlikte uygulanir.
  - AllowCouponPromotionStacking = false: yalnizca biri uygulanir (musteri icin avantajli olan secilir veya kupon reddedilir).
- Tum indirim uygulamalarinda MinPrice taban fiyat kontrolu gecerlidir; kupon indirimi sonrasi fiyat MinPrice'in altina dusurulemez.
- Kupon kullanim loglanir: hangi satista, hangi musteri, ne zaman, ne kadar indirim.

**Durum Akisi:**
```
Active -> Used (SingleUse icin, kullanim sonrasi)
Active -> Expired (ValidTo gecti)
Active -> Cancelled (admin tarafindan iptal)
```

**Istisnalar:** FreeProduct kuponunda ilgili urun stokta yoksa kupon uygulanamaz; musteri bilgilendirilir.

**Ornek Senaryo:** Musteri kasaya gelir ve "YAZ2026" kodlu kuponu gosterir. Kasiyer kodu girer. Kupon: %10 PercentageDiscount, MinCartTotal = 200 TL, SingleUse. Sepet toplami 350 TL. Indirim = 35 TL. Kupon kullanilir ve otomatik Used olarak isaretlenir. MinPrice kontrolleri uygulanir.

---

### 3.6 Happy Hour (Saat Sinirli Promosyonlar)

**Kural Tanimi:** Promosyonlar belirli gun ve saat araliklariyla sinirlandiriabilir. Bu sayede yalnizca tanimlanan zaman dilimlerinde gecerli olan indirimler uygulanabilir.

**Kosullar:**
- Promosyon kaydinda TimeRestrictionEnabled = true olarak isaretlendiginde saat sinirlamasi aktif hale gelir.
- StartTime ve EndTime alanlari ile her gun icin gecerlilik saat araligi tanimlanir.
- ApplicableDaysOfWeek alani ile promosyonun haftanin hangi gunlerinde gecerli oldugu tanimlanir (orn: Pazartesi, Carsamba, Cuma).
- POS'ta satis sirasinda promosyon uygulanmadan once anlik (real-time) tarih/saat ve gun kontrolu yapilir:
  - Gunun ApplicableDaysOfWeek listesinde olmasi **VE**
  - Mevcut saatin StartTime-EndTime araliginda olmasi gerekir.
- TimeRestrictionEnabled = false olan promosyonlar icin gun/saat kontrolu yapilmaz (standart promosyon davranisi).
- Saat sinirli promosyonlar, standart promosyon oncelik sirasina (Priority) dahildir.

**Istisnalar:** Gece yarisini gecen saat araliklari desteklenir (orn: StartTime = 22:00, EndTime = 02:00).

**Ornek Senaryo:** "Happy Hour Icecekler" promosyonu: %30 indirim, TimeRestrictionEnabled = true, StartTime = 17:00, EndTime = 19:00, ApplicableDaysOfWeek = [Pazartesi, Sali, Carsamba, Persembe, Cuma]. Musteri Carsamba 18:15'te bir icecek alir; promosyon aktiftir, %30 indirim uygulanir. Ayni musteri Cumartesi 18:15'te gelirse promosyon uygulanmaz (Cumartesi listede yok). Cuma 19:05'te gelirse de uygulanmaz (saat araligi disinda).

---

### 3.7 Hedefli Promosyonlar (Targeted Promotions)

**Kural Tanimi:** Promosyonlar belirli musteri segmentlerine yonelik olarak sinirlandirabilir.

**Hedef Kitle Tipleri:**

| TargetAudience | Aciklama |
|---|---|
| All | Tum musteriler (varsayilan davranis) |
| CardHolders | Yalnizca market karti olan musteriler |
| SpecificCardCategory | Belirli bir kart kategorisine sahip musteriler (orn: VIP, Personel) |
| NewCustomers | Yeni kayit olan musteriler (kayit tarihi son X gun icinde, esik SystemSetting'den alinir) |

**Kosullar:**
- TargetAudience = All disindaki promosyonlar icin satisa musteri veya kart baglantisi zorunludur.
- POS'ta musteri/kart tanimlanmamissa hedefli promosyon uygulanamaz; kasiyer bilgilendirilir.
- Hedefli promosyonlar genel promosyonlardan sonra kontrol edilir:
  1. Once genel (All) promosyonlar degerlendirilir.
  2. Musteri/kart baglantisi varsa hedefli promosyonlar degerlendirilir.
  3. Ayni urune birden fazla promosyon uygulanmaz; en yuksek oncelikli (Priority) kazanir.
- SpecificCardCategory secildiginde TargetCardCategoryId alani zorunludur.
- MinPrice kontrolu hedefli promosyonlarda da gecerlidir.

**Istisnalar:** Musteri/kart bilgisi girilmeden odemeye gecilemiyorsa (hedefli promosyon varligi nedeniyle) kasiyer "Musterisiz Devam Et" secenegiyle ilerleyebilir; bu durumda hedefli promosyonlar uygulanmaz.

**Ornek Senaryo:** "VIP Ozel %15 Indirim" promosyonu: TargetAudience = SpecificCardCategory, TargetCardCategoryId = VIP Musteri kategori ID'si. Kasada musteri VIP kartini okutturur, urunler taranir. Sistem VIP kategorisini dogrular ve %15 indirimi uygular. Baska bir musteri kartsiz gelirse veya farkli kategoride kart gosterirse promosyon uygulanmaz.

---

### 3.8 Fiyat Etiketi Toplu Basim Yonetimi

**Kural Tanimi:** Fiyat degisikliklerinde otomatik olarak etiket basim partisi (label batch) olusturulur. Bu sayede magazalardaki raf etiketlerinin guncelligi saglanir.

**Kosullar:**
- Fiyat degisikligi gerceklestiginde (PriceChangeLog kaydi olusturuldugunda) ilgili magaza(lar) icin otomatik etiket basim partisi olusturulur.
- Magaza bazli batch olusturulur: her fiyat degisikligi etkilenen magazalar icin ayri batch kaydi uretir.
  - Tum magazalar etkileniyorsa (merkezi fiyat degisikligi): her magaza icin ayri batch.
  - StorePriceOverride ise: yalnizca ilgili magaza icin batch.
- Her batch icindeki etiket satirlarinin basilip basilmadigi izlenir (IsPrinted alani).
- Promosyon baslangic tarihi geldiginde: promosyon fiyatli etiketler icin yeni batch olusturulur.
- Promosyon bitis tarihi geldiginde: normal fiyatli etiketler icin yeni batch olusturulur (raf etiketlerinin eski fiyata dondurulmesi).
- Magaza kullanicilari bekleyen (basilmamis) etiket batchlerini gorebilir ve toplu yazdirma islemi yapabilir.

**Durum Akisi:**
```
Pending (basilmayi bekliyor) -> Printed (tamamlandi) -> PartiallyPrinted (kismi basim)
Pending -> Cancelled (iptal)
```

**Istisnalar:** Ayni urun icin kisa sure icinde birden fazla fiyat degisikligi olursa, bekleyen (Pending) batch guncellenir; yeni batch olusturulmaz (duplikasyon engeli).

**Ornek Senaryo:** Merkez ofis 50 urunun fiyatini gunceller. 12 magaza icin otomatik olarak 12 ayri etiket basim batch'i olusturulur (her biri 50 etiket satiri icerir). Magaza-06 muduru bekleyen batch'ini gorur, etiketi yazdirir ve IsPrinted = true olarak isaretler. Ayrica hafta sonu baslayacak promosyon icin Cuma gunu otomatik promosyon etiketi batch'i olusur; promosyon bittiginde normal fiyat etiketi batch'i olusur.

---

## 4. Satin Alma Kurallari

### 4.1 Talep -> RFQ -> Teklif -> PO Akisi

**Kural Tanimi:** Satin alma sureci yapisal bir akis izler.

**Akis:**
```
Satin Alma Talebi (PR) -> Teklif Talebi (RFQ) -> Tedarikci Teklifleri -> Teklif Degerlendirme -> Satin Alma Siparisi (PO) -> Mal Kabul (GR) -> Stok Hareketi
```

**PR Durum Akisi:**
```
Draft -> Submitted -> Approved -> Converted (RFQ veya PO'ya donustu)
Draft -> Cancelled
Submitted -> Rejected
```

**RFQ Durum Akisi:**
```
Draft -> Sent -> Closed (deadline gecti veya tum yanitlar geldi) -> Evaluated
Draft -> Cancelled
```

**PO Durum Akisi:**
```
Draft -> Approved -> PartiallyReceived -> FullyReceived -> Closed
Draft -> Cancelled
Approved -> Cancelled (teslim alinmamissa)
```

**Ornek Senaryo:** Magaza-02 belirli urunlere ihtiyac duyar. Satin alma talebi (PR) olusturulur. Onaylaninca RFQ ile 3 tedarikciden teklif alinir. En uygun teklif secilir (tercih sebebi kaydedilir). PO olusturulur ve tedarikci malzemeyi gonderir. Mal kabul yapilarak stok artirilir.

---

### 4.2 Onay Surecleri ve Yetki Seviyeleri

**Kural Tanimi:** Satin alma islemlerinde belirli adimlar yetki kontrolu gerektirir.

| Islem | Gerekli Yetki |
|---|---|
| Talep onaylama | Procurement.ApproveRequest |
| PO onaylama | Procurement.ApprovePO |
| Teklif degerlendirme | RFQ erisimine sahip kullanicilar |

**Kosullar:**
- Onaylanan talep RFQ'ya veya dogrudan PO'ya donusturulebilir.
- Draft PO duzenlenebilir, onaylanan PO duzenlenemez.
- Iptal edilmis PO'ya mal kabul yapilamaz.
- Onaylanmamis PO'ya mal kabul yapilamaz.

**Ornek Senaryo:** Depo sorumlusu bir PR olusturur (Draft). Satin alma muduru onaylar (Approved). PR dogrudan PO'ya donusturulur. PO onaylanir ve tedarikciye gonderilir.

---

### 4.3 Mal Kabul Toleransi (%110 Kurali)

**Kural Tanimi:** Mal kabulde teslim alinan miktar siparis miktarini belirli bir tolerans oraninda asabilir. Varsayilan tolerans: %110 (SystemSetting'den alinir, yani siparis miktarinin %10 fazlasi kabul edilir).

**Kosullar:**
- Teslim miktari > siparis miktari x tolerans orani ise mal kabul engellenir.
- Tolerans orani sistem ayarindan (SystemSetting) alinir, degistirilebilir.
- Kismi teslim desteklenir; birden fazla mal kabul ayni PO'ya yapilabilir.
- PurchaseOrderLine.ReceivedQuantity running total olarak tutulur.

**Istisnalar:** Tolerans disindaki miktarlar reddedilir; tedarikciyle iletisime gecilir.

**Ornek Senaryo:** PO'da 100 adet siparis edilmistir, tolerans %110. Tedarikci 108 adet getirir; 108 <= 110 oldugu icin kabul edilir. 115 adet getirseydi, islem engellenir ve "Tolerans asimi" hatasi goruntulenir.

---

### 4.4 Kismi Teslimat Kurallari

**Kural Tanimi:** Tek bir PO icin birden fazla kismi teslimat kabul edilebilir.

**Kosullar:**
- Her mal kabul sonrasi PurchaseOrderLine.ReceivedQuantity guncellenir.
- Tum satirlar tam teslim edildiginde PO durumu FullyReceived olur.
- Bazi satirlar tam, bazilari eksik teslim edildiginde PO durumu PartiallyReceived olur.
- Her mal kabul otomatik InventoryMovement (GoodsReceipt) olusturur.
- Lot ve son kullanma tarihi mal kabul sirasinda kaydedilir.

**Ornek Senaryo:** 100 adet siparis edilen urunun 60 adeti ilk teslimatla gelir -> PO durumu: PartiallyReceived. 40 adet ikinci teslimatla gelir -> PO durumu: FullyReceived. Her iki teslimat icin ayri GoodsReceipt ve InventoryMovement olusur.

---

### 4.5 PO Fiyat Kaynagi

**Kural Tanimi:** PO'nun fiyat kaynagi acikca belirtilir.

| PriceSource | Aciklama | Referans |
|---|---|---|
| Quotation | Kazanan tekliften fiyat | QuotationResponseId dolu |
| Contract | Sozlesmeden fiyat | PurchaseContractId dolu |
| Manual | Fiyat manuel girilir | Uyari: "Teklif/sozlesme referansi yok" |

**Kosullar:**
- PO detayinda fiyat kaynagi badge olarak goruntulenir.
- Sozlesme kapsamindaki urunlerde sozlesme fiyati otomatik uygulanir.
- Sozlesme miktarlari asilirsa uyari verilir (engel degil).
- Teklif degerlendirmesinde tercih sebebi zorunludur (BestPrice, BestDelivery, BestQuality, ExistingRelationship, ContractObligation, Other).
- Kalem bazli degerlendirme: ayni RFQ'da farkli kalemler farkli tedarikcilerden secilebilir.

**Ornek Senaryo:** Satin alma uzmani bir PO olusturur. "Tekliften Olustur" secer. RFQ-20260005'teki kazanan teklifin fiyatlari otomatik gelir. PO uzerinde "Teklif Bazli" badge'i goruntulenir.

---

### 4.6 Tedarikci Performans Puanlamasi

**Kural Tanimi:** Tedarikcilerin performansi aylik olarak otomatik hesaplanan bir skorla degerlendirilir.

**Formul:**
```
PerformansSkoru = (ZamanindaTeslimOrani x 0.30) + (MiktarDogrulugu x 0.25) + (Kalite x 0.25) + (FiyatRekabetciligi x 0.20)
```

**Kosullar:**
- Performans skoru her ay basi arka plan isi tarafindan otomatik hesaplanir (onceki ayin verileri uzerinden).
- Veri kaynaklari:
  - **ZamanindaTeslimOrani (DeliveryOnTimeRate):** Mal kabul (GoodsReceipt) tarihlerinin PO teslim tarihine uygunlugu.
  - **MiktarDogrulugu (QuantityAccuracy):** Teslim alinan miktar / siparis miktari orani (mal kabul kayitlarindan).
  - **Kalite (Quality):** Satis iadeleri, fire kayitlari ve kalite sorunlarindan olumsuz etki hesaplanir.
  - **FiyatRekabetciligi (PriceCompetitiveness):** Tedarikci fiyatlarinin ortalama piyasa fiyatina orani (fiyat degisiklikleri ve teklif karsilastirmalarindan).
- Her bir kriter 0-100 arasi puanlanir; agirlikli toplam nihai skoru verir.
- Hesaplanan skor SupplierPerformanceLog tablosuna kaydedilir (ay, tedarikci, alt skorlar, toplam skor).
- Performans skoru RFQ teklif degerlendirme ekraninda tedarikci bilgisi yaninda goruntulenebilir.
- Dusuk performans skoru (esik SystemSetting'den alinir) icin uyari olusturulur.

**Istisnalar:** Yeni tedarikcilerde (ilk 3 ayda yeterli veri yoksa) skor hesaplanmaz; "Degerlendirilmedi" olarak gosterilir.

**Ornek Senaryo:** Tedarikci-A'nin Mart 2026 performansi: Zamaninda teslim %92, miktar dogrulugu %98, kalite %85, fiyat rekabetciligi %78. Skor = (92 x 0.30) + (98 x 0.25) + (85 x 0.25) + (78 x 0.20) = 27.6 + 24.5 + 21.25 + 15.6 = 88.95 puan. RFQ degerlendirmesinde Tedarikci-A yaninda "88.95" performans skoru goruntulenir.

---

## 5. Transfer Kurallari

### 5.1 Magaza Talebi -> Transfer Emri -> Sevkiyat -> Teslim Akisi

**Kural Tanimi:** Magazalar depodan veya baska magazalardan urun talep eder. Bu talep yapisal bir akis izler.

**Ana Akis (Depo -> Magaza):**
```
Magaza Ic Siparisi (StoreRequisition) -> Depo Onay -> Transfer Emri (TransferOrder)
-> Sevkiyat Hazirlama (TransferShipment) -> Irsaliye (Waybill)
-> Magaza Teslim Alma (TransferReceipt) -> Tutarsizlik Yonetimi (varsa)
```

**Transfer Tipleri:**
- WarehouseToStore: Depodan magazaya
- StoreToStore: Magazadan magazaya
- StoreToWarehouse: Magazadan depoya
- WarehouseToWarehouse: Depodan depoya

**Stok Etkileri:**
- Sevkiyat (TransferShipment): kaynak envanter AZALIR (cikis hareketi)
- Teslim alma (TransferReceipt): hedef envanter ARTAR (giris hareketi)

**StoreRequisition Durum Akisi:**
```
Draft -> Submitted -> Approved -> Processing -> Fulfilled / PartiallyFulfilled
Draft -> Cancelled
Submitted -> Rejected
Approved -> Cancelled (henuz transfer olusmamissa)
```

**TransferOrder Durum Akisi:**
```
Draft -> Approved -> Shipped -> PartiallyReceived -> FullyReceived -> Closed
Draft -> Cancelled
Approved -> Cancelled (sevk edilmemisse)
```

**Kosullar:**
- Magaza sadece kendi adina talep olusturabilir (store scope kontrolu).
- Talep onayinda miktar duzenlenebilir (ApprovedQuantity <= RequestedQuantity).
- Kaynak stok yetersizse sevkiyat engellenebilir (available quantity kontrolu).
- Kismi sevkiyat desteklenir (birden fazla sevkiyat ayni transfer emrine).
- Onaylanmamis transfer sevk edilemez.
- Sevk edilmemis transfer teslim alinamaz.

**Ornek Senaryo:** Magaza-07 muduru 200 adet su icin talep olusturur (Draft -> Submitted). Depo yoneticisi 150 adet onaylar (Approved). Transfer emri olusturulur. Depo 150 adeti sevk eder (stok -150). Magaza-07 teslim alir (stok +150).

---

### 5.2 Tutarsizlik Yonetimi Kurallari

**Kural Tanimi:** Teslim alinan miktar ile sevk edilen miktar farkli ise otomatik TransferDiscrepancy kaydi olusturulur.

**Tutarsizlik Tipleri:**
- **Shortage:** Eksik teslim
- **Surplus:** Fazla teslim
- **Damaged:** Hasarli urun
- **WrongProduct:** Yanlis urun
- **QualityIssue:** Kalite sorunu

**Cozum Aksiyonlari:**
| Aksiyon | Aciklama | Stok Etkisi |
|---|---|---|
| AcceptAsIs | Oldugu gibi kabul | Yok (fark kayit altinda kalir) |
| RequestReshipment | Yeniden sevkiyat talebi | Yok (yeni sevkiyat olusur) |
| ReturnToSource | Kaynaga iade | Ters transfer olusturulur |
| WriteOff | Fire olarak kaydet | WasteRecord olusturulur |
| AdjustInventory | Stok duzeltme hareketi | InventoryMovement (DiscrepancyAdjustment) |

**Kosullar:**
- Her tutarsiz kalem icin hasar fotografti eklenebilir.
- Tum tutarsizliklar cozulmeden transfer Closed yapilamaz.
- Tum kalemler aksiyonlanmadan tutarsizlik "Cozuldu" yapilamaz.
- Her aksiyonun kim, ne zaman, ne yaptigi kaydedilir.
- Stok etkisi olan aksiyonlar InventoryMovement referansi tasir.

**Durum Akisi:**
```
Open -> UnderInvestigation -> Resolved -> Closed
```

**Ornek Senaryo:** 100 adet sevk edilen urun icin magaza 95 adet teslim alir. Otomatik tutarsizlik kaydi olusur: 5 adet Shortage. Sorusturma baslatilir. Arastirma sonucu 3 adet nakliye sirasinda kaybolmus (WriteOff -> fire kaydi), 2 adet icin yeniden sevkiyat talep edilir (RequestReshipment).

---

### 5.3 Irsaliye Zorunluluklari

**Kural Tanimi:** Her sevkiyatin bir irsaliyesi olmali ve irsaliye yasal gereksinimlere uygun olmalidir.

**Kosullar:**
- Sevkiyat olusturuldugunda irsaliye otomatik olusturulur (Draft olarak).
- Irsaliye yazdirilmadan sevkiyat cikis yapamaz (PrintedAt zorunlu).
- Irsaliyede zorunlu alanlar: gonderici/alici adres bilgileri, arac plakasi, sofor bilgisi, irsaliye numarasi, tarih.
- WaybillLine'da urun adi ve birim snapshot olarak saklanir (urun degisse bile irsaliye dogru kalir).
- Irsaliye iptal edilebilir (henuz InTransit degilse).
- Teslim alindiginda: Status = Delivered, alici adi kaydedilir.

**Irsaliye Durum Akisi:**
```
Created -> InTransit -> Delivered
Created -> Cancelled
```

**Ornek Senaryo:** Depodan Magaza-03'e sevkiyat yapilir. Irsaliye otomatik olusur. Depo gorevlisi irsaliyeyi yazdirir, arac plakasi ve sofor bilgisini girer. Irsaliye InTransit olarak isaretlenir. Magaza-03 teslim aldiginda Delivered olarak isaretlenir ve teslim alan kisinin adi kaydedilir.

---

### 5.4 Siparis Sablonlari (Requisition Templates)

**Kural Tanimi:** Magazalar tekrarlanan siparisler icin sablon olusturabilir. Sablonlar, hizli magaza ic siparisi (StoreRequisition) olustumak icin kullanilir.

**Kosullar:**
- Sablon adi ayni magaza icinde benzersiz (unique) olmalidir; farkli magazalar ayni isimde sablon olusturabilir.
- Sablon icinde urun listesi ve varsayilan miktar bilgisi bulunur.
- Sablondan siparis olusturulurken miktarlar varsayilan degerlerle gelir ancak kullanici tarafindan siparis aninda degistirilebilir.
- Sablondaki pasif (IsActive=false) veya silinmis urunler icin siparis olusturma sirasinda uyari goruntulenir; bu urunler otomatik olarak siparis satirina eklenmez, kullanici bilgilendirilir.
- Sablon duzenlenebilir: urun eklenip cikarilabilir, miktarlar guncellenebilir.
- Sablon silinebilir (soft delete); daha once sablondan olusturulmus siparisler etkilenmez.

**Istisnalar:** Sablondaki tum urunler pasif durumdaysa sablondan siparis olusturulamaz; kullaniciya uyari verilir.

**Ornek Senaryo:** Magaza-05 muduru her hafta duzenli olarak ayni 30 urunle siparis olusturur. "Haftalik Temel Ihtiyaclar" adinda bir sablon tanimlar. Her Pazartesi sablon uzerinden siparis olusturur, bazi kalemlerin miktarlarini ihtiyaca gore ayarlar ve StoreRequisition'i gonderir.

---

### 5.5 Teslimat Takvimi (Delivery Schedule)

**Kural Tanimi:** Her magaza icin haftalik teslimat gunleri ve kesim saati (CutoffTime) tanimlanir. Siparisler bu takvime gore ilgili teslimat gunune dahil edilir.

**Kosullar:**
- Her magaza icin haftanin hangi gunleri teslimat yapilacagi tanimlanir (orn: Pazartesi, Carsamba, Cuma).
- CutoffTime (kesim saati) tanimlanir: bu saatten once olusturulan siparisler o gunun teslimatina dahil edilir.
- CutoffTime'dan sonra olusturulan siparisler bir sonraki teslimat gunune otomatik olarak atanir.
- Resmi tatiller ve ozel gunler icin istisna tanimi yapilabilir (DeliveryScheduleException):
  - Belirli bir tarih icin teslimat iptal edilebilir.
  - Belirli bir tarih icin teslimat gun degisikligi yapilabilir (ornegin Cuma yerine Persembe).
- Acil ihtiyac durumunda ekstra teslimat destegi vardir (UrgentDelivery):
  - Normal takvim disinda ozel teslimat talebi olusturulabilir.
  - Acil teslimat talebi ek onay gerektirir (Permission: Transfer.ApproveUrgentDelivery).

**Istisnalar:** Tatil istisnasi tanimlanmissa o gun teslimat yapilmaz; siparisler bir sonraki aktif teslimat gunune kayar.

**Ornek Senaryo:** Magaza-03'un teslimat gunleri Pazartesi, Carsamba, Cuma; CutoffTime = 14:00. Magaza muduru Pazartesi 13:30'da siparis olusturur, siparis Pazartesi teslimatina dahil edilir. Sali 10:00'da olusturulan siparis ise Carsamba teslimatina dahil edilir. 23 Nisan resmi tatil Carsamba'ya denk gelir ve istisna tanimlanmistir; o haftaki siparisler Cuma'ya kayar.

---

### 5.6 Otomatik Transfer Onerileri

**Kural Tanimi:** Sistem, magazalar arasi stok dengesizliklerini tespit ederek otomatik transfer onerileri olusturur.

**Kosullar:**
- Haftalik arka plan isi (weekly job) tum magazalarin stok seviyelerini analiz eder.
- Transfer onerisi olusturma kosulu:
  - Kaynak magaza stok miktari > MaxStock x %150 (asiri stok) **VE**
  - Hedef magaza stok miktari < MinStock (eksik stok)
  - Bu iki kosul ayni anda saglandiginda kaynak -> hedef yonunde transfer onerisi uretilir.
- Onerilen miktar: hedef magazanin MinStock seviyesine ulasmasini saglayacak kadar (kaynak magazanin MaxStock altina dusmesi kosulu ile sinirli).
- Her oneri ilgili magaza yoneticilerinin onayina sunulur:
  - Kaynak magaza yoneticisi: cikis onay
  - Hedef magaza yoneticisi: talep onay
- Her iki taraf da onayladiginda otomatik olarak StoreRequisition olusturulur ve normal transfer akisina dahil edilir.
- Reddedilen oneriler kayit altinda tutulur (red sebebi ile birlikte).

**Durum Akisi:**
```
Suggested -> PendingApproval -> Approved -> Converted (StoreRequisition olusturuldu)
Suggested -> Rejected
PendingApproval -> Rejected
```

**Istisnalar:** MinStock veya MaxStock tanimlanmamis urunler icin transfer onerisi olusturulmaz.

**Ornek Senaryo:** Haftalik analiz sonucu: Magaza-01'de A urununden 300 adet var (MaxStock = 150, esik = 150 x 1.5 = 225, 300 > 225). Magaza-08'de ayni urunden 5 adet var (MinStock = 20, 5 < 20). Sistem, Magaza-01'den Magaza-08'e 20 adet transfer onerisi olusturur. Her iki magaza muduru onaylar, StoreRequisition olusturulur ve normal sevkiyat akisi baslatilir.

---

## 6. Satis & Iade Kurallari

### 6.1 Satis Tamamlama Akisi

**Kural Tanimi:** Satis islemi belirli adimlari izleyerek tamamlanir.

**Akis:**
```
1. Kasa oturumu acik olmalidir (CashSession.Status = Open)
2. Satis baslatilir (Draft)
3. Urun eklenir (barkod tarama veya arama)
4. Fiyat Pricing modulunden alinir (promosyon dahil)
5. Odeme yapilir (tekli veya coklu odeme yontemi)
6. Satis tamamlanir (Completed)
7. Stok hareketi olusturulur (DocumentType: SaleComplete, cikis)
8. Kasa islemi olusturulur (CashTransaction: SaleIncome)
9. OKC mali fis yazdirilir
```

**Kosullar:**
- Kasa oturumu acik olmadan satis yapilamaz.
- Bir kasada ayni anda sadece 1 acik oturum olabilir.
- Pasif veya stoksuz urun satilamaz (available quantity kontrolu).
- Odeme toplami satis toplamina esit veya buyuk olmalidir.
- SaleItem'da urun adi, barkod, tip, maliyet snapshot olarak saklanir.
- CostTotal: tum kalemlerin maliyet toplami (kar marji analizi icin).
- Bagli OKC olmayan kasadan satis yapilamaz.
- OKC hatasi durumunda satis tamamlanamaz (mali fis zorunlu).

**Istisnalar:** Draft satis iptal edilebilir (stok hareketi, odeme ve OKC fisi olusturulmaz).

**Ornek Senaryo:** Kasiyer sabah kasa acilisi yapar (OpeningBalance: 500 TL). Musteri 3 urun alir. Barkodlar okutulur, fiyatlar otomatik gelir. Musteri nakit + kredi karti ile split odeme yapar. Satis tamamlanir, stok duser, kasa islemi olusur, OKC fis basilir.

---

### 6.2 Odeme Tipleri ve Kurallari

**Desteklenen Odeme Yontemleri:**

| Yontem | Aciklama | Kurallar |
|---|---|---|
| Cash | Nakit | Kasa bakiyesini etkiler |
| CreditCard | Kredi karti | Slip referansi kaydedilir |
| DebitCard | Banka karti | Slip referansi kaydedilir |
| MealCard | Yemek karti | Harici kart referansi |
| MarketCard | Market karti | Bakiye kontrolu, pin dogrulama |
| LoyaltyPoints | Sadakat puani | Puan bakiye kontrolu |
| Mixed | Coklu odeme | Birden fazla yontem birlestirilir |

**Kosullar:**
- Odeme toplaminin >= satis toplami olmasi zorunludur.
- Split payment: birden fazla odeme yontemi birlikte kullanilabilir.
- Her odeme icin PaymentTransaction kaydi olusturulur.
- Nakit odeme kasa bakiyesine eklenir.

**Ornek Senaryo:** 200 TL'lik alisveris icin musteri: 50 TL market karti + 150 TL nakit ile odeme yapar. 2 ayri Payment kaydi olusur, toplam 200 TL.

---

### 6.3 Iade Kosullari

**Kural Tanimi:** Tamamlanmis (Completed) satislara iade islemi uygulanabilir.

**Kosullar:**
- Iade sadece Completed satisa yapilabilir.
- Iade miktari orijinal satis miktarini asamaz.
- Ayni satisa birden fazla kismi iade yapilabilir (toplam kontrol).
- Iade stok hareketi olusturur (DocumentType: SaleReturn, giris).
- Iade odeme islemi (refund) olusturur.
- OKC iade fisi gonderilir (FiscalReceipt: Return).
- Kismi iade: Sale.Status = PartiallyReturned.
- Tum kalemler tam iade: Sale.Status = FullyReturned.
- PartiallyReturned satisa tekrar kismi iade yapilabilir (toplam orijinali asamaz).

**Iptal vs Iade Farki:**
- **Iptal:** Draft satisa uygulanir. Stok hareketi, odeme ve OKC fisi olusturulmaz.
- **Iade:** Completed satisa uygulanir. Ters stok + refund + OKC iade fisi olusur.

**Market Karti Iade Kurali:**
- Kart ile odenen satisin iadesi: bakiye karta geri yuklenir.
- CardTransaction (Refund) olusur.
- Iade miktari orijinal kart odemesini asamaz.

**Ornek Senaryo:** Musteri 5 adetlik bir alisveristen 2 adeti iade etmek ister. Satis durumu PartiallyReturned olur. 2 adet stoga geri girer. Musteri daha sonra 1 adet daha iade eder. Toplam iade 3 adet (orijinal 5'i asmadigi icin uygun). Satis hala PartiallyReturned.

---

### 6.4 Tartili Urun Satis Kurallari

**Kural Tanimi:** ProductType = Weighted olan urunlerde satis miktari kilogram veya gram cinsindendir.

**Kosullar:**
- Barkod formati: `2XPPPP0WWWWWC` (prefix=2X, urun kodu=PPPP, agirlik=WWWWW, checksum=C).
- POS'ta barkod okutuldigunda agirlik otomatik parse edilir.
- Quantity = parse edilen agirlik (decimal, orn: 1.250 kg).
- UnitPrice = Pricing'den TL/kg fiyati.
- LineTotal = Quantity x UnitPrice.
- Manuel agirlik girisi de desteklenir (terazi barkod yazdirmiyorsa).
- PrimaryUnit = kg veya gr olmalidir.

**Ornek Senaryo:** Manav bolumunde 1.350 kg domates tartilir. Terazi `2912345013500` barkodunu yazdirir. POS barkodu okutuldigunda: urun kodu 1234, agirlik 1.350 kg parse edilir. Birim fiyat 30 TL/kg ise LineTotal = 1.350 x 30 = 40.50 TL.

---

### 6.5 Bundle Urun Stok Dusme Kurallari

**Kural Tanimi:** Bundle (paket) urunlerin kendine ait stogu yoktur. Satis tamamlandiginda stok bilesenlerden ayri ayri duser.

**Kosullar:**
- Bundle barkod okutuldigunda sepete tek kalem olarak eklenir.
- Satis tamamlaninca her bilesen icin ayri InventoryMovementLine olusur.
- Dusulecek stok = satis miktari x bilesen miktari (ProductBundleLine.Quantity).
- Bilesenlerden herhangi birinin stogu yoksa satis engellenir (NegativeStockAllowed'dan bagimsiz).
- SaleItemBundleDetail: bilesen bazli maliyet kaydi (raporlama icin).
- Bundle fiyati bilesen fiyatlari toplamindan farkli olabilir (ozel paket fiyati).

**Ornek Senaryo:** "Kahvalti Paketi" = 1x Peynir + 1x Zeytin + 2x Ekmek + 1x Cay. Musteri 2 adet Kahvalti Paketi alir. Stok dususleri: Peynir -2, Zeytin -2, Ekmek -4, Cay -2. Eger Zeytin'in stogu 1 ise satis engellenir (2 adet gerekli, 1 adet mevcut).

---

### 6.6 Varyant Secim Kurallari

**Kural Tanimi:** Varyantli urun (ProductType=Variant) dogrudan satilamaz; varyanti secilmelidir.

**Kosullar:**
- Varyant barkodu okutuldigunda varyant otomatik eslesir.
- Varyantin barkodu yoksa: urun secimi sonrasi varyant secimi (modal acilir).
- Stok varyant bazli kontrol edilir (ProductVariantId ile).
- Her varyantin kendi barkodu, kendi stogu (InventoryBalance varyant bazli), kendi fiyati (opsiyonel) vardir.
- Fiyat: varyant bazli tanimli ise varyant fiyati; yoksa ana urun fiyati kullanilir.

**Ornek Senaryo:** Musteri "Tisort - Kirmizi - L" istiyor. Kasada ana urun barkodu okutulur, sistem "Varyant Seciniz" modali acar. Kasiyer renk: Kirmizi, beden: L secer. Stok kontrolu L beden kirmizi varyanti icin yapilir.

---

## 7. Sayim Kurallari

### 7.1 Sayim Tipleri

**Kural Tanimi:** Uc tip sayim desteklenir.

| Tip | Aciklama |
|---|---|
| Full | Tam sayim: lokasyondaki tum urunler sayilir |
| Partial | Kismi sayim: secilen urunler/kategoriler sayilir |
| Cycle | Dongusel sayim: periyodik olarak belirli urunler doner sayimla kontrol edilir |

**Kosullar:**
- Sayim bir depo veya magazaya aittir.
- Ayni lokasyonda ayni anda birden fazla aktif sayim olamaz.
- Sayim basladiginda SystemQuantity (mevcut sistem stogu) snapshot alinir.

**Ornek Senaryo:** Depo yoneticisi ay sonu tam sayim baslatir. Tum urunler sayilir. Sistem stogu ile fiziksel stok karsilastirilir.

---

### 7.2 Stok Duzeltme ve Onay Sureci

**Kural Tanimi:** Sayim tamamlanip onaylandiginda fark olan kalemler icin otomatik stok hareketi olusturulur.

**Durum Akisi:**
```
Draft -> InProgress -> Completed -> Approved
Draft -> Cancelled
Completed -> Cancelled (onaylanmamissa)
```

**Kosullar:**
- **InProgress:** Sayim satirlari girilebilir.
- **Completed:** Giris tamamlanmis, onay bekleniyor.
- **Approved:** Onay verildi; fark olan kalemler icin otomatik stok hareketi:
  - Fazla (CountedQuantity > SystemQuantity): CountAdjustmentPlus (giris)
  - Eksik (CountedQuantity < SystemQuantity): CountAdjustmentMinus (cikis)
- Onay yetkisi gerektirir (Permission: Counting.Approve).

**Ornek Senaryo:** Sayimda A urunu icin sistem stogu 100, sayilan 95. Fark = -5. Onay sonrasi CountAdjustmentMinus ile 5 adet cikis hareketi olusur. B urunu icin sistem stogu 50, sayilan 53. Fark = +3. CountAdjustmentPlus ile 3 adet giris hareketi olusur.

---

### 7.3 Fark Toleransi

**Kural Tanimi:** Sayim farklari raporlanir ve onay surecinde incelenir. Belirli bir tolerans esigi disindaki farklar dikkat ceker.

**Kosullar:**
- Difference = CountedQuantity - SystemQuantity (her satir icin otomatik hesaplanir).
- Tum farklar onay surecinde goruntulenir.
- Onaylayan yetkili her satiri gorebilir ve karar verebilir.
- Onayla veya iptal et secenekleri mevcuttur.

**Ornek Senaryo:** Sayimda %5'ten fazla fark olan kalemler kirmizi ile vurgulanir. Depo muduru her kalemi inceler, calinan urunler icin arastirma baslatir, sayim hatalari icin tekrar sayim ister.

---

## 8. Fire Kurallari

### 8.1 Fire Sebep Kodlari

**Kural Tanimi:** Her fire kaydinda sebep kodu zorunludur.

| ReasonCode | Aciklama |
|---|---|
| Expired | Son kullanma tarihi gecmis |
| Damaged | Hasarli |
| Spoiled | Bozulmus |
| Theft | Hirsizlik |
| QualityIssue | Kalite sorunu |
| Other | Diger (aciklama zorunlu) |

**Fire Kaynaklari (WasteSource):**
- **Manual:** Kullanici tarafindan elle olusturulur.
- **ExpiryAutomatic:** Inventory arka plan isi tarafindan otomatik olusturulur (ExpiryAction=AutoWaste olan urunler icin).
- **DiscrepancyWriteOff:** Transfer tutarsizligindaki WriteOff aksiyonundan olusturulur.

---

### 8.2 Onay Sureci

**Kural Tanimi:** Fire kayitlari tutar esigine gore onay sureci gerektirebilir.

**Durum Akisi:**
```
Draft -> PendingApproval -> Approved -> Posted
Draft -> Cancelled
PendingApproval -> Rejected -> Draft (duzeltme icin geri)
```

**Kosullar:**
- Onay esigi: SystemSetting'den alinir (orn: 500 TL ustu onay gerektirir).
- Esik altindaki fire dogrudan Approved olabilir.
- **Posted:** Otomatik InventoryMovement olusturulur.
  - Manuel/tutarsizlik fire: DocumentType = WastePosting
  - SKT otomatik fire: DocumentType = ExpiryWriteOff
- Posted fire kaydi duzenlenemez ve silinemez.
- UnitCost: urunun maliyet metoduna gore hesaplanir (WeightedAverage/FIFO/LastCost).
- Fire fotografti eklenebilir (hasar kaniti).

**Ornek Senaryo:** Magaza gorevlisi 20 adet hasarli biskuvi icin fire kaydi olusturur (ReasonCode: Damaged). Birim maliyet 8 TL, toplam 160 TL. Esik 500 TL altinda oldugu icin otomatik Approved olur. Post edildiginde stoktan 20 adet duser, toplam maliyet kaydi 160 TL olarak tutulur.

---

### 8.3 SKT Bazli Otomatik Fire (AutoWaste)

**Kural Tanimi:** ExpiryAction = AutoWaste olarak tanimli urunlerde, son kullanma tarihi gectiginde otomatik fire kaydi olusturulur.

**Kosullar:**
- Inventory arka plan isi (gunluk) SKT gecmis lotlari tespit eder.
- ExpiryAction = AutoWaste olan urunler icin WasteRecord olusturulur:
  - WasteSource = ExpiryAutomatic
  - ReasonCode = Expired
  - DocumentType = ExpiryWriteOff
  - Otomatik PendingApproval durumuna gecer
- Lot durumu Expired olarak guncellenir.
- Fire onaylanip post edildikten sonra stoktan cikis yapilir.

**Ornek Senaryo:** 2026-03-24 tarihinde SKT'si gecen 30 adet yogurt (ExpiryAction=AutoWaste) tespit edilir. Sistem otomatik fire kaydi olusturur. Depo yoneticisi kaydi onaylar ve post eder. 30 adet stoktan duser, maliyet fire raporuna yansir.

---

## 9. Finans Kurallari

### 9.1 Cari Hesap Bakiye Hesaplama

**Kural Tanimi:** Cari hesap bakiyesi cift tarafli kayit mantigi (debit/credit) ile tutulur.

**Kosullar:**
- Her CurrentAccountTransaction kaydinda Debit ve Credit alanlari bulunur.
- RunningBalance her transaction'da guncellenir.
- Tum parasal degerler decimal(18,4) hassasiyetindedir.
- Her transaction'in belge referansi zorunludur (FinanceDocumentType + DocumentId).
- Cari hesap tipleri: Supplier (tedarikci), Customer (musteri), Other (diger).

**Ornek Senaryo:** Tedarikci cari hesabi: mal kabul faturasi 10.000 TL (Debit +10.000). Odeme yapilir 6.000 TL (Credit +6.000). RunningBalance = 4.000 TL (borc bakiyesi).

---

### 9.2 Otomatik Cari Hareket Olusturma Tetikleyicileri

**Kural Tanimi:** Belirli islemler otomatik olarak cari hesap ve kasa hareketleri olusturur.

| Tetikleyici | Olusturulan Islem | Aciklama |
|---|---|---|
| Satis tamamlama | CashTransaction (SaleIncome) | Nakit satis kasa bakiyesine eklenir |
| Satis iadesi | CashTransaction (SaleRefund) | Nakit iade kasa bakiyesinden duser |
| Musterili satis | CurrentAccountTransaction | Musteri cari hesabina borc |
| Mal kabul + fatura | CurrentAccountTransaction | Tedarikci cari hesabina borc (GoodsReceiptInvoice) |
| Tedarikci odemesi | CurrentAccountTransaction (Payment) | Tedarikci cari hesabina alacak |
| Konsiye satis | CurrentAccountTransaction | Tedarikci cari hesabina borc (ConsignmentSale) |
| Tedarikci olusturma | CurrentAccount (otomatik) | Tedarikci cari hesabi otomatik olusturulur |
| Musteri olusturma | CurrentAccount (otomatik) | Musteri cari hesabi otomatik olusturulur |

**Ornek Senaryo:** Kasada 500 TL'lik nakit satis yapilir. Otomatik olarak CashTransaction (SaleIncome, 500 TL) olusur. Kasa oturumu kapanisinda beklenen bakiye = acilis + nakit satislar - nakit iadeler - giderler formulu ile hesaplanir.

---

### 9.3 Kasa Acma / Kapama Kurallari

**Kural Tanimi:** Her kasada satis yapilabilmesi icin acik bir oturum olmalidir.

**Kosullar:**
- Bir kasada ayni anda sadece 1 acik oturum olabilir.
- Kasa acilisinda OpeningBalance (acilis bakiyesi) girilir.
- Kasa kapanisinda:
  - ExpectedBalance = OpeningBalance + Nakit Satislar - Nakit Iadeler - Giderler
  - ClosingBalance: kasiyer tarafindan girilen gercek bakiye
  - Difference = ClosingBalance - ExpectedBalance
  - Fark varsa kayit tutulur.
- Z-raporu zorunlu: kasa oturumu kapatilmadan OKC Z-raporu alinmalidir.
- Oturum durumlari: Open, Closed, Suspended.

**Ornek Senaryo:** Kasiyer sabah kasayi acar, acilis bakiyesi 500 TL. Gun boyunca 5000 TL nakit satis, 200 TL nakit iade. Beklenen bakiye = 500 + 5000 - 200 = 5300 TL. Kasiyer kasayi sayar, 5280 TL bulur. Fark = -20 TL olarak kaydedilir. Z-raporu alinir ve kasa kapatilir.

---

## 10. Musteri & Kart Kurallari

### 10.1 Kart Kategorileri ve Indirim Oranlari

**Kural Tanimi:** Market kartlari kategorilere ayrilir. Her kategorinin kendine ozgu indirim orani ve kullanim kurallari vardir.

**Ornek Kart Kategorileri:**

| Kategori | Yuklenebilir | Indirim | Sure | Kullanim |
|---|---|---|---|---|
| Personel Karti | Evet | %10 | Suresiz | Calisan alisverisi |
| Hediye Karti | Hayir | %0 | 12 ay | Hediye olarak verilir |
| VIP Musteri | Evet | %5 | Suresiz | Sadik musteriler |
| Kurumsal Kart | Evet | %3 | 12 ay | Kurumsal anlasma |
| Yemek Karti | Evet | %0 | Suresiz | Yemek harcamalari |

**Kosullar:**
- CardCategory.DiscountRate: otomatik indirim yuzdesi (nullable). POS'ta kart ile odeme yapildiginda otomatik uygulanir.
- Kart kategorisi indirimi promosyonlarla birlikte calisir ancak MinPrice kontrolu gecerlidir.
- IsReloadable: yuklenebilir mi? Hayir ise sadece ilk yukleme yapilabilir (hediye karti).
- DefaultExpiryMonths: null ise suresiz, deger varsa kart olusturuldugunda ExpiresAt hesaplanir.
- MinLoadAmount / MaxLoadAmount: minimum ve maksimum yukleme tutari.
- MaxBalance: kart bakiyesi bu limiti asamaz.

**Ornek Senaryo:** Personel karti olan calisan 1000 TL'lik alisveris yapar. Kart kategorisi %10 indirim icerdigi icin 100 TL otomatik indirim uygulanir. Toplam: 900 TL. Ancak herhangi bir urunun indirimsiz fiyati MinPrice'in altina dusuyorsa o urun icin MinPrice uygulanir.

---

### 10.2 Bakiye Yukleme / Kullanma Kurallari

**Bakiye Yukleme:**

**Kosullar:**
- Yukleme sadece admin panelden yapilir (kasadan yukleme yok -- POS'ta bakiye sorgulama ve yukleme islemi ayri bir akistir, F9 kisayolu ile erisim).
- Yukleme yetkisi: Permission `Customer.LoadCard`.
- MinLoadAmount ve MaxLoadAmount kontrolu (kategori bazli).
- MaxBalance kontrolu: yukleme sonrasi bakiye MaxBalance'i asamaz.
- Yukleme odeme yontemi: nakit, kredi karti, banka karti, havale.
- Her yukleme CardTransaction (Load) olusturur.
- Yuklenebilir olmayan kart (IsReloadable=false): sadece ilk yukleme, sonra yukleme engeli.
- Toplu yukleme: birden fazla karta ayni anda yukleme destegi.
- Her yukleme: kim, ne zaman, ne kadar, hangi odeme yontemiyle tam izlenebilirlik.

**Bakiye Kullanma (POS):**

**Kosullar:**
- POS'ta odeme yontemi olarak "Market Karti" secilir.
- Kart numarasi barkod/QR okutma veya manuel giris ile taninir.
- Pin gerekliyse numpad ile pin girisi yapilir.
- Bakiye kontrolu: yetersiz bakiye -> hata mesaji + kalan bakiye gosterimi.
- Kismi odeme: kart bakiyesi yetmezse kalan tutar baska yontemle odenebilir (split payment).
- Satis tamamlandiginda CardTransaction (Purchase) olusur.
- Suspended/Expired/Cancelled kart ile odeme yapilamaz.

**Ornek Senaryo:** 300 TL'lik alisveris icin musteri market kartini okuttur. Kart bakiyesi 200 TL. 200 TL kart ile odenir, kalan 100 TL nakit ile odenir. CardTransaction (Purchase, 200 TL) olusur. Kart bakiyesi 0 TL olur.

---

### 10.3 Puan Kazanma / Harcama Kurallari

**Kural Tanimi:** Musteriler her satista belirli oranda sadakat puani kazanir. Puanlar sonraki satislarda indirim olarak kullanilabilir.

**Kosullar:**
- Puan kazanma orani SystemSetting'den alinir (orn: her 1 TL icin 1 puan).
- Puanlar bir sonraki satista indirim olarak kullanilabilir.
- Customer.LoyaltyPoints alani guncel puan bakiyesini tutar.
- Customer.TotalPurchaseAmount toplam alisveris tutarini izler.
- POS'ta satisa musteri baglama opsiyoneldir (telefon ile hizli arama).

**Ornek Senaryo:** Musteri 500 TL'lik alisveris yapar. Puan orani 1 TL = 1 puan ise 500 puan kazanir. Sonraki alisveriste 200 puanini kullanarak 200 TL indirim alabilir.

---

### 10.4 Kart Sure Dolma Politikasi

**Kural Tanimi:** Sureli kartlarda ExpiresAt tarihi gectiginde kart otomatik olarak Expired durumuna gecer.

**Kosullar:**
- Arka plan isi (gunluk): ExpiresAt gecmis kartlar tespit edilir ve Status = Expired olarak guncellenir.
- Expired kart ile odeme yapilamaz.
- Expired kartin bakiyesi is kuralina gore (SystemSetting):
  - Bakiye musteri/kart sahibine iade edilir, VEYA
  - Bakiye sifirlanir (CardTransaction: Expiry olusturulur).
- Kart durum gecisleri:
  - **Active:** Kullanilabilir.
  - **Suspended:** Gecici aski (kayip/calinti bildirimi). Odeme yapilamaz.
  - **Expired:** Suresi dolmus. Odeme yapilamaz.
  - **Cancelled:** Iptal edilmis. Bakiye iade edilebilir.
- Anonim kart sonradan musteriye baglanabilir.
- Bir karttan baska bir karta bakiye transferi yapilabilir (admin yetkili).

**Ornek Senaryo:** 12 ay sureli hediye karti Mart 2025'te olusturulmustur. Mart 2026'da arka plan isi karti Expired olarak isaretler. Kartta 50 TL bakiye kalmistir. SystemSetting'e gore bakiye sifirlanir ve CardTransaction (Expiry, 50 TL) olusturulur. Musteri bu kartla artik odeme yapamaz.

---

## 11. Yetkilendirme & Vekalet Kurallari

### 11.1 Vekalet (Delegasyon) Sistemi

**Kural Tanimi:** Kullanicilar kendi rollerini belirli bir tarih araliginda baska kullanicilara gecici olarak devredebilir (vekalet verebilir).

**Kosullar:**
- Her vekaletin baslangic tarihi (StartDate) ve bitis tarihi (EndDate) zorunludur; vekalet tarih sinirlidir.
- Kullanici yalnizca kendi sahip oldugu rolleri devredebilir; sahip olmadigi bir rolu vekalet olarak atayamaz.
- Bir kullanicinin ayni anda birden fazla aktif vekaleti olabilir (farkli kullanicilara veya farkli rollere).
- EndDate gectiginde vekalet otomatik olarak sona erer (arka plan isi ile Expired durumuna alinir).
- Vekalet veren kullanici, suresi dolmadan vekaleti iptal edebilir (Revoke islemi).
- Vekalet alan kullanicinin efektif rolleri = kendi rolleri + vekalet yoluyla alinan roller.
- Rol cakismasi durumunda: zaten sahip olunan bir rolun vekalet ile tekrar alinmasi duplikasyon olusturmaz.
- Tum vekalet islemleri (olusturma, iptal, suresi dolma) audit log'a kaydedilir.

**Durum Akisi:**
```
Active -> Expired (EndDate gecti, otomatik)
Active -> Revoked (vekalet veren tarafindan iptal)
```

**Istisnalar:** Vekalet veren kullanicinin rollerinden biri kaldirilirsa, bu role ait aktif vekaletler otomatik olarak Revoked durumuna gecer.

**Ornek Senaryo:** Satin alma muduru 2 haftalik izne cikacaktir. "Procurement.ApprovePO" ve "Procurement.ApproveRequest" rollerini yardimcisina 01.04.2026 - 15.04.2026 tarihleri arasinda vekalet olarak verir. Bu surede yardimci kendi rolleri + vekalet rolleri ile calisir. 15.04.2026'da vekalet otomatik sona erer.

---

## Ek: Genel Kurallar (Tum Moduller Icin)

### Esliksiz Olmazsa Olmaz Kurallar

1. **Audit Alanlari:** Tum entity'ler `CreatedAt`, `CreatedBy`, `UpdatedAt`, `UpdatedBy` alanlari icerir.
2. **Soft Delete:** Uygun entity'lerde `IsDeleted`, `DeletedAt`, `DeletedBy` alanlari bulunur.
3. **Parasal Degerler:** decimal(18,4) hassasiyetinde; yuvarlama is katmaninda yapilir. Varsayilan para birimi: TRY.
4. **Miktar Degerleri:** decimal(18,4) hassasiyetinde; tartili urunlerde ondalikli (orn: 1.250 kg).
5. **Concurrency Control:** RowVersion veya xmin (PostgreSQL) ile optimistic concurrency. Ayni urun/lokasyona paralel islemde retry mekanizmasi (max 3 deneme). Yuksek trafikli senaryolarda Redis distributed lock.
6. **Transaction:** Tum write operasyonlari transaction icinde gerceklesir.
7. **Belge Referansi:** Tum stok hareketleri ve finansal hareketlerde DocumentType + DocumentId zorunludur.
