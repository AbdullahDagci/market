# 121_COUNTING_REVIEW

## Kontrol Listesi
- [ ] Durum geçişleri doğru ve geçersiz geçişler engellenmiş
- [ ] SystemQuantity sayım başlangıcında snapshot alınıyor
- [ ] Onay → düzeltme hareketi (CountAdjustmentPlus/Minus) transaction içinde
- [ ] Eşzamanlı sayım engeli (aynı lokasyon)
- [ ] Onay yetkisi permission kontrolü
- [ ] Fark hesaplama doğru (CountedQuantity - SystemQuantity)
- [ ] Testler: durum geçişi, düzeltme hareketi, eşzamanlılık engeli

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
