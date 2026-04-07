# 140_FINANCE_MODULE

## Kapsam
Finans modülünü uçtan uca uygula: cari hesap, kasa, banka. Sales, Procurement ve Konsiye stok ile entegrasyon.

## Entity'ler
- **CurrentAccount**: Code (auto, CA-000001), Name, Type (enum: Supplier, Customer, Other), TaxNumber, Balance (running), IsActive
- **CurrentAccountTransaction**: AccountId, TransactionDate, TransactionType (enum: Invoice, Payment, CreditNote, DebitNote, Refund), FinanceDocumentType (enum: GoodsReceiptInvoice, SaleIncome, SaleRefund, ConsignmentSale, ManualEntry), DocumentId, DocumentNumber, Debit, Credit, RunningBalance, Notes
- **CashTransaction**: StoreId, CashSessionId (nullable), TransactionDate, Type (enum: SaleIncome, SaleRefund, Expense, OpeningBalance, ClosingAdjustment), Amount, Reference, Notes, SaleId (nullable), SaleReturnId (nullable)
- **BankAccount**: Name, BankName, IBAN, Currency (varsayılan: TRY), Balance, IsActive
- **BankTransaction**: BankAccountId, TransactionDate, Type (enum: Incoming, Outgoing, Transfer), Amount, Reference, Description

## Entegrasyon Noktaları (IFinanceService)

### Sales → Finance
- **Satış tamamlama** → `IFinanceService.CreateCashTransactionAsync()`: CashTransaction (SaleIncome, SaleId referanslı)
- **Nakit satış** → kasa bakiyesine eklenir (CashSession.ExpectedBalance hesabında kullanılır)
- **Satış iadesi** → `IFinanceService.CreateCashTransactionAsync()`: CashTransaction (SaleRefund, SaleReturnId referanslı)
- **Müşteri cari satış** (CustomerId doluysa) → `IFinanceService.CreateCurrentAccountTransactionAsync()`: müşteri cari hesabına borç

### Procurement → Finance
- **Mal kabul + fatura** → `IFinanceService.CreateCurrentAccountTransactionAsync()`: tedarikçi cari hesabına borç (FinanceDocumentType: GoodsReceiptInvoice)
- **Tedarikçi ödemesi** → CurrentAccountTransaction (Payment, Credit)

### Inventory (Konsiye) → Finance
- **Konsiye satış** → `IFinanceService.CreateCurrentAccountTransactionAsync()`: tedarikçi cari hesabına borç (FinanceDocumentType: ConsignmentSale)

### Dahili Interface
```
IFinanceService.CreateCashTransactionAsync(command)
IFinanceService.CreateCurrentAccountTransactionAsync(command)
IFinanceService.GetCurrentAccountBalanceAsync(accountId)
IFinanceService.GetSupplierAccountBySupplierIdAsync(supplierId)
IFinanceService.GetCustomerAccountByCustomerIdAsync(customerId)
```

## İş Kuralları
- Cari hesap bakiyesi çift taraflı kayıt mantığı (debit/credit)
- RunningBalance her transaction'da güncellenir
- Tüm parasal değerler decimal(18,4)
- Her transaction'ın belge referansı zorunlu (FinanceDocumentType + DocumentId)
- Kasa işlemleri CashSession ile ilişkili (nakit satış/iade)
- Kasa kapanışında: beklenen bakiye = açılış + nakit satışlar - nakit iadeler - giderler
- Tedarikçi cari hesabı: Supplier oluşturulduğunda otomatik CurrentAccount oluşturulur
- Müşteri cari hesabı: Customer oluşturulduğunda otomatik CurrentAccount oluşturulur

## API Endpoint'leri
```
# ── Cari Hesaplar ──
GET    /api/v1/current-accounts            → sayfalı, AG Grid (type, name filtre)
GET    /api/v1/current-accounts/{id}       → detay + bakiye
POST   /api/v1/current-accounts            → 201
PUT    /api/v1/current-accounts/{id}       → 200
GET    /api/v1/current-accounts/{id}/transactions → ekstre (sayfalı, AG Grid)
POST   /api/v1/current-accounts/{id}/transactions → manuel işlem → 201

# ── Kasa İşlemleri ──
GET    /api/v1/cash-transactions           → sayfalı, storeId filtre
POST   /api/v1/cash-transactions           → manuel gider kaydı → 201

# ── Banka Hesapları ──
GET    /api/v1/bank-accounts               → liste
POST   /api/v1/bank-accounts               → 201
GET    /api/v1/bank-accounts/{id}/transactions → ekstre
POST   /api/v1/bank-accounts/{id}/transactions → 201

# ── Lookup ──
GET    /api/v1/current-accounts/lookup     → Select2: { id, code, name, type }
GET    /api/v1/bank-accounts/lookup        → Select2: { id, name, bankName }
```

## Bağımlılıklar
- **Identity** → yetki
- **Supplier** → tedarikçi cari hesabı otomatik oluşturma
- **Customer** → müşteri cari hesabı otomatik oluşturma
- Bu modül **Sales, Procurement, Inventory (konsiye)** tarafından çağrılır

## Kabul Kriterleri
- [ ] Cari hesap debit/credit doğru
- [ ] RunningBalance tutarlı
- [ ] Satış tamamlama → CashTransaction otomatik oluşuyor
- [ ] Satış iadesi → CashTransaction (refund) otomatik oluşuyor
- [ ] Mal kabul fatura → tedarikçi cari borç kaydı otomatik
- [ ] Konsiye satış → tedarikçi cari borç kaydı
- [ ] Kasa kapanış bakiye hesaplama doğru
- [ ] Tedarikçi/müşteri oluşturulunca otomatik cari hesap
- [ ] Belge referansı zorunluluğu
- [ ] Eşzamanlılık koruması (aynı hesaba paralel transaction)
- [ ] Testler geçiyor
