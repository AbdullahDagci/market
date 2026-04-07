# 040_WAREHOUSE_MODULE

## Kapsam
Depo modülünü uçtan uca uygula: depo, bölge, lokasyon hiyerarşisi.

## Entity'ler
- **Warehouse**: Code (auto, WH-001), Name, Address, City, IsActive, IsDefault (tek default depo)
- **WarehouseZone**: WarehouseId, Code, Name, ZoneType (enum: Receiving, Storage, Shipping, Cold, Frozen)
- **WarehouseLocation**: WarehouseZoneId, Code (örn: A-01-03), Name, Aisle, Rack, Shelf, IsActive

## İş Kuralları
- Depo kodu benzersiz
- Lokasyon kodu depo içinde benzersiz (composite unique: WarehouseId + Code)
- Stokta ürün olan lokasyon deaktive edilemez
- Bölge tipi depolama kurallarını belirler (soğuk zincir ürünleri sadece Cold/Frozen bölgeye)
- Varsayılan depo her zaman 1 tane

## API Endpoint'leri
```
GET    /api/v1/warehouses            → liste
GET    /api/v1/warehouses/{id}       → detay (zone ve location dahil)
POST   /api/v1/warehouses            → 201
PUT    /api/v1/warehouses/{id}       → 200
DELETE /api/v1/warehouses/{id}       → soft delete → 204 (stok varsa 409)

GET    /api/v1/warehouses/{id}/zones           → bölge listesi
POST   /api/v1/warehouses/{id}/zones           → 201
GET    /api/v1/warehouses/{id}/zones/{zoneId}/locations → lokasyon listesi
POST   /api/v1/warehouses/{id}/locations       → 201
PUT    /api/v1/warehouses/{id}/locations/{locId} → 200

GET    /api/v1/warehouses/lookup     → Select2: { id, code, name }
GET    /api/v1/warehouses/{id}/locations/lookup → Select2: { id, code, zoneName }
```

## Bağımlılıklar
- **Identity** → scope filtreleme (kullanıcı sadece yetkili depoları görür)

## Kabul Kriterleri
- [ ] Depo → Bölge → Lokasyon hiyerarşisi çalışıyor
- [ ] Lokasyon kodu depo içinde benzersiz
- [ ] Stoklu lokasyon deaktive edilemiyor (Inventory modülüne interface bırak)
- [ ] Lookup endpoint'leri Select2 uyumlu
- [ ] Testler geçiyor
