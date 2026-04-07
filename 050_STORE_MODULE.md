# 050_STORE_MODULE

## Kapsam
Mağaza modülünü uçtan uca uygula.

## Entity'ler
- **Store**: Code (auto, STR-001), Name, Address, City, District, Phone, TaxOffice, TaxNumber, MersisNo, IsActive
- **StoreRegister**: StoreId, Code (KASA-01), Name, IsActive, FiscalDeviceId (nullable — bağlı ÖKC)
- **StoreSection**: StoreId, Name, SortOrder (bölüm: manav, kasap, market vb.)

### ÖKC Cihaz Yönetimi
- **FiscalDevice**: StoreId, RegisterId (nullable — hangi kasaya bağlı), Brand (enum: Toshiba), Model (örn: "Toshiba TCx800"), SerialNumber (benzersiz — cihaz seri numarası), FiscalMemoryNumber (mali bellek numarası, benzersiz), IPAddress (nullable — ağ üzerinden bağlantı), Port (nullable), ConnectionType (enum: TCPIP, USB, SerialPort), ComPort (nullable — seri port: COM3), Status (enum: Active, Maintenance, OutOfService, Decommissioned), FirmwareVersion, LastZReportNumber, LastZReportDate, ActivationDate, WarrantyExpiryDate (nullable), GIBRegistrationNumber (GİB sicil no), Notes, IsActive

## İş Kuralları
- Mağaza kodu benzersiz
- Kasa kodu mağaza içinde benzersiz
- Aktif kasa oturumu olan kasa deaktive edilemez
- Mağazanın en az 1 aktif kasası olmalı
- ÖKC seri numarası ve mali bellek numarası sistem genelinde benzersiz
- Her kasanın bir ÖKC cihazına bağlanması zorunlu (POS satış yapabilmek için)
- Cihaz bakımda (Maintenance) ise o kasadan satış yapılamaz
- LastZReportNumber/Date her Z-raporu sonrası otomatik güncellenir

## API Endpoint'leri
```
GET    /api/v1/stores               → sayfalı
GET    /api/v1/stores/{id}          → detay (register, section dahil)
POST   /api/v1/stores               → 201
PUT    /api/v1/stores/{id}          → 200
DELETE /api/v1/stores/{id}          → soft delete → 204 (stok veya aktif oturum varsa 409)

POST   /api/v1/stores/{id}/registers → 201
PUT    /api/v1/stores/{id}/registers/{regId} → 200
POST   /api/v1/stores/{id}/sections  → 201

GET    /api/v1/stores/lookup        → Select2: { id, code, name }
GET    /api/v1/stores/{id}/registers/lookup → Select2: { id, code, name }

# ÖKC Cihaz Yönetimi
GET    /api/v1/fiscal-devices              → sayfalı, AG Grid (store, status filtre)
GET    /api/v1/fiscal-devices/{id}         → detay
POST   /api/v1/fiscal-devices              → 201
PUT    /api/v1/fiscal-devices/{id}         → 200
PUT    /api/v1/fiscal-devices/{id}/status  → durum değiştir (Maintenance, Active, OutOfService)
GET    /api/v1/fiscal-devices/{id}/z-report-history → Z-raporu geçmişi
GET    /api/v1/stores/{id}/fiscal-devices  → mağazadaki cihazlar
```

## Bağımlılıklar
- **Identity** → scope filtreleme

## Kabul Kriterleri
- [ ] Mağaza/kasa CRUD çalışıyor
- [ ] Kasa kodu mağaza içinde benzersiz
- [ ] ÖKC cihaz CRUD çalışıyor
- [ ] Seri numarası ve mali bellek numarası benzersizliği
- [ ] Kasa ↔ ÖKC bağlantısı çalışıyor
- [ ] ÖKC durum yönetimi (Active, Maintenance, OutOfService)
- [ ] Lookup endpoint'leri Select2 uyumlu
- [ ] Testler geçiyor
