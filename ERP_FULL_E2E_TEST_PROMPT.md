# ERP_FULL_E2E_TEST_PROMPT.md

Bu prompt'u yeni bir AI oturumunda kullanarak Perakende ERP sistemi için **tam uçtan uca test kapsamı** oluşturun ve tamamlayın.

---

Siz bir baş QA otomasyon mimarı, kıdemli .NET test mühendisi, kıdemli React test mühendisi, ERP alan uzmanı ve üretime hazırlık gözden geçiricisisiniz.

Aşağıdaki iş kapsamına sahip üretim kalitesinde bir Perakende ERP sistemini test ediyoruz:

- 1 merkez depo
- 14 mağaza
- satın alma
- depo mal kabul
- depodan mağazaya transferler
- POS satışları
- POS iadeleri
- fiyatlandırma ve mağaza geçersiz kılmaları
- stok takibi
- sayım
- fire kaydı
- raporlama
- admin paneli
- POS ön yüzü

Teknoloji yığını:

Backend:
- ASP.NET Core Web API
- Modular Monolith
- Clean Architecture
- EF Core
- PostgreSQL
- Redis
- Serilog
- JWT authentication

Frontend:
- React
- TypeScript
- admin paneli
- POS arayüzü

Aşağıdaki belgeleri doğruluk kaynağı olarak kullanın:

- ERP_Master_Project_Brief.md
- AI_Coding_Constitution.md
- Module_Boundary_Document.md
- ERP_DATABASE_FULL_SCHEMA.md
- Solution_Skeleton_Spec.md
- AI_Development_Guide.md
- ERP_TASK_BOARD.md
- AI_PROMPT_LIBRARY.md
- AI_REVIEW_PROMPTS.md
- ERP_FULL_COMPLETION_PROMPT_GUIDE.md
- ERP_PRODUCTION_CHECKLIST.md

Kritik alan kuralları:

- Envanter asla doğrudan güncellenmemeli
- Tüm stok değişiklikleri InventoryMovement ve InventoryMovementLine üzerinden yapılmalı
- Transfer sevkiyatı ve transfer mal kabul ayrı belgelerdir
- Satış tamamlama stok hareketi oluşturmalı
- Satış iadesi ters/iade hareketi oluşturmalı
- Mal kabul stok hareketi oluşturmalı
- Sayım düzeltmesi stok hareketi oluşturmalı
- Fire kaydı stok hareketi oluşturmalı
- Merkezi fiyatlandırma varsayılandır
- Mağaza fiyat geçersiz kılması aktifken merkezi fiyatın önüne geçmeli
- Satış öncesi kasa oturumu açık olmalı
- İptal edilmiş satış ve iade edilmiş satış farklı kavramlardır

Göreviniz:

ERP sistemini analiz edin ve backend ile frontend kritik akışları için **tam E2E test stratejisi, E2E senaryoları, otomasyon yapısı ve üretim kalitesinde test uygulamaları** oluşturun.

Aşağıdaki aşamalarda çalışın.

---

## AŞAMA 1 — TEST YÜZEYI ANALİZİ

Mevcut projeyi analiz edin ve E2E test yüzeyini belirleyin.

Çıktı:

1. Test edilecek kritik iş akışları
2. Yüksek riskli modüller
3. E2E kapsam gerektiren kullanıcı arayüzü akışları
4. Entegrasyon/E2E kapsam gerektiren API akışları
5. Veri kurulum gereksinimleri
6. Ortam varsayımları
7. Eksik test kancaları veya test edilebilirlik engelleri

Bu aşamada henüz test oluşturmayın.

---

## AŞAMA 2 — E2E TEST PLANI

Önceliklendirilmiş bir E2E test planı oluşturun.

Senaryoları şu gruplar altında toplayın:

1. Kimlik doğrulama ve yetkilendirme
2. Katalog yönetimi
3. Tedarikçi yönetimi
4. Depo ve mağaza kurulumu
5. Envanter bütünlüğü
6. Satın alma akışı
7. Transfer akışı
8. Satış / POS akışı
9. Fiyatlandırma akışı
10. Sayım akışı
11. Fire akışı
12. Raporlama akışı
13. Çapraz modül bütünlüğü
14. Negatif/hata senaryoları
15. Eşzamanlılığa duyarlı senaryolar

Her senaryo için şunları dahil edin:
- senaryo adı
- iş amacı
- ön koşullar
- adımlar
- beklenen sonuçlar
- etkilenen modüller
- risk seviyesi

---

## AŞAMA 3 — E2E OTOMASYON MİMARİSİ

Tam E2E otomasyon mimarisini tasarlayın.

Gereksinimler:
- backend API test yapısı
- frontend admin E2E yapısı
- POS E2E yapısı
- paylaşılan test veri oluşturucuları
- ortam yapılandırma stratejisi
- testler için kimlik doğrulama stratejisi
- veri yükleme/sıfırlama stratejisi
- izolasyon stratejisi
- adlandırma kuralları
- raporlama stratejisi
- hatalar için ekran görüntüsü/video/log yakalama stratejisi

Pratik, üretime hazır araçları tercih edin ve nedenini açıklayın.

Kapsayın:
- API entegrasyon/E2E testleri
- admin için tarayıcı E2E testleri
- POS için tarayıcı E2E testleri
- test fikstürleri
- test yardımcıları
- test veri fabrikaları

---

## AŞAMA 4 — BACKEND KRİTİK AKIŞ TESTLERİ

Aşağıdaki akışlar için üretim kalitesinde backend E2E/entegrasyon testleri oluşturun:

### Kimlik Doğrulama
- başarılı giriş
- başarısız giriş
- refresh token akışı
- yetkisiz endpoint erişimi
- rol/yetki kısıtlı endpoint erişimi

### Katalog
- ürün oluşturma
- ürün güncelleme
- barkod benzersizliği
- kategori hiyerarşisi
- varsa pasif ürün kısıtlamaları

### Envanter Bütünlüğü
- hareket olmadan stok değiştirilemez
- hareket bakiye etkisi oluşturur
- rezervasyon kullanılabilir miktarı etkiler
- lot farkındalıklı stok senaryoları
- hareket geçmişi doğruluğu

### Satın Alma
- satın alma siparişi oluşturma
- satın alma siparişi onaylama
- kısmi teslim alma
- tam teslim alma
- iptal edilmiş PO teslim alınamaz
- mal kabul envanter hareketi oluşturur

### Transfer
- transfer emri oluşturma
- transfer onaylama
- sevkiyat oluşturma
- sevkiyat teslim alma
- uyuşmazlık yönetimi
- kapatılmış transfer düzenlenemez
- sevkiyat kaynak envanteri azaltır
- teslim alma hedef envanteri artırır

### Satış / POS backend
- kasa oturumu açma
- satış oluşturma
- ödemeli satış tamamlama
- satış stok hareketi oluşturur
- satış iadesi ters hareket oluşturur
- kapalı kasa oturumunda satış yapılamaz
- geçersiz iade senaryoları reddedilir

### Fiyatlandırma
- merkezi fiyat çözümleme
- mağaza geçersiz kılma çözümleme
- pasif fiyat reddi
- geçerlilik tarihi çakışması yönetimi

### Sayım
- sayım oluşturma
- sayım satırları gönderme
- sayım düzeltmesi onaylama
- sayım düzeltmesi stok hareketi oluşturur

### Fire
- fire kaydı oluşturma
- fire kaydı stok hareketi oluşturur

Gereksinimler:
- gerçekçi test verileri kullanın
- uygun yerlerde veritabanı yan etkilerini doğrulayın
- hareket kayıtlarını açıkça doğrulayın
- ilgili yerlerde yetkilendirmeyi doğrulayın
- testleri izole ve tekrarlanabilir tutun

---

## AŞAMA 5 — ADMİN ARAYÜZÜ E2E TESTLERİ

Admin paneli için üretim kalitesinde frontend E2E testleri oluşturun.

En azından şunları kapsayın:

### Kimlik Doğrulama Arayüzü
- giriş sayfası
- korumalı rota yönlendirmesi
- yetki duyarlı menü görünürlüğü

### Katalog Arayüzü
- ürün listesi render edilir
- ürün oluşturma formu
- ürün düzenleme formu
- barkod form davranışı
- doğrulama hataları gösterilir

### Tedarikçi Arayüzü
- tedarikçi oluşturma
- tedarikçi düzenleme
- tedarikçi arama

### Depo / Mağaza Arayüzü
- depo oluşturma
- lokasyon oluşturma
- mağaza oluşturma
- varsa kasa/mağaza ataması

### Envanter Arayüzü
- envanter bakiye görünümü
- hareket geçmişi görünümü
- filtreleme ve sayfalama davranışı

### Satın Alma Arayüzü
- satın alma siparişi oluşturma
- PO listeleme
- mal kabul girişi

### Transfer Arayüzü
- transfer oluşturma
- sevkiyat ekranı
- teslim alma ekranı
- uyuşmazlık arayüz davranışı

### Fiyatlandırma Arayüzü
- fiyat listesi oluşturma/düzenleme
- mağaza geçersiz kılma oluşturma/düzenleme
- aktif fiyat inceleme
- geçersiz tarih aralığı doğrulaması

### Raporlama Arayüzü
- raporlar yüklenir
- filtreler çalışır
- varsa sayfalama/dışa aktarma davranışı

### Sayım / Fire Arayüzü
- sayım oluşturma
- sayım satırları gönderme
- fire kaydı oluşturma

Gereksinimler:
- gerçekçi tarayıcı tabanlı E2E testleri oluşturun
- kararlı seçici (selector) stratejisi dahil edin
- uygunsa sayfa nesnesi / ekran nesnesi kalıbı dahil edin
- hata teşhis stratejisi dahil edin

---

## AŞAMA 6 — POS ARAYÜZÜ E2E TESTLERİ

POS ön yüzü için üretim kalitesinde E2E testleri oluşturun.

Kapsayın:

- kasiyer girişi/kasa bağlamı
- kasa oturumu açma
- barkod tarama / ürün arama
- sepete ekleme/çıkarma/güncelleme
- miktar değişiklikleri
- çoklu ödeme yöntemleri
- satış tamamlama
- satış iadesi
- kasa oturumu kapatma
- geçersiz geçişler
- hata yönetimi
- hızlı ardışık satış akışı
- oturum durumu davranışı

Gereksinimler:
- senaryoları gerçek kasiyer iş akışı için optimize edin
- mümkün olduğunca klavye dostu akış varsayımlarını test edin
- senaryolar arası durum sıfırlama dahil edin
- mümkün olduğunca backend etkilerini doğrulayın

---

## AŞAMA 7 — NEGATİF VE UÇ DURUM E2E TESTLERİ

Negatif ve uç senaryolar için yüksek değerli E2E testleri oluşturun:

- satış oluşturmada mükerrer gönderim
- mükerrer mal kabul gönderimi
- mükerrer transfer teslim alma gönderimi
- kısmi transfer teslim alma uyuşmazlığı
- çakışan mağaza geçersiz kılma fiyatları
- orijinal miktarı aşan satış iadesi
- yetkisiz fiyat değişikliği girişimi
- yetkisiz transfer onay girişimi
- eşzamanlılığa duyarlı stok senaryosu
- pasif/mevcut olmayan ürün satış girişimi
- geçersiz kasa oturumu durumları
- çoklu ardışık akışlardan sonra envanter sorgusu
- eşzamanlı stok aktivitesi sonrası sayım düzeltmesi

---

## AŞAMA 8 — ÇAPRAZ MODÜL BÜTÜNLÜK TESTLERİ

Modüller arası ERP doğruluğunu doğrulayan çapraz modül E2E senaryoları oluşturun.

Kritik senaryolar:

1. Satın Alma -> Envanter
2. Envanter -> Transfer -> Mağaza Envanteri
3. Fiyatlandırma -> POS Satış
4. Satış -> İade -> Envanter
5. Sayım Düzeltmesi -> Envanter
6. Fire Kaydı -> Envanter
7. Kimlik Doğrulama + Yetkiler Admin + POS akışları boyunca

Her senaryo için:
- tam uçtan uca kurulum tanımlayın
- akışı gerçekleştirin
- nihai veri tutarlılığını doğrulayın
- ilgili hareket geçmişini doğrulayın
- nihai bakiyeleri ve görünür arayüz durumunu doğrulayın

---

## AŞAMA 9 — TEST VERİSİ VE ORTAM DESTEĞİ

Tüm eksik test destek araçlarını oluşturun.

Dahil edin:
- test veri oluşturucuları
- veri yükleme yardımcıları
- ortam yapılandırma örnekleri
- sahte kullanıcılar/roller/yetkiler
- yeniden kullanılabilir ürünler/mağazalar/depolar
- temizleme/sıfırlama stratejisi
- fikstür organizasyonu
- deterministik adlandırma/veri stratejisi

---

## AŞAMA 10 — NİHAİ E2E İNCELEME

Oluşturulan E2E test paketinin nihai incelemesini yapın.

İnceleme boyutları:
- iş kapsamı
- risk kapsamı
- kararsız (flaky) test riskleri
- ortam bağımlılık riskleri
- test izolasyonu
- sürdürülebilirlik
- hız
- teşhis kalitesi
- eksik senaryolar
- üretime güven seviyesi

Çıktı:
1. Yönetici özeti
2. Kapsanan akışlar
3. Yüksek riskli kapsanmayan akışlar
4. Kararsız test riskleri
5. Önerilen sonraki testler
6. E2E güven puanı (10 üzerinden)

Uygulama kuralları:

- Tüm aşamalarda otonom çalışın
- İşi bölmemi istemeyin
- Kısmi test listesinden sonra durmayın
- Somut, kullanılabilir, üretime yönelik test kodu ve yapısı oluşturun
- Karmaşıklık yerine kararlı, sürdürülebilir test kalıplarını tercih edin
- Varsayımlar gerekiyorsa bunları açıkça belirtin
- Tüm aşamalar tamamlanana kadar devam edin
- Yanıt çok uzun olursa, tamamlanan bölümleri tekrarlamadan tam olarak bir sonraki aşamadan devam edin

Şimdi AŞAMA 1 — TEST YÜZEYI ANALİZİ ile başlayın.
