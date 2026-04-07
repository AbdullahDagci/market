# 300_TEST_AUTOMATION

## Kapsam
Tüm çözümü analiz et ve eksik testleri oluştur.

## Test Piramidi

### Birim Testleri (xUnit + FluentAssertions + NSubstitute)
- Domain entity iş kuralları
- Service metodları (iş mantığı katmanı)
- Validator'lar
- Fiyat çözümleme mantığı
- Durum geçiş kuralları

### Entegrasyon Testleri (WebApplicationFactory + Testcontainers PostgreSQL)
- API endpoint'leri uçtan uca
- Veritabanı etkileşimi
- Kimlik doğrulama / yetkilendirme akışları
- Modüller arası entegrasyon (PO → mal kabul → stok hareketi)

### Eşzamanlılık Testleri
- Aynı ürün/lokasyona paralel stok hareketi
- Aynı kasada paralel satış
- Aynı PO'ya paralel mal kabul

### Frontend Testleri (Vitest + React Testing Library)
- Component render testleri
- Form validation testleri
- Hook testleri (useSale, usePayment)

### E2E Testleri (Playwright)
- Admin: giriş → ürün oluştur → fiyat ata → stok kontrol
- POS: oturum aç → barkod okut → ödeme → fiş
- Kritik akışlar: PO → mal kabul → transfer → satış → iade

## Öncelik Sırası
1. Inventory (altın kural testleri)
2. Sales/POS (stok hareketi + ödeme)
3. Procurement (durum akışı + stok hareketi)
4. Transfer (sevkiyat/teslim + uyuşmazlık)
5. Pricing (fiyat çözümleme)
6. Identity (auth + RBAC)
7. Diğerleri

## Kabul Kriterleri
- [ ] Birim test kapsamı: kritik iş kuralları %100
- [ ] Entegrasyon testleri: her modülün ana akışı
- [ ] Eşzamanlılık testleri: stok, kasa, PO
- [ ] Tüm testler CI'da çalışabilir (Testcontainers)
- [ ] Test süresi kabul edilebilir (<5dk birim, <10dk entegrasyon)
