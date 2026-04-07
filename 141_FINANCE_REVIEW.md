# 141_FINANCE_REVIEW

## Kontrol Listesi

### Entegrasyon
- [ ] Sales → CashTransaction otomatik oluşuyor (SaleIncome, SaleRefund)
- [ ] Procurement → CurrentAccountTransaction otomatik (GoodsReceiptInvoice → tedarikçi borç)
- [ ] Konsiye satış → CurrentAccountTransaction (ConsignmentSale → tedarikçi borç)
- [ ] Tedarikçi oluşturulunca otomatik CurrentAccount
- [ ] Müşteri oluşturulunca otomatik CurrentAccount
- [ ] IFinanceService interface tüm gerekli metodları içeriyor

### Veri Bütünlüğü
- [ ] Çift taraflı kayıt mantığı doğru (debit/credit dengesi)
- [ ] RunningBalance her transaction'da tutarlı
- [ ] FinanceDocumentType ve InventoryDocumentType ayrı enum'lar
- [ ] Belge referansı zorunlu (FinanceDocumentType + DocumentId)
- [ ] Parasal değerler decimal(18,4)

### Kasa
- [ ] CashTransaction.SaleId/SaleReturnId referansı doğru
- [ ] Kasa kapanış: beklenen = açılış + nakit satışlar - nakit iadeler - giderler
- [ ] CashSession ile CashTransaction tutarlılığı

### Eşzamanlılık
- [ ] Aynı hesaba paralel transaction → RunningBalance tutarlı
- [ ] Optimistic concurrency veya lock

### Test
- [ ] Satış → CashTransaction testi
- [ ] İade → refund testi
- [ ] Mal kabul → tedarikçi borç testi
- [ ] RunningBalance tutarlılık testi
- [ ] Eşzamanlılık testi

## Çıktı
Özet → Sorunlar → Düzeltmeler → **Onaylandı** / **Engellendi**
