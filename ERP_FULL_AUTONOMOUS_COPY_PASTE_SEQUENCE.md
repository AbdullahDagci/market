# ERP_FULL_AUTONOMOUS_COPY_PASTE_SEQUENCE.md

Bu paket, ERP + POS projesini **otonom AI çalışma biçimiyle** ilerletmek için hazırlandı.

## Kullanım

Her yeni AI oturumunda:

1. `000_BOOTSTRAP_SUPER_PROMPT.md` gönder (mimari + UI/UX kurallarını yükler)
2. Sıradaki numaralı prompt dosyasını gönder
3. AI çıktısını al ve kodu uygula
4. İlgili `REVIEW` promptunu gönder
5. AI onay verirse sonraki numaraya geç
6. Oturum sonunda `999_MEMORY_UPDATE_PROMPT.md` gönder

## Çalışma Sırası

### Temel Altyapı
| # | Dosya | Açıklama |
|---|-------|----------|
| 001 | FOUNDATION_SOLUTION | Çözüm iskeleti, middleware, altyapı |
| 002 | FOUNDATION_REVIEW | Altyapı inceleme |

### Backend Modüller
| # | Modül | Dosya |
|---|-------|-------|
| 010-011 | Identity | Kullanıcı, rol, yetki, JWT |
| 020-021 | Catalog | Ürün, kategori, marka, barkod, varyant, bundle |
| 025 | Customer | Müşteri, market kartı, sadakat puanı |
| 030-031 | Supplier | Tedarikçi yönetimi |
| 040-041 | Warehouse | Depo, bölge, lokasyon |
| 050-051 | Store | Mağaza, kasa, bölüm |
| 060-061 | Inventory | Stok hareketi, bakiye, lot, rezervasyon |
| 070-071 | Procurement | Satın alma, mal kabul |
| 080-081 | Transfer | Depo→mağaza transfer, sevkiyat, teslim |
| 090-091 | Sales/POS | Satış, ödeme, iade, kasa oturumu |
| 100-101 | Pricing | Fiyat listesi, mağaza override |
| 110-111 | Reporting | Raporlar, dashboard |
| 120-121 | Counting | Sayım, düzeltme |
| 130-131 | Waste | Fire kaydı |
| 140-141 | Finance | Cari hesap, kasa, banka |
| 150-151 | Integration | Outbox, webhook, entegrasyon log |
| 160-161 | System/Audit | Audit log, ayarlar, referans veri |

### Frontend
| # | Uygulama | Dosya |
|---|----------|-------|
| 200-202 | Admin Panel | Mimari + ekranlar + inceleme |
| 210-212 | POS | Mimari + akışlar + inceleme |
| 220-221 | Mobil Depo | PWA + inceleme |

### Güçlendirme
| # | Alan | Dosya |
|---|------|-------|
| 300 | Test Otomasyonu | Birim, entegrasyon, E2E |
| 301 | Güvenlik | OWASP, auth, data güvenliği |
| 302 | Performans | N+1, cache, index, frontend |
| 303 | Gözlemlenebilirlik | Log, health, metrik |
| 310 | DevOps | Docker, CI/CD, migration |
| 311 | Üretime Hazırlık | Nihai kontrol listesi |

### Oturum Kapanışı
| # | Dosya |
|---|-------|
| 999 | MEMORY_UPDATE_PROMPT |

## Kritik Kurallar

1. **Sırayı bozma** — modül bağımlılıkları sıralıdır
2. **Review almadan devam etme** — özellikle: Inventory, Procurement, Transfer, Sales, Pricing
3. **Review'de kritik sorun çıkarsa dur** — düzelt, tekrar review al
4. **Her oturumda bootstrap ile başla** — bağlam kaybını önler
5. **Her oturumu memory update ile bitir** — ilerleme kaydı

## Teknoloji Özeti (Hızlı Referans)
- **Backend**: ASP.NET Core 8, EF Core 8, PostgreSQL, Redis, FluentValidation
- **Admin**: React 18, TypeScript, AG Grid, react-select (Select2), shadcn/ui, Tailwind, TanStack Query, Zustand
- **POS**: React 18, TypeScript, tam ekran, klavye odaklı
- **Mobil**: React PWA, kamera barkod
