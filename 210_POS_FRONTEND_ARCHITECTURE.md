# 210_POS_FRONTEND_ARCHITECTURE

## Kapsam
POS ön yüz mimarisini tasarla. **Tamamen dokunmatik (touch-only)** — klavye kullanılmaz. Hız ve kasiyer iş akışı odaklı.

---

## Tasarım İlkeleri
- **Dokunmatik öncelikli**: tüm işlemler parmak dokunuşuyla — klavye yok, mouse yok
- **Büyük dokunmatik hedefler**: minimum 56x56px butonlar, 64px önerilen
- **Tek dokunuşta erişim**: en sık kullanılan işlemler maksimum 2 dokunuşta
- **Barkod okuyucu**: USB HID barkod tarayıcı — gizli input alanına yazılır (fiziksel cihaz)
- **Numpad**: ekran üstü büyük sayısal tuş takımı (miktar, tutar, pin girişi)
- **Geri bildirim**: dokunma animasyonu (ripple), sesli bip, başarı/hata renk değişimi

---

## Proje Yapısı
```
erp-pos/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   └── router.tsx
│   ├── components/
│   │   ├── pos/
│   │   │   ├── BarcodeListener.tsx     → gizli input, USB HID barkod tarayıcı dinleyici
│   │   │   ├── ProductSearch.tsx       → dokunmatik ürün arama (ekran klavyesi açılır)
│   │   │   ├── QuickProductGrid.tsx    → sık satılan ürünler (büyük kare butonlar, 4x4 grid)
│   │   │   ├── CategoryTabs.tsx        → kategori sekmeleri (hızlı ürün filtreleme)
│   │   │   ├── Basket.tsx              → sepet listesi (büyük satırlar, dokunarak seç)
│   │   │   ├── BasketItem.tsx          → dokunarak seç → miktar/sil aksiyonları
│   │   │   ├── Numpad.tsx              → büyük ekran numpad (miktar, tutar, pin girişi)
│   │   │   ├── ActionBar.tsx           → alt aksiyon butonları (büyük, renkli, ikonlu)
│   │   │   ├── PaymentPanel.tsx        → ödeme yöntemi büyük butonlar + tutar numpad
│   │   │   ├── ReceiptPreview.tsx      → fiş önizleme
│   │   │   ├── ReturnFlow.tsx          → iade akışı
│   │   │   ├── TopStatusBar.tsx        → mağaza, kasa, kasiyer, ÖKC durumu, saat
│   │   │   ├── VariantPickerModal.tsx  → varyant seçim grid (büyük butonlar)
│   │   │   ├── CustomerLookup.tsx      → müşteri arama (ekran klavye)
│   │   │   ├── ManualDiscountModal.tsx → indirim girişi (numpad)
│   │   │   ├── CardOperations.tsx      → kart sorgulama
│   │   │   ├── ZReport.tsx            → Z-raporu görüntüleme
│   │   │   ├── XReportModal.tsx       → X-raporu
│   │   │   └── NetworkStatusBar.tsx   → çevrimdışı banner
│   │   ├── fiscal/
│   │   │   ├── FiscalStatus.tsx       → ÖKC bağlantı durumu
│   │   │   └── FiscalReceiptModal.tsx → mali fiş yazdırılıyor / hata / tekrar dene
│   │   ├── print/
│   │   │   ├── ReceiptPrinter.ts      → ESC/POS (bilgi fişi)
│   │   │   ├── PrintService.ts        → yazıcı bağlantısı
│   │   │   └── receiptTemplate.ts
│   │   └── ui/
│   │       ├── TouchButton.tsx        → dokunmatik optimize buton (ripple, min 56px, aktif/disabled state)
│   │       ├── TouchModal.tsx         → tam ekran veya yarım ekran modal (swipe to close)
│   │       ├── TouchInput.tsx         → dokunmatik input (dokunulunca numpad/klavye açar)
│   │       ├── SwipeableList.tsx      → kaydırmalı liste
│   │       └── Toast.tsx              → büyük bildirim
│   ├── features/
│   │   ├── session/
│   │   │   ├── LoginPage.tsx          → mağaza/kasa seçimi (büyük butonlar) + pin/şifre (numpad)
│   │   │   ├── CashSessionOpenPage.tsx → açılış bakiyesi (numpad)
│   │   │   ├── CashSessionClosePage.tsx → kapanış + Z-raporu
│   │   │   └── useCashSession.ts
│   │   ├── sale/
│   │   │   ├── SalePage.tsx           → ana POS ekranı
│   │   │   ├── useSale.ts
│   │   │   ├── usePayment.ts
│   │   │   └── saleApi.ts
│   │   └── return/
│   │       ├── ReturnPage.tsx
│   │       └── useReturn.ts
│   ├── lib/
│   │   ├── api/client.ts
│   │   ├── hooks/
│   │   │   ├── useBarcodeListener.ts  → USB HID barkod dinleyici hook
│   │   │   ├── useBeep.ts            → sesli geri bildirim
│   │   │   └── useVibrate.ts         → titreşim (tablet varsa)
│   │   └── utils/
│   │       └── formatters.ts
│   ├── store/
│   │   ├── posStore.ts               → Zustand: session, basket, payment
│   │   └── authStore.ts
│   └── types/
└── vite.config.ts
```

---

## Ana Ekran Düzeni (Dokunmatik)
```
┌─────────────────────────────────────────────────────────────────────┐
│ TopStatusBar: STR-001 Kadıköy │ KASA-01 │ Ahmet │ ÖKC:✓ │ 14:35 │
├───────────────────────────────────┬─────────────────────────────────┤
│                                   │                                 │
│  ┌─ Kategori Sekmeleri ─────────┐ │   SEPET                        │
│  │ [Tümü][Manav][Kasap][İçecek] │ │   ┌───────────────────────────┐│
│  └──────────────────────────────┘ │   │ Domates 1.250kg    ₺57.38 ││
│                                   │   │ ● dokunarak seç           ││
│  ┌─ Hızlı Ürün Butonları ──────┐ │   │                           ││
│  │ ┌──────┐ ┌──────┐ ┌──────┐  │ │   │ Süt 1L    x2       ₺45.00││
│  │ │ 🍅   │ │ 🥛   │ │ 🍞   │  │ │   │                           ││
│  │ │Domates│ │ Süt  │ │Ekmek │  │ │   │ Ekmek     x1       ₺12.50││
│  │ │₺45.90│ │₺22.50│ │₺12.50│  │ │   │                           ││
│  │ └──────┘ └──────┘ └──────┘  │ │   │ 🏷️ Kampanya       -₺5.00 ││
│  │ ┌──────┐ ┌──────┐ ┌──────┐  │ │   ├───────────────────────────┤│
│  │ │ 🧀   │ │ 🥤   │ │ 🫒   │  │ │   │ Ara Toplam:      ₺114.88 ││
│  │ │Peynir│ │ Kola │ │Zeytin│  │ │   │ KDV:               ₺9.19 ││
│  │ │₺89.90│ │₺35.00│ │₺42.00│  │ │   │ İndirim:          -₺5.00 ││
│  │ └──────┘ └──────┘ └──────┘  │ │   │ ═══════════════════════   ││
│  │ ┌──────┐ ┌──────┐ ┌──────┐  │ │   │ TOPLAM:           ₺119.07 ││
│  │ │ 🥩   │ │ 🧈   │ │ ···  │  │ │   └───────────────────────────┘│
│  │ │ Et   │ │Tereyağ│ │Daha+ │  │ │                                │
│  │ └──────┘ └──────┘ └──────┘  │ │   ┌─ Seçili Ürün Aksiyonları ─┐│
│  └──────────────────────────────┘ │   │ [MİKTAR] [İNDİRİM] [SİL] ││
│                                   │   └───────────────────────────┘│
│  ┌─ Barkod Alanı ──────────────┐ │                                │
│  │ 📷 Barkod okutun...         │ │                                │
│  │ (USB HID tarayıcı dinler)   │ │                                │
│  └──────────────────────────────┘ │                                │
├───────────────────────────────────┴─────────────────────────────────┤
│                        AKSİYON ÇUBUĞU                              │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│ │ 🆕       │ │ 🔍       │ │ 👤       │ │ 💳       │ │ ✅        │  │
│ │ YENİ     │ │ ÜRÜN     │ │ MÜŞTERİ  │ │ KART     │ │ ÖDEME    │  │
│ │ SATIŞ    │ │ ARA      │ │          │ │ İŞLEM    │ │          │  │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│ │ 🔄       │ │ 📊       │ │ 📋       │ │ ⏸️        │ │ 🔐       │  │
│ │ İADE     │ │ X-RAPOR  │ │ Z-RAPOR  │ │ BEKLET   │ │ KASA     │  │
│ │          │ │          │ │          │ │          │ │ KAPAT    │  │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Dokunmatik Aksiyon Butonları (ActionBar)

### Üst Sıra (Ana Aksiyonlar)
| Buton | Renk | İkon | Aksiyon |
|-------|------|------|---------|
| YENİ SATIŞ | Mavi | 🆕 | Sepeti temizle, yeni satış başlat |
| ÜRÜN ARA | Gri | 🔍 | Ürün arama modal (ekran klavye) |
| MÜŞTERİ | Gri | 👤 | Müşteri bağlama modal (telefon arama) |
| KART İŞLEM | Mor | 💳 | Kart sorgulama |
| ÖDEME | Yeşil (büyük) | ✅ | Ödeme panelini aç |

### Alt Sıra (Diğer)
| Buton | Renk | İkon | Aksiyon |
|-------|------|------|---------|
| İADE | Turuncu | 🔄 | İade akışını başlat |
| X-RAPOR | Gri | 📊 | Ara rapor |
| Z-RAPOR | Gri | 📋 | Gün sonu raporu + kasa kapat |
| BEKLET | Sarı | ⏸️ | Mevcut sepeti parkla, yeni satış aç |
| KASA KAPAT | Kırmızı | 🔐 | Oturum kapatma akışı |

---

## Numpad Bileşeni (Tam Ekran)
```
┌─────────────────────────────────┐
│        MİKTAR GİRİŞİ           │
│                                 │
│     ┌─────────────────────┐     │
│     │      1.250           │     │
│     └─────────────────────┘     │
│                                 │
│   ┌─────┐ ┌─────┐ ┌─────┐     │
│   │  7  │ │  8  │ │  9  │     │
│   └─────┘ └─────┘ └─────┘     │
│   ┌─────┐ ┌─────┐ ┌─────┐     │
│   │  4  │ │  5  │ │  6  │     │
│   └─────┘ └─────┘ └─────┘     │
│   ┌─────┐ ┌─────┐ ┌─────┐     │
│   │  1  │ │  2  │ │  3  │     │
│   └─────┘ └─────┘ └─────┘     │
│   ┌─────┐ ┌─────┐ ┌─────┐     │
│   │  0  │ │  .  │ │  ⌫  │     │
│   └─────┘ └─────┘ └─────┘     │
│                                 │
│   ┌───────────┐ ┌───────────┐  │
│   │   İPTAL   │ │   TAMAM   │  │
│   └───────────┘ └───────────┘  │
└─────────────────────────────────┘
```
- Buton boyutu: minimum 72x72px (parmak rahat dokunabilir)
- Ondalık ayırıcı: nokta
- Silme (⌫): son karakteri sil
- Uzun basma ⌫: tümünü temizle
- TAMAM: değeri onayla + modalı kapat
- İPTAL: değişikliği iptal + modalı kapat

---

## Ödeme Paneli (Dokunmatik)
```
┌─────────────────────────────────────────┐
│              ÖDEME                      │
│                                         │
│   TOPLAM:              ₺119.07         │
│   Ödenen:                ₺0.00         │
│   KALAN:               ₺119.07         │
│                                         │
│   ┌─ Ödeme Yöntemi Seçin ────────────┐ │
│   │ ┌────────────┐ ┌────────────┐    │ │
│   │ │  💵        │ │  💳        │    │ │
│   │ │  NAKİT     │ │ KREDİ KARTI│    │ │
│   │ └────────────┘ └────────────┘    │ │
│   │ ┌────────────┐ ┌────────────┐    │ │
│   │ │  🏦        │ │  🍽️        │    │ │
│   │ │ BANKA KARTI│ │ YEMEK KARTI│    │ │
│   │ └────────────┘ └────────────┘    │ │
│   │ ┌────────────┐ ┌────────────┐    │ │
│   │ │  🏪        │ │  ⭐        │    │ │
│   │ │MARKET KARTI│ │   PUAN     │    │ │
│   │ └────────────┘ └────────────┘    │ │
│   └──────────────────────────────────┘ │
│                                         │
│   ┌─ Yapılan Ödemeler ───────────────┐ │
│   │ Nakit         ₺100.00   [SİL]   │ │
│   │ Market Kartı   ₺19.07   [SİL]   │ │
│   └──────────────────────────────────┘ │
│                                         │
│   ┌─────────────┐  ┌────────────────┐  │
│   │    GERİ     │  │ SATIŞI TAMAMLA │  │
│   └─────────────┘  └────────────────┘  │
└─────────────────────────────────────────┘
```
- Nakit seçildiğinde → Numpad açılır (tutar girişi), para üstü otomatik hesaplanır
- Kart seçildiğinde → kalan tutar otomatik
- Market Kartı → kart numara okutma → bakiye kontrol → numpad (tutar)

---

## Barkod Okuyucu Entegrasyonu
- **Cihaz**: USB HID barkod tarayıcı (klavye emülasyonu)
- **Dinleyici**: `BarcodeListener.tsx` — gizli input alanı, her zaman focus
  - Tarayıcı okuttuğunda karakter dizisi hızla input'a yazılır + Enter ile tetiklenir
  - Normal kullanıcı yazışından ayırt etme: hız kontrolü (<50ms arası karakter = tarayıcı)
- **Ekranda görünüm**: barkod alanı sadece bilgilendirme ("📷 Barkod okutun...")
- **Manuel barkod girişi**: "ÜRÜN ARA" butonuna dokunulunca ekran klavyesi ile arama

---

## Sepette Ürün Seçimi ve Aksiyonları
- Sepet kalem satırına dokunulduğunda → satır seçili olur (mavi vurgu)
- Seçili ürün için 3 aksiyon butonu belirir (sepet altında):
  - **MİKTAR**: Numpad açılır → yeni miktar gir → TAMAM
  - **İNDİRİM**: İndirim modal → % veya ₺ seçimi → Numpad → TAMAM (yetki kontrolü)
  - **SİL**: Onay dialog → "Bu ürünü sepetten kaldır?" → Evet/Hayır
- Tekrar aynı barkod okutulursa → miktar +1 (otomatik)

---

## Satış Parklama (BEKLET)
- Mevcut sepeti geçici olarak parkla (başka müşteriye hizmet için)
- "BEKLET" dokunulunca → mevcut sepet park ediliyor, yeni boş sepet açılıyor
- Park edilmiş sepet sayısı ActionBar'da badge ile gösterilir: `⏸️ (2)`
- "BEKLET" butonuna tekrar dokunulunca → park listesi açılır → dokunarak geri yükle
- Maksimum 5 parklanmış sepet

---

## Termal Yazıcı Entegrasyonu
- **Protokol**: ESC/POS komut seti
- **Bağlantı**: Web Serial API (USB) veya WebSocket (ağ yazıcı)
- **Kağıt genişliği**: 80mm (48 karakter/satır)
- **Yazdırılabilir**: bilgi fişi, iade fişi, Z-raporu, kart sorgulama
- **Mali fiş**: ÖKC cihazı (Toshiba) yazdırır — POS'tan ayrı

---

## Dokunmatik UX Kuralları
- **Minimum buton boyutu**: 56x56px (tercih: 64x64px)
- **Butonlar arası boşluk**: minimum 8px
- **Dokunma geri bildirimi**: ripple animasyon (Material Design)
- **Sesli geri bildirim**: barkod başarılı = bip, hata = çift bip
- **Renk kodlaması**: yeşil=onay/ödeme, kırmızı=sil/iptal, mavi=bilgi, turuncu=iade, mor=kart
- **Kaydırma**: sepet listesinde yumuşak kaydırma (inertia scroll)
- **Modal'lar**: tam ekran veya %80 ekran, üst kısım dokunarak kapatma
- **Onay dialog'ları**: büyük "EVET" / "HAYIR" butonları
- **Yazı boyutu**: sepet kalemleri min 18px, toplamlar 24px, buton etiketleri 16px
- **Parlaklık/Kontrast**: yüksek kontrast mod (güneş ışığında görünürlük)
- **Ekran koruyucu**: 10dk dokunma yoksa → karanlık ekran (burn-in önleme)

---

## Performans Gereksinimleri
- Barkod okuma → sepete ekleme: <100ms (yerel cache + optimistic update)
- Ürün fiyat bilgisi: TanStack Query ile cache, stale time 5dk
- Sık satılan ürünler: local storage + API sync
- Offline tolerans: kısa süreli bağlantı kopmasında sepet korunur (sessionStorage)
- Dokunmatik yanıt: <50ms (ripple animasyon hemen başlar)

---

## Kabul Kriterleri
- [ ] Tüm işlemler dokunmatik — klavye gerekmez
- [ ] Barkod okuyucu (USB HID) → ürün sepete ekleniyor (<100ms)
- [ ] Hızlı ürün butonları çalışıyor (kategori sekmeli)
- [ ] Numpad: miktar, tutar, pin girişi çalışıyor (72px+ butonlar)
- [ ] Ödeme paneli: 6 yöntem, büyük butonlar, split payment
- [ ] Sepet kalem seçimi → miktar/indirim/sil aksiyonları
- [ ] Satış parklama çalışıyor (max 5)
- [ ] Tam ekran kiosk modu
- [ ] ÖKC durumu üst çubukta
- [ ] ActionBar: tüm butonlar dokunmatik erişilebilir
- [ ] Dokunma geri bildirimi (ripple + ses)
- [ ] Büyük yazı boyutu, yüksek kontrast
