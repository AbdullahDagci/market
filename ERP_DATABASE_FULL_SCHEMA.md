# ERP DATABASE FULL SCHEMA

**Proje**: Perakende ERP + POS Sistemi
**Veritabani**: PostgreSQL
**ORM**: EF Core 8
**Son Guncelleme**: 2026-03-25

---

## Genel Kurallar

- Tum tablolar `Id` (Guid, PK) alani icerir
- Audit alanlari: `CreatedAt` (timestamptz), `CreatedBy` (Guid), `UpdatedAt` (timestamptz, nullable), `UpdatedBy` (Guid, nullable)
- Soft delete alanlari (uygun entity'lerde): `IsDeleted` (bool, default false), `DeletedAt` (timestamptz, nullable), `DeletedBy` (Guid, nullable)
- Parasal degerler: `decimal(18,4)`
- Miktar degerleri: `decimal(18,4)`
- Concurrency: PostgreSQL `xmin` system column
- Varsayilan para birimi: TRY

---

## ICERIK

1. [Identity Modulu](#1-identity-modulu)
2. [Catalog Modulu](#2-catalog-modulu)
3. [Customer Modulu](#3-customer-modulu)
4. [Supplier Modulu](#4-supplier-modulu)
5. [Warehouse Modulu](#5-warehouse-modulu)
6. [Store Modulu](#6-store-modulu)
7. [Inventory Modulu](#7-inventory-modulu)
8. [Procurement Modulu](#8-procurement-modulu)
9. [Transfer Modulu](#9-transfer-modulu)
10. [Sales/POS Modulu](#10-salespos-modulu)
11. [Pricing Modulu](#11-pricing-modulu)
12. [Counting Modulu](#12-counting-modulu)
13. [Waste Modulu](#13-waste-modulu)
14. [Finance Modulu](#14-finance-modulu)
15. [Integration Modulu](#15-integration-modulu)
16. [System/Audit Modulu](#16-systemaudit-modulu)
17. [ER Diagram Aciklamasi](#17-er-diagram-aciklamasi)
18. [Seed Data](#18-seed-data)

---

## 1. Identity Modulu

### 1.1 User

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Email | varchar(256) | Hayir | - | Kullanici e-posta |
| PasswordHash | varchar(512) | Hayir | - | BCrypt hash |
| FullName | varchar(200) | Hayir | - | Ad soyad |
| Phone | varchar(20) | Evet | - | Telefon |
| IsActive | bool | Hayir | true | Aktiflik |
| LastLoginAt | timestamptz | Evet | - | Son giris zamani |
| IsDeleted | bool | Hayir | false | Soft delete |
| DeletedAt | timestamptz | Evet | - | Silinme zamani |
| DeletedBy | Guid | Evet | - | Silen kullanici |
| CreatedAt | timestamptz | Hayir | now() | Olusturma zamani |
| CreatedBy | Guid | Hayir | - | Olusturan |
| UpdatedAt | timestamptz | Evet | - | Guncelleme zamani |
| UpdatedBy | Guid | Evet | - | Guncelleyen |

**Tablo adi**: `users`
**PK**: `Id`
**Unique**: `Email` (case-insensitive, where IsDeleted = false)
**Indeksler**: `IX_users_Email`, `IX_users_IsActive`

---

### 1.2 Role

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(100) | Hayir | - | Rol adi |
| Description | varchar(500) | Evet | - | Aciklama |
| IsSystem | bool | Hayir | false | Sistem rolu (silinemez) |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `roles`
**PK**: `Id`
**Unique**: `Name`
**Indeksler**: `IX_roles_Name`

---

### 1.3 Permission

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(100) | Hayir | - | Yetki kodu (ornek: Catalog.Products.Create) |
| Name | varchar(200) | Hayir | - | Gorunen ad |
| Module | varchar(50) | Hayir | - | Modul adi |
| Description | varchar(500) | Evet | - | Aciklama |

**Tablo adi**: `permissions`
**PK**: `Id`
**Unique**: `Code`
**Indeksler**: `IX_permissions_Code`, `IX_permissions_Module`

---

### 1.4 UserRole

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| UserId | Guid | Hayir | - | FK -> users.Id |
| RoleId | Guid | Hayir | - | FK -> roles.Id |

**Tablo adi**: `user_roles`
**PK**: Composite (UserId, RoleId)
**FK**: `UserId` -> `users.Id`, `RoleId` -> `roles.Id`
**Iliski**: User (1) -> (N) UserRole (N) <- (1) Role (N-N)

---

### 1.5 RolePermission

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| RoleId | Guid | Hayir | - | FK -> roles.Id |
| PermissionId | Guid | Hayir | - | FK -> permissions.Id |

**Tablo adi**: `role_permissions`
**PK**: Composite (RoleId, PermissionId)
**FK**: `RoleId` -> `roles.Id`, `PermissionId` -> `permissions.Id`
**Iliski**: Role (1) -> (N) RolePermission (N) <- (1) Permission (N-N)

---

### 1.6 RefreshToken

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| UserId | Guid | Hayir | - | FK -> users.Id |
| Token | varchar(512) | Hayir | - | Refresh token degeri |
| ExpiresAt | timestamptz | Hayir | - | Gecerlilik bitis |
| CreatedByIp | varchar(50) | Evet | - | Olusturan IP |
| RevokedAt | timestamptz | Evet | - | Iptal zamani |
| RevokedByIp | varchar(50) | Evet | - | Iptal eden IP |
| ReplacedByToken | varchar(512) | Evet | - | Yenilenen token |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `refresh_tokens`
**PK**: `Id`
**FK**: `UserId` -> `users.Id`
**Indeksler**: `IX_refresh_tokens_Token`, `IX_refresh_tokens_UserId`
**Iliski**: User (1) -> (N) RefreshToken

---

### 1.7 UserStoreScope

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| UserId | Guid | Hayir | - | FK -> users.Id |
| StoreId | Guid | Hayir | - | FK -> stores.Id |

**Tablo adi**: `user_store_scopes`
**PK**: Composite (UserId, StoreId)
**FK**: `UserId` -> `users.Id`, `StoreId` -> `stores.Id`
**Iliski**: User (1) -> (N) UserStoreScope (N) <- (1) Store

---

### 1.8 UserWarehouseScope

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| UserId | Guid | Hayir | - | FK -> users.Id |
| WarehouseId | Guid | Hayir | - | FK -> warehouses.Id |

**Tablo adi**: `user_warehouse_scopes`
**PK**: Composite (UserId, WarehouseId)
**FK**: `UserId` -> `users.Id`, `WarehouseId` -> `warehouses.Id`
**Iliski**: User (1) -> (N) UserWarehouseScope (N) <- (1) Warehouse

### 1.9 UserDelegation

**Tablo adi**: `user_delegations`

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | No | gen_random_uuid() | PK |
| DelegatorUserId | Guid | No | | Vekalet veren kullanici |
| DelegateUserId | Guid | No | | Vekil kullanici |
| StartDate | timestamptz | No | | Vekalet baslangic |
| EndDate | timestamptz | No | | Vekalet bitis |
| Reason | varchar(500) | No | | Vekalet gerekçesi |
| Status | varchar(20) | No | 'Active' | Active, Expired, Revoked |
| RevokedAt | timestamptz | Yes | | Iptal zamani |
| RevokedBy | Guid | Yes | | Iptal eden |
| CreatedAt | timestamptz | No | now() | |
| CreatedBy | Guid | No | | |
| UpdatedAt | timestamptz | Yes | | |
| UpdatedBy | Guid | Yes | | |

**FK**: `DelegatorUserId` -> `users.Id`, `DelegateUserId` -> `users.Id`, `RevokedBy` -> `users.Id`
**Index**: `IX_user_delegations_delegate_status` (DelegateUserId, Status) — vekil giri$inde aktif vekaletleri hizli bulmak icin
**Index**: `IX_user_delegations_delegator` (DelegatorUserId)
**Constraint**: `DelegatorUserId != DelegateUserId` — kisi kendine vekalet veremez
**Iliski**: User (1) -> (N) UserDelegation (as delegator), User (1) -> (N) UserDelegation (as delegate)

### 1.10 UserDelegationRole

**Tablo adi**: `user_delegation_roles`

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | No | gen_random_uuid() | PK |
| UserDelegationId | Guid | No | | Vekalet referansi |
| RoleId | Guid | No | | Devredilen rol |

**PK**: Composite (UserDelegationId, RoleId)
**FK**: `UserDelegationId` -> `user_delegations.Id` (CASCADE), `RoleId` -> `roles.Id`
**Iliski**: UserDelegation (1) -> (N) UserDelegationRole (N) <- (1) Role

---

## 2. Catalog Modulu

### 2.1 Category

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(200) | Hayir | - | Kategori adi |
| ParentCategoryId | Guid | Evet | - | FK -> categories.Id (max 3 seviye) |
| SortOrder | int | Hayir | 0 | Siralama |
| IsActive | bool | Hayir | true | Aktiflik |
| IsDeleted | bool | Hayir | false | Soft delete |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `categories`
**PK**: `Id`
**FK**: `ParentCategoryId` -> `categories.Id` (self-referencing)
**Indeksler**: `IX_categories_ParentCategoryId`, `IX_categories_Name`
**Iliski**: Category (1) -> (N) Category (alt kategoriler), Category (1) -> (N) Product

---

### 2.2 Brand

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(200) | Hayir | - | Marka adi |
| IsActive | bool | Hayir | true | Aktiflik |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `brands`
**PK**: `Id`
**Unique**: `Name` (where IsDeleted = false)
**Iliski**: Brand (1) -> (N) Product

---

### 2.3 ProductUnit

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(50) | Hayir | - | Birim adi (adet, kg, lt, paket, koli, gr) |
| Symbol | varchar(10) | Hayir | - | Kisaltma |
| IsDecimal | bool | Hayir | false | Ondalikli mi (kg, lt icin true) |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_units`
**PK**: `Id`
**Unique**: `Name`

---

### 2.4 ProductTaxProfile

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(100) | Hayir | - | Vergi profili adi |
| TaxRate | decimal(5,2) | Hayir | - | Vergi orani (%) |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_tax_profiles`
**PK**: `Id`
**Unique**: `Name`

---

### 2.5 Product

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(20) | Hayir | - | Otomatik (PRD-000001) |
| Name | varchar(300) | Hayir | - | Urun adi |
| Description | text | Evet | - | Aciklama |
| CategoryId | Guid | Hayir | - | FK -> categories.Id |
| BrandId | Guid | Evet | - | FK -> brands.Id |
| PrimaryUnitId | Guid | Hayir | - | FK -> product_units.Id |
| TaxProfileId | Guid | Hayir | - | FK -> product_tax_profiles.Id |
| ProductType | smallint | Hayir | - | Enum: 0=Standard, 1=Weighted, 2=Variant, 3=Bundle |
| IsActive | bool | Hayir | true | Aktiflik |
| ImageUrl | varchar(500) | Evet | - | Ana gorsel |
| SortOrder | int | Hayir | 0 | Siralama |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `products`
**PK**: `Id`
**Unique**: `Code` (where IsDeleted = false)
**FK**: `CategoryId` -> `categories.Id`, `BrandId` -> `brands.Id`, `PrimaryUnitId` -> `product_units.Id`, `TaxProfileId` -> `product_tax_profiles.Id`
**Indeksler**: `IX_products_Code`, `IX_products_CategoryId`, `IX_products_BrandId`, `IX_products_ProductType`, `IX_products_Name`
**Iliski**: Product (1) -> (1) ProductStockPolicy, Product (1) -> (N) ProductBarcode, Product (1) -> (N) ProductVariant, Product (1) -> (N) ProductSupplier, Product (1) -> (N) ProductImage, Product (1) -> (N) ProductTagMapping

---

### 2.6 ProductStockPolicy

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id (1:1) |
| CostingMethod | smallint | Hayir | 0 | Enum: 0=WeightedAverage, 1=FIFO, 2=LastCost |
| LotTrackingRequired | bool | Hayir | false | Lot takibi zorunlu mu |
| ExpiryTrackingRequired | bool | Hayir | false | SKT takibi zorunlu mu |
| NegativeStockAllowed | bool | Hayir | false | Negatif stok izni |
| MinStockLevel | decimal(18,4) | Evet | - | Minimum stok seviyesi |
| MaxStockLevel | decimal(18,4) | Evet | - | Maksimum stok seviyesi |
| ReorderPoint | decimal(18,4) | Evet | - | Yeniden siparis noktasi |
| ReorderQuantity | decimal(18,4) | Evet | - | Onerilen siparis miktari |
| ShelfLifeDays | int | Evet | - | Raf omru (gun) |
| ShelfLifeWarningDays | int | Evet | - | Uyari esigi (gun) |
| ExpiryAction | smallint | Evet | - | Enum: 0=Block, 1=Warn, 2=AutoDiscount, 3=AutoWaste |
| LeadTimeDays | int | Evet | - | Ortalama tedarik suresi |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_stock_policies`
**PK**: `Id`
**Unique**: `ProductId`
**FK**: `ProductId` -> `products.Id`
**Iliski**: Product (1) <-> (1) ProductStockPolicy

---

### 2.7 ProductBarcode

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| Barcode | varchar(50) | Hayir | - | Barkod degeri |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| BarcodeType | smallint | Hayir | - | Enum: 0=EAN13, 1=EAN8, 2=UPC, 3=Internal, 4=WeightedPrefix |
| IsDefault | bool | Hayir | false | Varsayilan barkod |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_barcodes`
**PK**: `Id`
**Unique**: `Barcode`
**FK**: `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`
**Indeksler**: `IX_product_barcodes_Barcode`, `IX_product_barcodes_ProductId`

---

### 2.8 ProductUnitConversion

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| FromUnitId | Guid | Hayir | - | FK -> product_units.Id |
| ToUnitId | Guid | Hayir | - | FK -> product_units.Id |
| ConversionFactor | decimal(18,6) | Hayir | - | Donusum katsayisi (1 koli = 12 adet -> 12) |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_unit_conversions`
**PK**: `Id`
**Unique**: Composite (ProductId, FromUnitId, ToUnitId)
**FK**: `ProductId` -> `products.Id`, `FromUnitId` -> `product_units.Id`, `ToUnitId` -> `product_units.Id`

---

### 2.9 ProductSupplier

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| SupplierProductCode | varchar(50) | Evet | - | Tedarikcinin urun kodu |
| LeadTimeDays | int | Evet | - | Teslim suresi |
| MinOrderQuantity | decimal(18,4) | Evet | - | Minimum siparis miktari |
| LastPurchasePrice | decimal(18,4) | Evet | - | Son alis fiyati |
| IsPreferred | bool | Hayir | false | Tercih edilen tedarikci |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_suppliers`
**PK**: `Id`
**Unique**: Composite (ProductId, SupplierId)
**FK**: `ProductId` -> `products.Id`, `SupplierId` -> `suppliers.Id`
**Iliski**: Product (1) -> (N) ProductSupplier (N) <- (1) Supplier (N-N)

---

### 2.10 ProductVariantAttribute

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(100) | Hayir | - | Nitelik adi (renk, beden, gramaj) |
| SortOrder | int | Hayir | 0 | Siralama |
| IsActive | bool | Hayir | true | Aktiflik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_variant_attributes`
**PK**: `Id`
**Unique**: `Name`

---

### 2.11 ProductVariantAttributeValue

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| AttributeId | Guid | Hayir | - | FK -> product_variant_attributes.Id |
| Value | varchar(100) | Hayir | - | Deger (kirmizi, mavi, S, M, L) |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_variant_attribute_values`
**PK**: `Id`
**FK**: `AttributeId` -> `product_variant_attributes.Id`
**Unique**: Composite (AttributeId, Value)

---

### 2.12 ProductVariant

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ParentProductId | Guid | Hayir | - | FK -> products.Id |
| SKU | varchar(50) | Hayir | - | Stok kodu (benzersiz) |
| Name | varchar(300) | Hayir | - | Otomatik: "Urun Adi - Kirmizi - L" |
| IsActive | bool | Hayir | true | Aktiflik |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_variants`
**PK**: `Id`
**Unique**: `SKU` (where IsDeleted = false)
**FK**: `ParentProductId` -> `products.Id`
**Indeksler**: `IX_product_variants_ParentProductId`, `IX_product_variants_SKU`
**Iliski**: Product (1) -> (N) ProductVariant

---

### 2.13 ProductVariantValue

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| ProductVariantId | Guid | Hayir | - | FK -> product_variants.Id |
| AttributeId | Guid | Hayir | - | FK -> product_variant_attributes.Id |
| AttributeValueId | Guid | Hayir | - | FK -> product_variant_attribute_values.Id |

**Tablo adi**: `product_variant_values`
**PK**: Composite (ProductVariantId, AttributeId)
**FK**: `ProductVariantId` -> `product_variants.Id`, `AttributeId` -> `product_variant_attributes.Id`, `AttributeValueId` -> `product_variant_attribute_values.Id`

---

### 2.14 ProductVariantBarcode

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductVariantId | Guid | Hayir | - | FK -> product_variants.Id |
| Barcode | varchar(50) | Hayir | - | Barkod degeri (benzersiz) |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| IsDefault | bool | Hayir | false | Varsayilan |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_variant_barcodes`
**PK**: `Id`
**Unique**: `Barcode`
**FK**: `ProductVariantId` -> `product_variants.Id`, `UnitId` -> `product_units.Id`
**Indeksler**: `IX_product_variant_barcodes_Barcode`, `IX_product_variant_barcodes_ProductVariantId`

---

### 2.15 ProductBundle

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| BundleProductId | Guid | Hayir | - | FK -> products.Id (ProductType=Bundle) |
| IsActive | bool | Hayir | true | Aktiflik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_bundles`
**PK**: `Id`
**Unique**: `BundleProductId`
**FK**: `BundleProductId` -> `products.Id`

---

### 2.16 ProductBundleLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductBundleId | Guid | Hayir | - | FK -> product_bundles.Id |
| ComponentProductId | Guid | Hayir | - | FK -> products.Id |
| ComponentVariantId | Guid | Evet | - | FK -> product_variants.Id |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| Quantity | decimal(18,4) | Hayir | - | Bilesen miktari |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_bundle_lines`
**PK**: `Id`
**FK**: `ProductBundleId` -> `product_bundles.Id`, `ComponentProductId` -> `products.Id`, `ComponentVariantId` -> `product_variants.Id`, `UnitId` -> `product_units.Id`

---

### 2.17 ProductStorageRule

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| StorageType | smallint | Hayir | - | Enum: 0=Normal, 1=Cold, 2=Frozen |
| MinTemp | decimal(5,2) | Evet | - | Min sicaklik |
| MaxTemp | decimal(5,2) | Evet | - | Max sicaklik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_storage_rules`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`

---

### 2.18 ProductTag

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(50) | Hayir | - | Etiket adi |
| Color | varchar(7) | Evet | - | Hex renk (#FF5733) |
| IsActive | bool | Hayir | true | Aktiflik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_tags`
**PK**: `Id`
**Unique**: `Name`

---

### 2.19 ProductTagMapping

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| ProductId | Guid | Hayir | - | FK -> products.Id |
| TagId | Guid | Hayir | - | FK -> product_tags.Id |

**Tablo adi**: `product_tag_mappings`
**PK**: Composite (ProductId, TagId)
**FK**: `ProductId` -> `products.Id`, `TagId` -> `product_tags.Id`
**Iliski**: Product (1) -> (N) ProductTagMapping (N) <- (1) ProductTag (N-N)

---

### 2.20 ProductImage

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| ImageUrl | varchar(500) | Hayir | - | Gorsel URL |
| ThumbnailUrl | varchar(500) | Evet | - | Kucuk gorsel URL |
| SortOrder | int | Hayir | 0 | Siralama |
| IsDefault | bool | Hayir | false | Varsayilan |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `product_images`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`, `ProductVariantId` -> `product_variants.Id`
**Indeksler**: `IX_product_images_ProductId`

---

## 3. Customer Modulu

### 3.1 Customer

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(20) | Hayir | - | Otomatik (CUS-000001) |
| FullName | varchar(200) | Hayir | - | Ad soyad / Firma adi |
| Phone | varchar(20) | Hayir | - | Telefon (benzersiz) |
| Email | varchar(256) | Evet | - | E-posta |
| TaxNumber | varchar(20) | Evet | - | Vergi numarasi |
| Type | smallint | Hayir | 0 | Enum: 0=Individual, 1=Corporate |
| IsActive | bool | Hayir | true | Aktiflik |
| LoyaltyPoints | decimal(18,4) | Hayir | 0 | Sadakat puani |
| TotalPurchaseAmount | decimal(18,4) | Hayir | 0 | Toplam alisveris tutari |
| Notes | text | Evet | - | Notlar |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `customers`
**PK**: `Id`
**Unique**: `Code` (where IsDeleted = false), `Phone` (where IsDeleted = false)
**Indeksler**: `IX_customers_Code`, `IX_customers_Phone`, `IX_customers_FullName`

---

### 3.2 CustomerAddress

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| CustomerId | Guid | Hayir | - | FK -> customers.Id |
| Title | varchar(100) | Hayir | - | Adres basligi |
| AddressLine | varchar(500) | Hayir | - | Adres |
| City | varchar(50) | Hayir | - | Il |
| District | varchar(50) | Hayir | - | Ilce |
| PostalCode | varchar(10) | Evet | - | Posta kodu |
| IsDefault | bool | Hayir | false | Varsayilan |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `customer_addresses`
**PK**: `Id`
**FK**: `CustomerId` -> `customers.Id`
**Iliski**: Customer (1) -> (N) CustomerAddress

---

### 3.3 CardCategory

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(100) | Hayir | - | Kategori adi |
| Description | varchar(500) | Evet | - | Aciklama |
| DiscountRate | decimal(5,2) | Evet | - | Otomatik indirim % |
| Color | varchar(7) | Evet | - | Hex renk |
| IsReloadable | bool | Hayir | true | Yuklenebilir mi |
| DefaultExpiryMonths | int | Evet | - | Varsayilan sure (ay, null=suresiz) |
| MinLoadAmount | decimal(18,4) | Evet | - | Min yukleme tutari |
| MaxLoadAmount | decimal(18,4) | Evet | - | Max yukleme tutari |
| MaxBalance | decimal(18,4) | Evet | - | Max bakiye |
| IsActive | bool | Hayir | true | Aktiflik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `card_categories`
**PK**: `Id`
**Unique**: `Name`

---

### 3.4 Card

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| CardNumber | varchar(50) | Hayir | - | Kart numarasi (benzersiz) |
| CardCategoryId | Guid | Hayir | - | FK -> card_categories.Id |
| CustomerId | Guid | Evet | - | FK -> customers.Id (anonim olabilir) |
| Status | smallint | Hayir | 0 | Enum: 0=Active, 1=Suspended, 2=Expired, 3=Cancelled |
| Balance | decimal(18,4) | Hayir | 0 | Guncel bakiye |
| TotalLoaded | decimal(18,4) | Hayir | 0 | Toplam yuklenen |
| TotalSpent | decimal(18,4) | Hayir | 0 | Toplam harcanan |
| ActivatedAt | timestamptz | Evet | - | Aktivasyon zamani |
| ExpiresAt | timestamptz | Evet | - | Gecerlilik bitis (null=suresiz) |
| Pin | varchar(256) | Evet | - | Hash'li PIN |
| IssuedBy | Guid | Hayir | - | Duzenleyen kullanici |
| IssuedAt | timestamptz | Hayir | - | Duzenleme zamani |
| Notes | text | Evet | - | Notlar |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `cards`
**PK**: `Id`
**Unique**: `CardNumber`
**FK**: `CardCategoryId` -> `card_categories.Id`, `CustomerId` -> `customers.Id`
**Indeksler**: `IX_cards_CardNumber`, `IX_cards_CustomerId`, `IX_cards_CardCategoryId`, `IX_cards_Status`
**Iliski**: Customer (1) -> (N) Card, CardCategory (1) -> (N) Card

---

### 3.5 CardTransaction

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| CardId | Guid | Hayir | - | FK -> cards.Id |
| TransactionType | smallint | Hayir | - | Enum: 0=Load, 1=Purchase, 2=Refund, 3=Adjustment, 4=Transfer, 5=Expiry |
| Amount | decimal(18,4) | Hayir | - | Islem tutari |
| BalanceBefore | decimal(18,4) | Hayir | - | Onceki bakiye |
| BalanceAfter | decimal(18,4) | Hayir | - | Sonraki bakiye |
| ReferenceDocumentType | varchar(50) | Evet | - | Referans belge tipi |
| ReferenceDocumentId | Guid | Evet | - | Referans belge Id |
| StoreId | Guid | Evet | - | FK -> stores.Id |
| CashSessionId | Guid | Evet | - | FK -> cash_sessions.Id |
| TransactionDate | timestamptz | Hayir | - | Islem zamani |
| ProcessedBy | Guid | Hayir | - | Islemi yapan |
| Notes | text | Evet | - | Notlar |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `card_transactions`
**PK**: `Id`
**FK**: `CardId` -> `cards.Id`, `StoreId` -> `stores.Id`
**Indeksler**: `IX_card_transactions_CardId`, `IX_card_transactions_TransactionDate`, `IX_card_transactions_TransactionType`

---

### 3.6 CardLoadRequest

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| CardId | Guid | Hayir | - | FK -> cards.Id |
| Amount | decimal(18,4) | Hayir | - | Yukleme tutari |
| PaymentMethod | smallint | Hayir | - | Enum: 0=Cash, 1=CreditCard, 2=DebitCard, 3=BankTransfer |
| Status | smallint | Hayir | 0 | Enum: 0=Pending, 1=Completed, 2=Cancelled, 3=Failed |
| RequestedBy | Guid | Hayir | - | Talep eden |
| ProcessedBy | Guid | Evet | - | Isleyen |
| ProcessedAt | timestamptz | Evet | - | Islem zamani |
| Reference | varchar(100) | Evet | - | Makbuz/slip no |
| Notes | text | Evet | - | Notlar |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `card_load_requests`
**PK**: `Id`
**FK**: `CardId` -> `cards.Id`

---

## 4. Supplier Modulu

### 4.1 Supplier

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(20) | Hayir | - | Otomatik (SUP-000001) |
| Name | varchar(300) | Hayir | - | Tedarikci adi |
| TaxNumber | varchar(20) | Hayir | - | Vergi numarasi (benzersiz) |
| TaxOffice | varchar(100) | Evet | - | Vergi dairesi |
| IsActive | bool | Hayir | true | Aktiflik |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `suppliers`
**PK**: `Id`
**Unique**: `Code` (where IsDeleted = false), `TaxNumber` (where IsDeleted = false)
**Indeksler**: `IX_suppliers_Code`, `IX_suppliers_TaxNumber`, `IX_suppliers_Name`

---

### 4.2 SupplierContact

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| FullName | varchar(200) | Hayir | - | Iletisim adi |
| Phone | varchar(20) | Hayir | - | Telefon |
| Email | varchar(256) | Evet | - | E-posta |
| IsPrimary | bool | Hayir | false | Birincil iletisim |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `supplier_contacts`
**PK**: `Id`
**FK**: `SupplierId` -> `suppliers.Id`

---

### 4.3 SupplierAddress

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| Title | varchar(100) | Hayir | - | Adres basligi |
| AddressLine | varchar(500) | Hayir | - | Adres |
| City | varchar(50) | Hayir | - | Il |
| District | varchar(50) | Hayir | - | Ilce |
| PostalCode | varchar(10) | Evet | - | Posta kodu |
| IsPrimary | bool | Hayir | false | Birincil adres |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `supplier_addresses`
**PK**: `Id`
**FK**: `SupplierId` -> `suppliers.Id`

---

### 4.4 SupplierPaymentTerm

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| DayCount | int | Hayir | - | Vade gun sayisi |
| Description | varchar(200) | Evet | - | Aciklama (30 gun vadeli) |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `supplier_payment_terms`
**PK**: `Id`
**FK**: `SupplierId` -> `suppliers.Id`

### 4.5 SupplierPerformanceScore

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| Period | varchar(7) | Hayir | - | Donem (YYYY-MM) |
| DeliveryOnTimeRate | decimal(5,2) | Hayir | 0 | Zamaninda teslimat orani (%) |
| QuantityAccuracyRate | decimal(5,2) | Hayir | 0 | Miktar dogruluk orani (%) |
| QualityScore | decimal(3,1) | Hayir | 0 | Kalite puani (1-5) |
| PriceCompetitivenessScore | decimal(3,1) | Hayir | 0 | Fiyat rekabetcilik puani (1-5) |
| OverallScore | decimal(5,2) | Hayir | 0 | Genel skor (0-100) |
| EvaluatedAt | timestamptz | Hayir | now() | |
| EvaluatedBy | Guid | Evet | - | Null ise otomatik |

**Tablo adi**: `supplier_performance_scores`
**PK**: `Id`
**FK**: `SupplierId` -> `suppliers.Id`
**Unique**: (`SupplierId`, `Period`) — donem basina tek kayit
**Indeksler**: `IX_supplier_performance_scores_OverallScore`

### 4.6 SupplierPerformanceLog

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| EventType | smallint | Hayir | - | Enum: 0=LateDelivery, 1=EarlyDelivery, 2=OnTimeDelivery, 3=ShortDelivery, 4=OverDelivery, 5=QualityIssue, 6=PriceIncrease, 7=PriceDecrease, 8=ReturnProcessed |
| ReferenceDocumentType | varchar(50) | Evet | - | Belge tipi |
| ReferenceDocumentId | Guid | Evet | - | Belge ID |
| Notes | varchar(500) | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `supplier_performance_logs`
**PK**: `Id`
**FK**: `SupplierId` -> `suppliers.Id`
**Indeksler**: `IX_supplier_performance_logs_SupplierId_CreatedAt`

---

## 5. Warehouse Modulu

### 5.1 Warehouse

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(20) | Hayir | - | Otomatik (WH-001) |
| Name | varchar(200) | Hayir | - | Depo adi |
| Address | varchar(500) | Evet | - | Adres |
| City | varchar(50) | Evet | - | Il |
| IsActive | bool | Hayir | true | Aktiflik |
| IsDefault | bool | Hayir | false | Varsayilan depo (tek) |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `warehouses`
**PK**: `Id`
**Unique**: `Code` (where IsDeleted = false)
**Indeksler**: `IX_warehouses_Code`

---

### 5.2 WarehouseZone

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| WarehouseId | Guid | Hayir | - | FK -> warehouses.Id |
| Code | varchar(20) | Hayir | - | Bolge kodu |
| Name | varchar(100) | Hayir | - | Bolge adi |
| ZoneType | smallint | Hayir | - | Enum: 0=Receiving, 1=Storage, 2=Shipping, 3=Cold, 4=Frozen |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `warehouse_zones`
**PK**: `Id`
**Unique**: Composite (WarehouseId, Code)
**FK**: `WarehouseId` -> `warehouses.Id`
**Iliski**: Warehouse (1) -> (N) WarehouseZone

---

### 5.3 WarehouseLocation

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| WarehouseZoneId | Guid | Hayir | - | FK -> warehouse_zones.Id |
| Code | varchar(20) | Hayir | - | Lokasyon kodu (A-01-03) |
| Name | varchar(100) | Evet | - | Lokasyon adi |
| Aisle | varchar(10) | Evet | - | Koridor |
| Rack | varchar(10) | Evet | - | Raf |
| Shelf | varchar(10) | Evet | - | Raf bolumleri |
| IsActive | bool | Hayir | true | Aktiflik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `warehouse_locations`
**PK**: `Id`
**Unique**: Composite (WarehouseZoneId, Code) -- depo icinde benzersiz
**FK**: `WarehouseZoneId` -> `warehouse_zones.Id`
**Iliski**: WarehouseZone (1) -> (N) WarehouseLocation

---

## 6. Store Modulu

### 6.1 Store

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(20) | Hayir | - | Otomatik (STR-001) |
| Name | varchar(200) | Hayir | - | Magaza adi |
| Address | varchar(500) | Evet | - | Adres |
| City | varchar(50) | Evet | - | Il |
| District | varchar(50) | Evet | - | Ilce |
| Phone | varchar(20) | Evet | - | Telefon |
| TaxOffice | varchar(100) | Evet | - | Vergi dairesi |
| TaxNumber | varchar(20) | Evet | - | Vergi no |
| MersisNo | varchar(20) | Evet | - | MERSIS no |
| IsActive | bool | Hayir | true | Aktiflik |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `stores`
**PK**: `Id`
**Unique**: `Code` (where IsDeleted = false)
**Indeksler**: `IX_stores_Code`

---

### 6.2 StoreRegister

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| Code | varchar(20) | Hayir | - | Kasa kodu (KASA-01) |
| Name | varchar(100) | Hayir | - | Kasa adi |
| IsActive | bool | Hayir | true | Aktiflik |
| FiscalDeviceId | Guid | Evet | - | FK -> fiscal_devices.Id |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `store_registers`
**PK**: `Id`
**Unique**: Composite (StoreId, Code)
**FK**: `StoreId` -> `stores.Id`, `FiscalDeviceId` -> `fiscal_devices.Id`
**Iliski**: Store (1) -> (N) StoreRegister

---

### 6.3 StoreSection

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| Name | varchar(100) | Hayir | - | Bolum adi (manav, kasap, market) |
| SortOrder | int | Hayir | 0 | Siralama |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `store_sections`
**PK**: `Id`
**FK**: `StoreId` -> `stores.Id`

---

### 6.4 FiscalDevice

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| RegisterId | Guid | Evet | - | FK -> store_registers.Id |
| Brand | smallint | Hayir | - | Enum: 0=Toshiba |
| Model | varchar(100) | Hayir | - | Model adi |
| SerialNumber | varchar(50) | Hayir | - | Seri numarasi (benzersiz) |
| FiscalMemoryNumber | varchar(50) | Hayir | - | Mali bellek no (benzersiz) |
| IPAddress | varchar(50) | Evet | - | IP adresi |
| Port | int | Evet | - | Port |
| ConnectionType | smallint | Hayir | - | Enum: 0=TCPIP, 1=USB, 2=SerialPort |
| ComPort | varchar(10) | Evet | - | Seri port (COM3) |
| Status | smallint | Hayir | 0 | Enum: 0=Active, 1=Maintenance, 2=OutOfService, 3=Decommissioned |
| FirmwareVersion | varchar(50) | Evet | - | Firmware versiyon |
| LastZReportNumber | int | Evet | - | Son Z-rapor no |
| LastZReportDate | timestamptz | Evet | - | Son Z-rapor tarihi |
| ActivationDate | timestamptz | Evet | - | Aktivasyon tarihi |
| WarrantyExpiryDate | timestamptz | Evet | - | Garanti bitis |
| GIBRegistrationNumber | varchar(50) | Evet | - | GIB sicil no |
| Notes | text | Evet | - | Notlar |
| IsActive | bool | Hayir | true | Aktiflik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `fiscal_devices`
**PK**: `Id`
**Unique**: `SerialNumber`, `FiscalMemoryNumber`
**FK**: `StoreId` -> `stores.Id`, `RegisterId` -> `store_registers.Id`
**Indeksler**: `IX_fiscal_devices_StoreId`, `IX_fiscal_devices_SerialNumber`

---

## 7. Inventory Modulu

### 7.1 InventoryMovement

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| DocumentType | smallint | Hayir | - | Enum: GoodsReceipt, TransferShipment, TransferReceipt, InternalTransfer, SaleComplete, SaleReturn, CountAdjustmentPlus, CountAdjustmentMinus, WastePosting, ManualAdjustment, OpeningStock, ConsignmentReceive, ConsignmentReturn, ConsignmentSale, ExpiryWriteOff, DiscrepancyAdjustment |
| DocumentId | Guid | Hayir | - | Kaynak belge Id |
| DocumentNumber | varchar(50) | Hayir | - | Kaynak belge numarasi |
| MovementDate | timestamptz | Hayir | - | Hareket tarihi |
| LocationType | smallint | Hayir | - | Enum: 0=Warehouse, 1=Store |
| LocationId | Guid | Hayir | - | Depo veya magaza Id |
| Notes | text | Evet | - | Notlar |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `inventory_movements`
**PK**: `Id`
**Indeksler**: `IX_inventory_movements_DocumentType_DocumentId`, `IX_inventory_movements_LocationType_LocationId`, `IX_inventory_movements_MovementDate`

---

### 7.2 InventoryMovementLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| MovementId | Guid | Hayir | - | FK -> inventory_movements.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| Quantity | decimal(18,4) | Hayir | - | Miktar (+giris, -cikis) |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| UnitCost | decimal(18,4) | Hayir | - | Birim maliyet |
| TotalCost | decimal(18,4) | Hayir | - | Toplam maliyet |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `inventory_movement_lines`
**PK**: `Id`
**FK**: `MovementId` -> `inventory_movements.Id`, `ProductId` -> `products.Id`, `ProductVariantId` -> `product_variants.Id`, `LotId` -> `inventory_lots.Id`, `UnitId` -> `product_units.Id`
**Indeksler**: `IX_inventory_movement_lines_MovementId`, `IX_inventory_movement_lines_ProductId`

---

### 7.3 InventoryBalance

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| LocationType | smallint | Hayir | - | Enum: 0=Warehouse, 1=Store |
| LocationId | Guid | Hayir | - | Depo veya magaza Id |
| WarehouseLocationId | Guid | Evet | - | FK -> warehouse_locations.Id |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| Quantity | decimal(18,4) | Hayir | 0 | Toplam miktar |
| ReservedQuantity | decimal(18,4) | Hayir | 0 | Rezerve miktar |
| AvailableQuantity | decimal(18,4) | Hayir | 0 | Kullanilabilir (computed: Quantity - ReservedQuantity) |
| AverageCost | decimal(18,4) | Hayir | 0 | Ortalama birim maliyet |
| LastCost | decimal(18,4) | Hayir | 0 | Son alis maliyeti |
| TotalValue | decimal(18,4) | Hayir | 0 | Toplam deger (computed: Quantity x AverageCost) |
| CreatedAt | timestamptz | Hayir | now() | |
| UpdatedAt | timestamptz | Evet | - | |

**Tablo adi**: `inventory_balances`
**PK**: `Id`
**Unique**: Composite (ProductId, ProductVariantId, LocationType, LocationId, WarehouseLocationId, LotId)
**FK**: `ProductId` -> `products.Id`, `ProductVariantId` -> `product_variants.Id`, `WarehouseLocationId` -> `warehouse_locations.Id`, `LotId` -> `inventory_lots.Id`
**Indeksler**: `IX_inventory_balances_ProductId_LocationType_LocationId`, `IX_inventory_balances_LocationType_LocationId`
**Concurrency**: xmin

---

### 7.4 InventoryCostHistory

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| TransactionDate | timestamptz | Hayir | - | Islem tarihi |
| MovementLineId | Guid | Hayir | - | FK -> inventory_movement_lines.Id |
| CostingMethod | smallint | Hayir | - | Enum: 0=WeightedAverage, 1=FIFO, 2=LastCost |
| QuantityBefore | decimal(18,4) | Hayir | - | Onceki miktar |
| QuantityAfter | decimal(18,4) | Hayir | - | Sonraki miktar |
| CostBefore | decimal(18,4) | Hayir | - | Onceki birim maliyet |
| CostAfter | decimal(18,4) | Hayir | - | Sonraki birim maliyet |
| UnitCost | decimal(18,4) | Hayir | - | Hareketteki birim maliyet |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `inventory_cost_histories`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`, `MovementLineId` -> `inventory_movement_lines.Id`
**Indeksler**: `IX_inventory_cost_histories_ProductId`, `IX_inventory_cost_histories_TransactionDate`

---

### 7.5 InventoryFIFOLayer

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| LotId | Guid | Evet | - | |
| ReceivedDate | timestamptz | Hayir | - | Giris tarihi |
| MovementLineId | Guid | Hayir | - | FK -> inventory_movement_lines.Id |
| OriginalQuantity | decimal(18,4) | Hayir | - | Ilk miktar |
| RemainingQuantity | decimal(18,4) | Hayir | - | Kalan miktar |
| UnitCost | decimal(18,4) | Hayir | - | Birim maliyet |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `inventory_fifo_layers`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`, `MovementLineId` -> `inventory_movement_lines.Id`
**Indeksler**: `IX_inventory_fifo_layers_ProductId_LocationId_ReceivedDate`

---

### 7.6 InventoryLot

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| LotNumber | varchar(50) | Hayir | - | Lot numarasi |
| ExpiryDate | timestamptz | Evet | - | Son kullanma tarihi |
| ManufactureDate | timestamptz | Evet | - | Uretim tarihi |
| SupplierId | Guid | Evet | - | FK -> suppliers.Id |
| Status | smallint | Hayir | 0 | Enum: 0=Active, 1=Quarantine, 2=Expired, 3=Blocked |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `inventory_lots`
**PK**: `Id`
**Unique**: Composite (ProductId, LotNumber)
**FK**: `ProductId` -> `products.Id`, `SupplierId` -> `suppliers.Id`
**Indeksler**: `IX_inventory_lots_ProductId`, `IX_inventory_lots_ExpiryDate`, `IX_inventory_lots_Status`

---

### 7.7 InventoryReservation

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| LotId | Guid | Evet | - | |
| Quantity | decimal(18,4) | Hayir | - | Rezerve miktar |
| ReservationType | smallint | Hayir | - | Enum: 0=SaleOrder, 1=TransferOrder, 2=CustomerOrder |
| ReferenceDocumentId | Guid | Hayir | - | Kaynak belge |
| ExpiresAt | timestamptz | Evet | - | Rezervasyon bitis |
| Status | smallint | Hayir | 0 | Enum: 0=Active, 1=Released, 2=Expired |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `inventory_reservations`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`
**Indeksler**: `IX_inventory_reservations_ProductId_LocationId`, `IX_inventory_reservations_Status`

---

### 7.8 InventorySnapshot

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| SnapshotDate | date | Hayir | - | Snapshot tarihi |
| Quantity | decimal(18,4) | Hayir | - | Miktar |
| AverageCost | decimal(18,4) | Hayir | - | Ortalama maliyet |
| TotalValue | decimal(18,4) | Hayir | - | Toplam deger |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `inventory_snapshots`
**PK**: `Id`
**Indeksler**: `IX_inventory_snapshots_SnapshotDate`, `IX_inventory_snapshots_ProductId_LocationId_SnapshotDate`

---

### 7.9 InventoryTransit

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LotId | Guid | Evet | - | |
| Quantity | decimal(18,4) | Hayir | - | Transit miktar |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| SourceLocationType | smallint | Hayir | - | |
| SourceLocationId | Guid | Hayir | - | |
| DestLocationType | smallint | Hayir | - | |
| DestLocationId | Guid | Hayir | - | |
| ShipmentDocumentId | Guid | Hayir | - | Sevkiyat belge Id |
| ShipmentDate | timestamptz | Hayir | - | Sevk tarihi |
| ExpectedArrivalDate | timestamptz | Evet | - | Beklenen varis |
| Status | smallint | Hayir | 0 | Enum: 0=InTransit, 1=Received, 2=Lost |
| CreatedAt | timestamptz | Hayir | now() | |
| UpdatedAt | timestamptz | Evet | - | |

**Tablo adi**: `inventory_transits`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`
**Indeksler**: `IX_inventory_transits_DestLocationId_Status`, `IX_inventory_transits_Status`

---

### 7.10 InternalTransfer

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| TransferNumber | varchar(20) | Hayir | - | Otomatik (IT-20260001) |
| WarehouseId | Guid | Hayir | - | FK -> warehouses.Id |
| FromLocationId | Guid | Hayir | - | FK -> warehouse_locations.Id |
| ToLocationId | Guid | Hayir | - | FK -> warehouse_locations.Id |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Completed, 2=Cancelled |
| TransferDate | timestamptz | Evet | - | Transfer tarihi |
| TransferredBy | Guid | Evet | - | Transfer eden |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `internal_transfers`
**PK**: `Id`
**Unique**: `TransferNumber`
**FK**: `WarehouseId` -> `warehouses.Id`, `FromLocationId` -> `warehouse_locations.Id`, `ToLocationId` -> `warehouse_locations.Id`

---

### 7.11 InternalTransferLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| InternalTransferId | Guid | Hayir | - | FK -> internal_transfers.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LotId | Guid | Evet | - | |
| Quantity | decimal(18,4) | Hayir | - | Miktar |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `internal_transfer_lines`
**PK**: `Id`
**FK**: `InternalTransferId` -> `internal_transfers.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`

---

### 7.12 StockAlert

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| AlertType | smallint | Hayir | - | Enum: 0=BelowMinStock, 1=BelowReorderPoint, 2=ExpiringLot, 3=ExpiredLot, 4=SlowMoving, 5=Overstock, 6=NegativeStock |
| Severity | smallint | Hayir | - | Enum: 0=Info, 1=Warning, 2=Critical |
| Message | varchar(500) | Hayir | - | Alarm mesaji |
| IsRead | bool | Hayir | false | Okundu mu |
| IsResolved | bool | Hayir | false | Cozuldu mu |
| ResolvedAt | timestamptz | Evet | - | Cozum zamani |
| ResolvedBy | Guid | Evet | - | Cozen |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `stock_alerts`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`
**Indeksler**: `IX_stock_alerts_AlertType_IsResolved`, `IX_stock_alerts_ProductId`, `IX_stock_alerts_CreatedAt`

---

### 7.13 ReorderSuggestion

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| CurrentQuantity | decimal(18,4) | Hayir | - | Mevcut miktar |
| ReorderPoint | decimal(18,4) | Hayir | - | Yeniden siparis noktasi |
| SuggestedQuantity | decimal(18,4) | Hayir | - | Onerilen miktar |
| PreferredSupplierId | Guid | Evet | - | FK -> suppliers.Id |
| EstimatedLeadTimeDays | int | Evet | - | Tahmini tedarik suresi |
| Status | smallint | Hayir | 0 | Enum: 0=Pending, 1=Converted, 2=Dismissed |
| ConvertedToDocumentType | varchar(50) | Evet | - | PurchaseRequest / StoreRequisition |
| ConvertedToDocumentId | Guid | Evet | - | Donusturulen belge Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `reorder_suggestions`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`, `PreferredSupplierId` -> `suppliers.Id`
**Indeksler**: `IX_reorder_suggestions_Status`, `IX_reorder_suggestions_ProductId`

---

### 7.14 ConsignmentStock

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| Quantity | decimal(18,4) | Hayir | - | Miktar |
| AgreedPrice | decimal(18,4) | Hayir | - | Anlasmali fiyat |
| ReceivedDate | timestamptz | Hayir | - | Kabul tarihi |
| ExpiryDate | timestamptz | Evet | - | Bitis tarihi |
| Status | smallint | Hayir | 0 | Enum: 0=InStock, 1=PartiallySold, 2=FullySold, 3=Returned |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `consignment_stocks`
**PK**: `Id`
**FK**: `SupplierId` -> `suppliers.Id`, `ProductId` -> `products.Id`
**Indeksler**: `IX_consignment_stocks_SupplierId`, `IX_consignment_stocks_Status`

---

### 7.15 ConsignmentStockMovement

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ConsignmentStockId | Guid | Hayir | - | FK -> consignment_stocks.Id |
| MovementType | smallint | Hayir | - | Enum: 0=Received, 1=Sold, 2=Returned, 3=Adjusted |
| Quantity | decimal(18,4) | Hayir | - | Miktar |
| MovementDate | timestamptz | Hayir | - | Hareket tarihi |
| ReferenceDocumentId | Guid | Evet | - | Referans belge |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `consignment_stock_movements`
**PK**: `Id`
**FK**: `ConsignmentStockId` -> `consignment_stocks.Id`

---

## 8. Procurement Modulu

### 8.1 PurchaseRequest

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RequestNumber | varchar(20) | Hayir | - | Otomatik (PR-20260001) |
| RequestedBy | Guid | Hayir | - | Talep eden |
| DepartmentOrStore | varchar(100) | Evet | - | Departman/magaza |
| RequestDate | timestamptz | Hayir | - | Talep tarihi |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Submitted, 2=Approved, 3=Rejected, 4=Converted |
| Priority | smallint | Hayir | 1 | Enum: 0=Low, 1=Normal, 2=High, 3=Urgent |
| Notes | text | Evet | - | |
| ApprovedBy | Guid | Evet | - | Onaylayan |
| ApprovedAt | timestamptz | Evet | - | Onay zamani |
| RejectionReason | text | Evet | - | Red sebebi |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `purchase_requests`
**PK**: `Id`
**Unique**: `RequestNumber`
**Indeksler**: `IX_purchase_requests_Status`, `IX_purchase_requests_RequestDate`

---

### 8.2 PurchaseRequestLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PurchaseRequestId | Guid | Hayir | - | FK -> purchase_requests.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| RequestedQuantity | decimal(18,4) | Hayir | - | Talep miktari |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `purchase_request_lines`
**PK**: `Id`
**FK**: `PurchaseRequestId` -> `purchase_requests.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`

---

### 8.3 RequestForQuotation

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RFQNumber | varchar(20) | Hayir | - | Otomatik (RFQ-20260001) |
| PurchaseRequestId | Guid | Evet | - | FK -> purchase_requests.Id |
| Title | varchar(300) | Hayir | - | Baslik |
| Description | text | Evet | - | Aciklama |
| SubmissionDeadline | timestamptz | Hayir | - | Teklif son tarihi |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Sent, 2=Closed, 3=Evaluated, 4=Cancelled |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `request_for_quotations`
**PK**: `Id`
**Unique**: `RFQNumber`
**FK**: `PurchaseRequestId` -> `purchase_requests.Id`

---

### 8.4 RFQLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RequestForQuotationId | Guid | Hayir | - | FK -> request_for_quotations.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| Quantity | decimal(18,4) | Hayir | - | Miktar |
| Specifications | text | Evet | - | Teknik sartlar |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `rfq_lines`
**PK**: `Id`
**FK**: `RequestForQuotationId` -> `request_for_quotations.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`

---

### 8.5 RFQSupplier

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RequestForQuotationId | Guid | Hayir | - | FK -> request_for_quotations.Id |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| SentAt | timestamptz | Evet | - | Gonderim zamani |
| ResponseStatus | smallint | Hayir | 0 | Enum: 0=Pending, 1=Responded, 2=Declined, 3=NoResponse |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `rfq_suppliers`
**PK**: `Id`
**Unique**: Composite (RequestForQuotationId, SupplierId)
**FK**: `RequestForQuotationId` -> `request_for_quotations.Id`, `SupplierId` -> `suppliers.Id`

---

### 8.6 QuotationResponse

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RFQSupplierId | Guid | Hayir | - | FK -> rfq_suppliers.Id |
| ResponseDate | timestamptz | Hayir | - | Yanit tarihi |
| ValidUntil | timestamptz | Evet | - | Gecerlilik bitis |
| DeliveryDays | int | Evet | - | Teslim suresi (gun) |
| PaymentTermDays | int | Evet | - | Odeme vadesi (gun) |
| Currency | varchar(3) | Hayir | 'TRY' | Para birimi |
| Notes | text | Evet | - | |
| TotalAmount | decimal(18,4) | Hayir | - | Toplam tutar |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `quotation_responses`
**PK**: `Id`
**FK**: `RFQSupplierId` -> `rfq_suppliers.Id`

---

### 8.7 QuotationResponseLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| QuotationResponseId | Guid | Hayir | - | FK -> quotation_responses.Id |
| RFQLineId | Guid | Hayir | - | FK -> rfq_lines.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| UnitPrice | decimal(18,4) | Hayir | - | Birim fiyat |
| Quantity | decimal(18,4) | Hayir | - | Miktar |
| LineTotal | decimal(18,4) | Hayir | - | Satir toplami |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `quotation_response_lines`
**PK**: `Id`
**FK**: `QuotationResponseId` -> `quotation_responses.Id`, `RFQLineId` -> `rfq_lines.Id`, `ProductId` -> `products.Id`

---

### 8.8 QuotationEvaluation

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RequestForQuotationId | Guid | Hayir | - | FK -> request_for_quotations.Id |
| EvaluatedBy | Guid | Hayir | - | Degerlendiren |
| EvaluatedAt | timestamptz | Hayir | - | Degerlendirme zamani |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `quotation_evaluations`
**PK**: `Id`
**FK**: `RequestForQuotationId` -> `request_for_quotations.Id`

---

### 8.9 QuotationEvaluationLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| QuotationEvaluationId | Guid | Hayir | - | FK -> quotation_evaluations.Id |
| RFQLineId | Guid | Hayir | - | FK -> rfq_lines.Id |
| SelectedQuotationResponseLineId | Guid | Hayir | - | FK -> quotation_response_lines.Id |
| SelectionReason | smallint | Hayir | - | Enum: 0=BestPrice, 1=BestDelivery, 2=BestQuality, 3=ExistingRelationship, 4=ContractObligation, 5=Other |
| SelectionNotes | text | Evet | - | Tercih aciklamasi |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `quotation_evaluation_lines`
**PK**: `Id`
**FK**: `QuotationEvaluationId` -> `quotation_evaluations.Id`, `RFQLineId` -> `rfq_lines.Id`, `SelectedQuotationResponseLineId` -> `quotation_response_lines.Id`

---

### 8.10 PurchaseContract

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ContractNumber | varchar(20) | Hayir | - | Otomatik (SC-20260001) |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| Title | varchar(300) | Hayir | - | Baslik |
| StartDate | timestamptz | Hayir | - | Baslangic |
| EndDate | timestamptz | Hayir | - | Bitis |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Active, 2=Expired, 3=Terminated |
| PaymentTermDays | int | Evet | - | Odeme vadesi |
| Notes | text | Evet | - | |
| SignedBy | Guid | Evet | - | Imzalayan |
| SignedAt | timestamptz | Evet | - | Imza zamani |
| AutoRenew | bool | Hayir | false | Otomatik yenileme |
| RenewalTermMonths | int | Evet | - | Yenileme suresi (ay) |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `purchase_contracts`
**PK**: `Id`
**Unique**: `ContractNumber`
**FK**: `SupplierId` -> `suppliers.Id`
**Indeksler**: `IX_purchase_contracts_SupplierId`, `IX_purchase_contracts_Status`

---

### 8.11 PurchaseContractLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PurchaseContractId | Guid | Hayir | - | FK -> purchase_contracts.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| AgreedPrice | decimal(18,4) | Hayir | - | Anlasmali fiyat |
| MinQuantity | decimal(18,4) | Evet | - | Min miktar |
| MaxQuantity | decimal(18,4) | Evet | - | Max miktar |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `purchase_contract_lines`
**PK**: `Id`
**FK**: `PurchaseContractId` -> `purchase_contracts.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`

---

### 8.12 PurchaseOrder

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| OrderNumber | varchar(20) | Hayir | - | Otomatik (PO-20260001) |
| SupplierId | Guid | Hayir | - | FK -> suppliers.Id |
| WarehouseId | Guid | Hayir | - | FK -> warehouses.Id |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Approved, 2=PartiallyReceived, 3=FullyReceived, 4=Closed, 5=Cancelled |
| OrderDate | timestamptz | Hayir | - | Siparis tarihi |
| ExpectedDeliveryDate | timestamptz | Evet | - | Beklenen teslim |
| Notes | text | Evet | - | |
| TotalAmount | decimal(18,4) | Hayir | 0 | Toplam tutar |
| PriceSource | smallint | Hayir | - | Enum: 0=Quotation, 1=Contract, 2=Manual |
| QuotationResponseId | Guid | Evet | - | FK -> quotation_responses.Id |
| PurchaseContractId | Guid | Evet | - | FK -> purchase_contracts.Id |
| PurchaseRequestId | Guid | Evet | - | FK -> purchase_requests.Id |
| ApprovedBy | Guid | Evet | - | |
| ApprovedAt | timestamptz | Evet | - | |
| CancelledBy | Guid | Evet | - | |
| CancelledAt | timestamptz | Evet | - | |
| CancelReason | text | Evet | - | |
| IsDeleted | bool | Hayir | false | |
| DeletedAt | timestamptz | Evet | - | |
| DeletedBy | Guid | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `purchase_orders`
**PK**: `Id`
**Unique**: `OrderNumber`
**FK**: `SupplierId` -> `suppliers.Id`, `WarehouseId` -> `warehouses.Id`, `QuotationResponseId` -> `quotation_responses.Id`, `PurchaseContractId` -> `purchase_contracts.Id`, `PurchaseRequestId` -> `purchase_requests.Id`
**Indeksler**: `IX_purchase_orders_OrderNumber`, `IX_purchase_orders_SupplierId`, `IX_purchase_orders_Status`, `IX_purchase_orders_OrderDate`

---

### 8.13 PurchaseOrderLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PurchaseOrderId | Guid | Hayir | - | FK -> purchase_orders.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| OrderedQuantity | decimal(18,4) | Hayir | - | Siparis miktari |
| UnitPrice | decimal(18,4) | Hayir | - | Birim fiyat |
| ReceivedQuantity | decimal(18,4) | Hayir | 0 | Teslim alinan (running total) |
| LineTotal | decimal(18,4) | Hayir | - | Satir toplami |
| QuotationResponseLineId | Guid | Evet | - | FK -> quotation_response_lines.Id |
| PurchaseContractLineId | Guid | Evet | - | FK -> purchase_contract_lines.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `purchase_order_lines`
**PK**: `Id`
**FK**: `PurchaseOrderId` -> `purchase_orders.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`, `QuotationResponseLineId` -> `quotation_response_lines.Id`, `PurchaseContractLineId` -> `purchase_contract_lines.Id`

---

### 8.14 GoodsReceipt

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| GRNumber | varchar(20) | Hayir | - | Otomatik (GR-20260001) |
| PurchaseOrderId | Guid | Hayir | - | FK -> purchase_orders.Id |
| WarehouseId | Guid | Hayir | - | FK -> warehouses.Id |
| WarehouseLocationId | Guid | Evet | - | FK -> warehouse_locations.Id |
| ReceiptDate | timestamptz | Hayir | - | Kabul tarihi |
| ReceivedBy | Guid | Hayir | - | Teslim alan |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `goods_receipts`
**PK**: `Id`
**Unique**: `GRNumber`
**FK**: `PurchaseOrderId` -> `purchase_orders.Id`, `WarehouseId` -> `warehouses.Id`, `WarehouseLocationId` -> `warehouse_locations.Id`

---

### 8.15 GoodsReceiptLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| GoodsReceiptId | Guid | Hayir | - | FK -> goods_receipts.Id |
| PurchaseOrderLineId | Guid | Hayir | - | FK -> purchase_order_lines.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| ReceivedQuantity | decimal(18,4) | Hayir | - | Teslim miktari |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| UnitPrice | decimal(18,4) | Hayir | - | Birim fiyat (PO'dan, maliyet kaynagi) |
| LotNumber | varchar(50) | Evet | - | Lot numarasi |
| ExpiryDate | timestamptz | Evet | - | SKT |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `goods_receipt_lines`
**PK**: `Id`
**FK**: `GoodsReceiptId` -> `goods_receipts.Id`, `PurchaseOrderLineId` -> `purchase_order_lines.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`

---

### 8.16 SupplierInvoiceReference

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| GoodsReceiptId | Guid | Hayir | - | FK -> goods_receipts.Id |
| InvoiceNumber | varchar(50) | Hayir | - | Fatura no |
| InvoiceDate | timestamptz | Hayir | - | Fatura tarihi |
| InvoiceAmount | decimal(18,4) | Hayir | - | Fatura tutari |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `supplier_invoice_references`
**PK**: `Id`
**FK**: `GoodsReceiptId` -> `goods_receipts.Id`

---

## 9. Transfer Modulu

### 9.1 StoreRequisition

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RequisitionNumber | varchar(20) | Hayir | - | Otomatik (SRQ-20260001) |
| RequestingStoreId | Guid | Hayir | - | FK -> stores.Id |
| RequestingBy | Guid | Hayir | - | Talep eden |
| RequestDate | timestamptz | Hayir | - | Talep tarihi |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Submitted, 2=Approved, 3=Rejected, 4=Processing, 5=Fulfilled, 6=PartiallyFulfilled, 7=Cancelled |
| Priority | smallint | Hayir | 1 | Enum: 0=Low, 1=Normal, 2=High, 3=Urgent |
| Notes | text | Evet | - | |
| ApprovedBy | Guid | Evet | - | |
| ApprovedAt | timestamptz | Evet | - | |
| RejectionReason | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `store_requisitions`
**PK**: `Id`
**Unique**: `RequisitionNumber`
**FK**: `RequestingStoreId` -> `stores.Id`
**Indeksler**: `IX_store_requisitions_RequestingStoreId`, `IX_store_requisitions_Status`

---

### 9.2 StoreRequisitionLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreRequisitionId | Guid | Hayir | - | FK -> store_requisitions.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| RequestedQuantity | decimal(18,4) | Hayir | - | Talep miktari |
| ApprovedQuantity | decimal(18,4) | Evet | - | Onaylanan miktar |
| FulfilledQuantity | decimal(18,4) | Hayir | 0 | Karsilanan miktar (running) |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `store_requisition_lines`
**PK**: `Id`
**FK**: `StoreRequisitionId` -> `store_requisitions.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`

---

### 9.3 TransferOrder

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| OrderNumber | varchar(20) | Hayir | - | Otomatik (TR-20260001) |
| TransferType | smallint | Hayir | - | Enum: 0=WarehouseToStore, 1=StoreToStore, 2=StoreToWarehouse, 3=WarehouseToWarehouse |
| SourceLocationType | smallint | Hayir | - | Enum: 0=Warehouse, 1=Store |
| SourceLocationId | Guid | Hayir | - | Kaynak Id |
| DestLocationType | smallint | Hayir | - | |
| DestLocationId | Guid | Hayir | - | Hedef Id |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Approved, 2=Shipped, 3=PartiallyReceived, 4=FullyReceived, 5=Closed, 6=Cancelled |
| StoreRequisitionId | Guid | Evet | - | FK -> store_requisitions.Id |
| RequestedBy | Guid | Hayir | - | |
| RequestDate | timestamptz | Hayir | - | |
| Notes | text | Evet | - | |
| ApprovedBy | Guid | Evet | - | |
| ApprovedAt | timestamptz | Evet | - | |
| CancelledBy | Guid | Evet | - | |
| CancelledAt | timestamptz | Evet | - | |
| CancelReason | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `transfer_orders`
**PK**: `Id`
**Unique**: `OrderNumber`
**FK**: `StoreRequisitionId` -> `store_requisitions.Id`
**Indeksler**: `IX_transfer_orders_Status`, `IX_transfer_orders_TransferType`, `IX_transfer_orders_SourceLocationId`, `IX_transfer_orders_DestLocationId`

---

### 9.4 TransferOrderLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| TransferOrderId | Guid | Hayir | - | FK -> transfer_orders.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| RequestedQuantity | decimal(18,4) | Hayir | - | Talep miktari |
| ShippedQuantity | decimal(18,4) | Hayir | 0 | Sevk edilen (running) |
| ReceivedQuantity | decimal(18,4) | Hayir | 0 | Teslim alinan (running) |
| StoreRequisitionLineId | Guid | Evet | - | FK -> store_requisition_lines.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `transfer_order_lines`
**PK**: `Id`
**FK**: `TransferOrderId` -> `transfer_orders.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`, `StoreRequisitionLineId` -> `store_requisition_lines.Id`

---

### 9.5 TransferShipment

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ShipmentNumber | varchar(20) | Hayir | - | Otomatik (TS-20260001) |
| TransferOrderId | Guid | Hayir | - | FK -> transfer_orders.Id |
| ShippedBy | Guid | Hayir | - | Sevk eden |
| ShipmentDate | timestamptz | Hayir | - | Sevk tarihi |
| Notes | text | Evet | - | |
| VehiclePlate | varchar(20) | Evet | - | Arac plakasi |
| DriverName | varchar(100) | Evet | - | Sofor adi |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `transfer_shipments`
**PK**: `Id`
**Unique**: `ShipmentNumber`
**FK**: `TransferOrderId` -> `transfer_orders.Id`

---

### 9.6 TransferShipmentLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| TransferShipmentId | Guid | Hayir | - | FK -> transfer_shipments.Id |
| TransferOrderLineId | Guid | Hayir | - | FK -> transfer_order_lines.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| ShippedQuantity | decimal(18,4) | Hayir | - | Sevk miktari |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `transfer_shipment_lines`
**PK**: `Id`
**FK**: `TransferShipmentId` -> `transfer_shipments.Id`, `TransferOrderLineId` -> `transfer_order_lines.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`, `LotId` -> `inventory_lots.Id`

---

### 9.7 Waybill

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| WaybillNumber | varchar(20) | Hayir | - | Otomatik (WB-20260001) |
| TransferShipmentId | Guid | Hayir | - | FK -> transfer_shipments.Id |
| WaybillDate | timestamptz | Hayir | - | Irsaliye tarihi |
| WaybillType | smallint | Hayir | - | Enum: 0=Outgoing, 1=Incoming, 2=Return |
| SourceName | varchar(200) | Hayir | - | Gonderen adi |
| SourceAddress | varchar(500) | Hayir | - | Gonderen adres |
| DestName | varchar(200) | Hayir | - | Alici adi |
| DestAddress | varchar(500) | Hayir | - | Alici adres |
| VehiclePlate | varchar(20) | Evet | - | Arac plaka |
| DriverName | varchar(100) | Evet | - | Sofor adi |
| DriverTC | varchar(11) | Evet | - | Sofor TC |
| CarrierName | varchar(200) | Evet | - | Tasiyici firma |
| Status | smallint | Hayir | 0 | Enum: 0=Created, 1=InTransit, 2=Delivered, 3=Cancelled |
| TotalPackages | int | Evet | - | Toplam paket |
| TotalWeight | decimal(18,4) | Evet | - | Toplam agirlik |
| Notes | text | Evet | - | |
| PrintedBy | Guid | Evet | - | Yazdiran |
| PrintedAt | timestamptz | Evet | - | Yazdirma zamani |
| DeliveredAt | timestamptz | Evet | - | Teslim zamani |
| ReceivedByName | varchar(200) | Evet | - | Teslim alan adi |
| ReceivedBySignature | text | Evet | - | Dijital imza/not |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `waybills`
**PK**: `Id`
**Unique**: `WaybillNumber`
**FK**: `TransferShipmentId` -> `transfer_shipments.Id`
**Indeksler**: `IX_waybills_WaybillNumber`, `IX_waybills_Status`

---

### 9.8 WaybillLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| WaybillId | Guid | Hayir | - | FK -> waybills.Id |
| TransferShipmentLineId | Guid | Hayir | - | FK -> transfer_shipment_lines.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductName | varchar(300) | Hayir | - | Urun adi (snapshot) |
| UnitName | varchar(50) | Hayir | - | Birim (snapshot) |
| Quantity | decimal(18,4) | Hayir | - | Miktar |
| PackageCount | int | Evet | - | Paket sayisi |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `waybill_lines`
**PK**: `Id`
**FK**: `WaybillId` -> `waybills.Id`, `TransferShipmentLineId` -> `transfer_shipment_lines.Id`, `ProductId` -> `products.Id`

---

### 9.9 TransferReceipt

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ReceiptNumber | varchar(20) | Hayir | - | Otomatik (TRC-20260001) |
| TransferShipmentId | Guid | Hayir | - | FK -> transfer_shipments.Id |
| WaybillId | Guid | Evet | - | FK -> waybills.Id |
| ReceivedBy | Guid | Hayir | - | Teslim alan |
| ReceiptDate | timestamptz | Hayir | - | Teslim tarihi |
| Notes | text | Evet | - | |
| HasDiscrepancy | bool | Hayir | false | Tutarsizlik var mi |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `transfer_receipts`
**PK**: `Id`
**Unique**: `ReceiptNumber`
**FK**: `TransferShipmentId` -> `transfer_shipments.Id`, `WaybillId` -> `waybills.Id`

---

### 9.10 TransferReceiptLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| TransferReceiptId | Guid | Hayir | - | FK -> transfer_receipts.Id |
| TransferShipmentLineId | Guid | Hayir | - | FK -> transfer_shipment_lines.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| ExpectedQuantity | decimal(18,4) | Hayir | - | Beklenen miktar |
| ReceivedQuantity | decimal(18,4) | Hayir | - | Teslim alinan |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `transfer_receipt_lines`
**PK**: `Id`
**FK**: `TransferReceiptId` -> `transfer_receipts.Id`, `TransferShipmentLineId` -> `transfer_shipment_lines.Id`, `ProductId` -> `products.Id`

---

### 9.11 TransferDiscrepancy

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| DiscrepancyNumber | varchar(20) | Hayir | - | Otomatik (TD-20260001) |
| TransferReceiptId | Guid | Hayir | - | FK -> transfer_receipts.Id |
| Status | smallint | Hayir | 0 | Enum: 0=Open, 1=UnderInvestigation, 2=Resolved, 3=Closed |
| ResolvedBy | Guid | Evet | - | |
| ResolvedAt | timestamptz | Evet | - | |
| ResolutionNotes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `transfer_discrepancies`
**PK**: `Id`
**Unique**: `DiscrepancyNumber`
**FK**: `TransferReceiptId` -> `transfer_receipts.Id`
**Indeksler**: `IX_transfer_discrepancies_Status`

---

### 9.12 TransferDiscrepancyLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| TransferDiscrepancyId | Guid | Hayir | - | FK -> transfer_discrepancies.Id |
| TransferReceiptLineId | Guid | Hayir | - | FK -> transfer_receipt_lines.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ExpectedQuantity | decimal(18,4) | Hayir | - | Beklenen |
| ReceivedQuantity | decimal(18,4) | Hayir | - | Teslim alinan |
| DiscrepancyQuantity | decimal(18,4) | Hayir | - | Fark (computed) |
| DiscrepancyType | smallint | Hayir | - | Enum: 0=Shortage, 1=Surplus, 2=Damaged, 3=WrongProduct, 4=QualityIssue |
| Notes | text | Evet | - | |
| PhotoUrl | varchar(500) | Evet | - | Hasar fotografi |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `transfer_discrepancy_lines`
**PK**: `Id`
**FK**: `TransferDiscrepancyId` -> `transfer_discrepancies.Id`, `TransferReceiptLineId` -> `transfer_receipt_lines.Id`, `ProductId` -> `products.Id`

---

### 9.13 TransferDiscrepancyAction

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| TransferDiscrepancyLineId | Guid | Hayir | - | FK -> transfer_discrepancy_lines.Id |
| ActionType | smallint | Hayir | - | Enum: 0=AcceptAsIs, 1=RequestReshipment, 2=ReturnToSource, 3=WriteOff, 4=AdjustInventory |
| ActionBy | Guid | Hayir | - | Aksiyonu alan |
| ActionAt | timestamptz | Hayir | - | Aksiyon zamani |
| Notes | text | Evet | - | |
| InventoryMovementId | Guid | Evet | - | FK -> inventory_movements.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `transfer_discrepancy_actions`
**PK**: `Id`
**FK**: `TransferDiscrepancyLineId` -> `transfer_discrepancy_lines.Id`, `InventoryMovementId` -> `inventory_movements.Id`

### 9.15 RequisitionTemplate

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(200) | Hayir | - | Sablon adi |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| Description | varchar(500) | Evet | - | Aciklama |
| IsActive | bool | Hayir | true | |
| UsageCount | int | Hayir | 0 | Kullanim sayisi |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `requisition_templates`
**PK**: `Id`
**FK**: `StoreId` -> `stores.Id`
**Unique**: (`StoreId`, `Name`) — magaza basina benzersiz sablon adi
**Indeksler**: `IX_requisition_templates_StoreId`

### 9.16 RequisitionTemplateLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RequisitionTemplateId | Guid | Hayir | - | FK -> requisition_templates.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| DefaultQuantity | decimal(18,4) | Hayir | - | Varsayilan miktar |
| SortOrder | int | Hayir | 0 | Siralama |

**Tablo adi**: `requisition_template_lines`
**PK**: `Id`
**FK**: `RequisitionTemplateId` -> `requisition_templates.Id` (CASCADE), `ProductId` -> `products.Id`, `ProductVariantId` -> `product_variants.Id`, `UnitId` -> `product_units.Id`

### 9.17 DeliverySchedule

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| WarehouseId | Guid | Hayir | - | FK -> warehouses.Id |
| DayOfWeek | smallint | Hayir | - | 0=Pazar, 1=Pazartesi..6=Cumartesi |
| CutoffTime | time | Hayir | - | Siparis kesim saati |
| DeliveryTime | time | Hayir | - | Tahmini teslimat saati |
| IsActive | bool | Hayir | true | |
| Notes | varchar(500) | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `delivery_schedules`
**PK**: `Id`
**FK**: `StoreId` -> `stores.Id`, `WarehouseId` -> `warehouses.Id`
**Unique**: (`StoreId`, `WarehouseId`, `DayOfWeek`) — magaza+depo+gun benzersiz
**Indeksler**: `IX_delivery_schedules_StoreId`

### 9.18 DeliveryScheduleException

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| DeliveryScheduleId | Guid | Hayir | - | FK -> delivery_schedules.Id |
| ExceptionDate | date | Hayir | - | Istisna tarihi |
| ExceptionType | smallint | Hayir | - | 0=Cancelled, 1=Rescheduled, 2=AdditionalDelivery |
| NewDeliveryDate | date | Evet | - | Yeni tarih (Rescheduled icin) |
| Reason | varchar(500) | Hayir | - | Gerekcesi |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `delivery_schedule_exceptions`
**PK**: `Id`
**FK**: `DeliveryScheduleId` -> `delivery_schedules.Id` (CASCADE)
**Indeksler**: `IX_delivery_schedule_exceptions_ExceptionDate`

### 9.19 TransferSuggestion

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SourceLocationType | smallint | Hayir | - | 0=Warehouse, 1=Store |
| SourceLocationId | Guid | Hayir | - | Kaynak lokasyon |
| DestLocationType | smallint | Hayir | - | |
| DestLocationId | Guid | Hayir | - | Hedef lokasyon |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| SuggestedQuantity | decimal(18,4) | Hayir | - | Onerilen miktar |
| SourceCurrentStock | decimal(18,4) | Hayir | - | Kaynak mevcut stok |
| DestCurrentStock | decimal(18,4) | Hayir | - | Hedef mevcut stok |
| Status | smallint | Hayir | 0 | 0=Pending, 1=Accepted, 2=Rejected, 3=Expired |
| CreatedAt | timestamptz | Hayir | now() | |
| ProcessedBy | Guid | Evet | - | |
| ProcessedAt | timestamptz | Evet | - | |

**Tablo adi**: `transfer_suggestions`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`, `ProductVariantId` -> `product_variants.Id`
**Indeksler**: `IX_transfer_suggestions_Status`, `IX_transfer_suggestions_DestLocationId`

---

## 10. Sales/POS Modulu

### 10.1 CashSession

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| RegisterId | Guid | Hayir | - | FK -> store_registers.Id |
| OpenedBy | Guid | Hayir | - | Acan kasiyer |
| OpenedAt | timestamptz | Hayir | - | Acilis zamani |
| ClosedBy | Guid | Evet | - | Kapatan |
| ClosedAt | timestamptz | Evet | - | Kapanis zamani |
| OpeningBalance | decimal(18,4) | Hayir | - | Acilis bakiyesi |
| ClosingBalance | decimal(18,4) | Evet | - | Kapanis bakiyesi |
| ExpectedBalance | decimal(18,4) | Evet | - | Beklenen bakiye |
| Difference | decimal(18,4) | Evet | - | Fark |
| Status | smallint | Hayir | 0 | Enum: 0=Open, 1=Closed, 2=Suspended |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `cash_sessions`
**PK**: `Id`
**FK**: `StoreId` -> `stores.Id`, `RegisterId` -> `store_registers.Id`
**Indeksler**: `IX_cash_sessions_StoreId_RegisterId_Status`, `IX_cash_sessions_Status`

---

### 10.2 Sale

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SaleNumber | varchar(30) | Hayir | - | Otomatik (SL-20260324-0001) |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| RegisterId | Guid | Hayir | - | FK -> store_registers.Id |
| CashSessionId | Guid | Hayir | - | FK -> cash_sessions.Id |
| CustomerId | Guid | Evet | - | FK -> customers.Id |
| SaleDate | timestamptz | Hayir | - | Satis tarihi |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Completed, 2=PartiallyReturned, 3=FullyReturned, 4=Cancelled |
| SubTotal | decimal(18,4) | Hayir | 0 | Ara toplam |
| TaxTotal | decimal(18,4) | Hayir | 0 | Vergi toplami |
| DiscountTotal | decimal(18,4) | Hayir | 0 | Indirim toplami |
| GrandTotal | decimal(18,4) | Hayir | 0 | Genel toplam |
| CostTotal | decimal(18,4) | Hayir | 0 | Maliyet toplami |
| SoldBy | Guid | Hayir | - | Satan kasiyer |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `sales`
**PK**: `Id`
**Unique**: `SaleNumber`
**FK**: `StoreId` -> `stores.Id`, `RegisterId` -> `store_registers.Id`, `CashSessionId` -> `cash_sessions.Id`, `CustomerId` -> `customers.Id`
**Indeksler**: `IX_sales_SaleNumber`, `IX_sales_StoreId_SaleDate`, `IX_sales_CashSessionId`, `IX_sales_CustomerId`, `IX_sales_Status`

---

### 10.3 SaleItem

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SaleId | Guid | Hayir | - | FK -> sales.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| ProductName | varchar(300) | Hayir | - | Urun adi (snapshot) |
| VariantName | varchar(300) | Evet | - | Varyant adi (snapshot) |
| Barcode | varchar(50) | Evet | - | Barkod (snapshot) |
| ProductType | smallint | Hayir | - | Urun tipi (snapshot) |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| Quantity | decimal(18,4) | Hayir | - | Miktar (tartilida ondalikli) |
| UnitPrice | decimal(18,4) | Hayir | - | Birim fiyat |
| UnitCost | decimal(18,4) | Hayir | - | Birim maliyet (snapshot) |
| DiscountAmount | decimal(18,4) | Hayir | 0 | Indirim |
| TaxRate | decimal(5,2) | Hayir | - | Vergi orani |
| TaxAmount | decimal(18,4) | Hayir | 0 | Vergi tutari |
| LineTotal | decimal(18,4) | Hayir | - | Satir toplami |
| LineCost | decimal(18,4) | Hayir | - | Satir maliyeti |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `sale_items`
**PK**: `Id`
**FK**: `SaleId` -> `sales.Id`, `ProductId` -> `products.Id`, `ProductVariantId` -> `product_variants.Id`, `UnitId` -> `product_units.Id`, `LotId` -> `inventory_lots.Id`
**Indeksler**: `IX_sale_items_SaleId`, `IX_sale_items_ProductId`

---

### 10.4 SaleItemBundleDetail

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SaleItemId | Guid | Hayir | - | FK -> sale_items.Id |
| ComponentProductId | Guid | Hayir | - | FK -> products.Id |
| ComponentVariantId | Guid | Evet | - | FK -> product_variants.Id |
| ComponentQuantity | decimal(18,4) | Hayir | - | Bilesen miktari |
| ComponentUnitCost | decimal(18,4) | Hayir | - | Bilesen birim maliyeti |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `sale_item_bundle_details`
**PK**: `Id`
**FK**: `SaleItemId` -> `sale_items.Id`, `ComponentProductId` -> `products.Id`

---

### 10.5 Payment

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SaleId | Guid | Hayir | - | FK -> sales.Id |
| PaymentMethod | smallint | Hayir | - | Enum: 0=Cash, 1=CreditCard, 2=DebitCard, 3=MealCard, 4=MarketCard, 5=LoyaltyPoints, 6=Mixed |
| Amount | decimal(18,4) | Hayir | - | Odeme tutari |
| Reference | varchar(100) | Evet | - | Kart slip no vb. |
| CardId | Guid | Evet | - | FK -> cards.Id (MarketCard odemesi) |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `payments`
**PK**: `Id`
**FK**: `SaleId` -> `sales.Id`, `CardId` -> `cards.Id`

---

### 10.6 PaymentTransaction

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PaymentId | Guid | Hayir | - | FK -> payments.Id |
| TransactionType | smallint | Hayir | - | Enum: 0=Payment, 1=Refund |
| Amount | decimal(18,4) | Hayir | - | Tutar |
| Status | smallint | Hayir | 0 | Enum: 0=Success, 1=Failed |
| ProcessedAt | timestamptz | Hayir | - | Islem zamani |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `payment_transactions`
**PK**: `Id`
**FK**: `PaymentId` -> `payments.Id`

---

### 10.7 FiscalReceipt

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SaleId | Guid | Evet | - | FK -> sales.Id |
| SaleReturnId | Guid | Evet | - | FK -> sale_returns.Id |
| FiscalDeviceId | Guid | Hayir | - | FK -> fiscal_devices.Id |
| ReceiptType | smallint | Hayir | - | Enum: 0=Sale, 1=Return, 2=Void |
| FiscalReceiptNumber | varchar(50) | Evet | - | OKC fis numarasi |
| ZReportNumber | int | Evet | - | Ait oldugu Z-rapor no |
| FiscalDate | timestamptz | Hayir | - | Mali tarih |
| TotalAmount | decimal(18,4) | Hayir | - | Toplam tutar |
| TaxBreakdown | jsonb | Evet | - | KDV kirilimi JSON |
| RawResponse | jsonb | Evet | - | OKC cihaz yaniti JSON |
| Status | smallint | Hayir | 0 | Enum: 0=Success, 1=Failed, 2=Pending |
| ErrorMessage | text | Evet | - | Hata mesaji |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `fiscal_receipts`
**PK**: `Id`
**FK**: `SaleId` -> `sales.Id`, `SaleReturnId` -> `sale_returns.Id`, `FiscalDeviceId` -> `fiscal_devices.Id`
**Indeksler**: `IX_fiscal_receipts_SaleId`, `IX_fiscal_receipts_FiscalDeviceId`

---

### 10.8 FiscalZReport

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| FiscalDeviceId | Guid | Hayir | - | FK -> fiscal_devices.Id |
| ZReportNumber | int | Hayir | - | Z-rapor numarasi |
| ReportDate | timestamptz | Hayir | - | Rapor tarihi |
| DailySalesTotal | decimal(18,4) | Hayir | - | Gunluk satis toplami |
| DailyReturnTotal | decimal(18,4) | Hayir | 0 | Gunluk iade toplami |
| DailySalesCount | int | Hayir | 0 | Satis adedi |
| DailyReturnCount | int | Hayir | 0 | Iade adedi |
| TaxBreakdown | jsonb | Evet | - | KDV kirilimi |
| RawResponse | jsonb | Evet | - | OKC yaniti |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `fiscal_z_reports`
**PK**: `Id`
**Unique**: Composite (FiscalDeviceId, ZReportNumber)
**FK**: `FiscalDeviceId` -> `fiscal_devices.Id`

---

### 10.9 SaleReturn

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ReturnNumber | varchar(30) | Hayir | - | Otomatik |
| OriginalSaleId | Guid | Hayir | - | FK -> sales.Id |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| RegisterId | Guid | Hayir | - | FK -> store_registers.Id |
| CashSessionId | Guid | Hayir | - | FK -> cash_sessions.Id |
| ReturnDate | timestamptz | Hayir | - | Iade tarihi |
| ReturnReason | text | Evet | - | Iade sebebi |
| SubTotal | decimal(18,4) | Hayir | 0 | |
| DiscountTotal | decimal(18,4) | Hayir | 0 | |
| TaxTotal | decimal(18,4) | Hayir | 0 | |
| GrandTotal | decimal(18,4) | Hayir | 0 | |
| ReturnedBy | Guid | Hayir | - | Iade yapan kasiyer |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Completed |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `sale_returns`
**PK**: `Id`
**Unique**: `ReturnNumber`
**FK**: `OriginalSaleId` -> `sales.Id`, `StoreId` -> `stores.Id`, `RegisterId` -> `store_registers.Id`, `CashSessionId` -> `cash_sessions.Id`

---

### 10.10 SaleReturnItem

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| SaleReturnId | Guid | Hayir | - | FK -> sale_returns.Id |
| OriginalSaleItemId | Guid | Hayir | - | FK -> sale_items.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| Quantity | decimal(18,4) | Hayir | - | Iade miktari |
| UnitPrice | decimal(18,4) | Hayir | - | Birim fiyat |
| LineTotal | decimal(18,4) | Hayir | - | Satir toplami |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `sale_return_items`
**PK**: `Id`
**FK**: `SaleReturnId` -> `sale_returns.Id`, `OriginalSaleItemId` -> `sale_items.Id`, `ProductId` -> `products.Id`

---

## 11. Pricing Modulu

### 11.1 PriceList

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(200) | Hayir | - | Liste adi |
| Description | text | Evet | - | Aciklama |
| IsDefault | bool | Hayir | false | Varsayilan liste |
| EffectiveFrom | timestamptz | Hayir | - | Gecerlilik baslangic |
| EffectiveTo | timestamptz | Evet | - | Gecerlilik bitis (null=suresiz) |
| IsActive | bool | Hayir | true | Aktiflik |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `price_lists`
**PK**: `Id`
**Unique**: `Name`

---

### 11.2 PriceListItem

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PriceListId | Guid | Hayir | - | FK -> price_lists.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id (null=ana urun) |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| Price | decimal(18,4) | Hayir | - | Satis fiyati |
| MinPrice | decimal(18,4) | Evet | - | Indirim alt siniri |
| CostPrice | decimal(18,4) | Evet | - | Maliyet fiyati |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `price_list_items`
**PK**: `Id`
**Unique**: Composite (PriceListId, ProductId, ProductVariantId, UnitId)
**FK**: `PriceListId` -> `price_lists.Id`, `ProductId` -> `products.Id`, `ProductVariantId` -> `product_variants.Id`, `UnitId` -> `product_units.Id`
**Indeksler**: `IX_price_list_items_ProductId`, `IX_price_list_items_PriceListId`

---

### 11.3 StorePriceOverride

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| Price | decimal(18,4) | Hayir | - | Magaza fiyati |
| EffectiveFrom | timestamptz | Hayir | - | Gecerlilik baslangic |
| EffectiveTo | timestamptz | Evet | - | Gecerlilik bitis |
| Reason | text | Evet | - | Sebep |
| IsActive | bool | Hayir | true | |
| ApprovedBy | Guid | Evet | - | Onaylayan |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `store_price_overrides`
**PK**: `Id`
**FK**: `StoreId` -> `stores.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`
**Indeksler**: `IX_store_price_overrides_StoreId_ProductId`, `IX_store_price_overrides_ProductId`

---

### 11.4 PriceChangeLog

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| StoreId | Guid | Evet | - | FK -> stores.Id (null=merkezi) |
| OldPrice | decimal(18,4) | Hayir | - | Eski fiyat |
| NewPrice | decimal(18,4) | Hayir | - | Yeni fiyat |
| ChangedBy | Guid | Hayir | - | Degistiren |
| ChangedAt | timestamptz | Hayir | - | Degisim zamani |
| ChangeReason | text | Evet | - | Sebep |
| ChangeSource | smallint | Hayir | - | Enum: 0=Manual, 1=Promotion, 2=Import, 3=ExpiryDiscount |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `price_change_logs`
**PK**: `Id`
**FK**: `ProductId` -> `products.Id`, `StoreId` -> `stores.Id`
**Indeksler**: `IX_price_change_logs_ProductId`, `IX_price_change_logs_ChangedAt`

---

### 11.5 Promotion

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(20) | Hayir | - | Otomatik (PROMO-20260001) |
| Name | varchar(300) | Hayir | - | Promosyon adi |
| Description | text | Evet | - | Aciklama |
| PromotionType | smallint | Hayir | - | Enum: 0=PercentageDiscount, 1=FixedAmountDiscount, 2=BuyXGetYFree, 3=BuyXGetYDiscount, 4=BundleSpecialPrice, 5=SecondItemDiscount |
| StartDate | timestamptz | Hayir | - | Baslangic |
| EndDate | timestamptz | Hayir | - | Bitis |
| IsActive | bool | Hayir | true | |
| Priority | int | Hayir | 0 | Oncelik (dusuk=yuksek) |
| MaxUsageCount | int | Evet | - | Toplam kullanim limiti |
| CurrentUsageCount | int | Hayir | 0 | Mevcut kullanim |
| ApplicableStoreIds | jsonb | Evet | - | Gecerli magazalar (bos=tum) |
| MinCartTotal | decimal(18,4) | Evet | - | Min sepet tutari |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=Active, 2=Paused, 3=Expired, 4=Cancelled |
| TimeRestrictionEnabled | bool | Hayir | false | Zamanli promosyon mu |
| StartTime | time | Evet | - | Gunluk baslangic saati |
| EndTime | time | Evet | - | Gunluk bitis saati |
| ApplicableDaysOfWeek | jsonb | Evet | - | Gecerli gunler [0-6] (bos=her gun) |
| TargetAudience | smallint | Hayir | 0 | 0=All, 1=CardHolders, 2=SpecificCardCategory, 3=LoyaltyTier, 4=NewCustomers |
| TargetCardCategoryId | Guid | Evet | - | FK -> card_categories.Id |
| TargetMinPurchaseHistory | decimal(18,4) | Evet | - | Min toplam alisveris |
| TargetMinLoyaltyPoints | decimal(18,4) | Evet | - | Min sadakat puani |
| ApprovedBy | Guid | Evet | - | |
| ApprovedAt | timestamptz | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `promotions`
**PK**: `Id`
**Unique**: `Code`
**Indeksler**: `IX_promotions_Status`, `IX_promotions_StartDate_EndDate`, `IX_promotions_Priority`

---

### 11.6 PromotionRule

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PromotionId | Guid | Hayir | - | FK -> promotions.Id |
| RuleType | smallint | Hayir | - | Enum: 0=Product, 1=Category, 2=Brand, 3=Tag, 4=AllProducts |
| ReferenceId | Guid | Evet | - | ProductId / CategoryId / BrandId / TagId |
| ProductVariantId | Guid | Evet | - | |
| MinQuantity | decimal(18,4) | Evet | - | Min miktar (3 al 2 ode) |
| DiscountValue | decimal(18,4) | Evet | - | Indirim degeri (% veya tutar) |
| FreeQuantity | decimal(18,4) | Evet | - | Bedava miktar |
| MaxDiscountAmount | decimal(18,4) | Evet | - | Indirim ust siniri |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `promotion_rules`
**PK**: `Id`
**FK**: `PromotionId` -> `promotions.Id`

---

### 11.7 PromotionUsage

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PromotionId | Guid | Hayir | - | FK -> promotions.Id |
| SaleId | Guid | Hayir | - | FK -> sales.Id |
| DiscountApplied | decimal(18,4) | Hayir | - | Uygulanan indirim |
| UsedAt | timestamptz | Hayir | - | Kullanim zamani |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `promotion_usages`
**PK**: `Id`
**FK**: `PromotionId` -> `promotions.Id`, `SaleId` -> `sales.Id`
**Indeksler**: `IX_promotion_usages_PromotionId`, `IX_promotion_usages_SaleId`

### 11.8 Coupon

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(50) | Hayir | - | Benzersiz kupon kodu |
| Name | varchar(200) | Hayir | - | Kupon adi |
| Description | varchar(500) | Evet | - | Aciklama |
| CouponType | smallint | Hayir | - | 0=PercentageDiscount, 1=FixedAmountDiscount, 2=FreeProduct |
| DiscountValue | decimal(18,4) | Hayir | - | Indirim degeri (% veya TL) |
| MaxDiscountAmount | decimal(18,4) | Evet | - | Yuzde kuponlarda ust sinir |
| MinCartTotal | decimal(18,4) | Evet | - | Minimum sepet tutari |
| ApplicableProductIds | jsonb | Evet | - | Gecerli urunler (bos=tumu) |
| ApplicableCategoryIds | jsonb | Evet | - | Gecerli kategoriler |
| ApplicableStoreIds | jsonb | Evet | - | Gecerli magazalar (bos=tumu) |
| UsageType | smallint | Hayir | - | 0=SingleUse, 1=MultiUse, 2=PerCustomer |
| MaxUsageCount | int | Evet | - | Toplam kullanim limiti |
| MaxUsagePerCustomer | int | Evet | - | Musteri basina limit |
| CurrentUsageCount | int | Hayir | 0 | Mevcut kullanim sayisi |
| StartDate | timestamptz | Hayir | - | Gecerlilik baslangic |
| EndDate | timestamptz | Hayir | - | Gecerlilik bitis |
| IsActive | bool | Hayir | true | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `coupons`
**PK**: `Id`
**Unique**: `Code` (case-insensitive)
**Indeksler**: `IX_coupons_IsActive_StartDate_EndDate`, `IX_coupons_Code`

### 11.9 CouponUsage

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| CouponId | Guid | Hayir | - | FK -> coupons.Id |
| SaleId | Guid | Hayir | - | FK -> sales.Id |
| CustomerId | Guid | Evet | - | FK -> customers.Id |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| DiscountApplied | decimal(18,4) | Hayir | - | Uygulanan indirim tutari |
| UsedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `coupon_usages`
**PK**: `Id`
**FK**: `CouponId` -> `coupons.Id`, `SaleId` -> `sales.Id`, `CustomerId` -> `customers.Id`, `StoreId` -> `stores.Id`
**Indeksler**: `IX_coupon_usages_CouponId`, `IX_coupon_usages_SaleId`, `IX_coupon_usages_CustomerId`

### 11.10 PriceLabelBatch

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| BatchNumber | varchar(20) | Hayir | - | Otomatik batch numarasi |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| Status | smallint | Hayir | 0 | 0=Pending, 1=Printed, 2=PartiallyPrinted |
| TotalLabels | int | Hayir | 0 | Toplam etiket sayisi |
| PrintedLabels | int | Hayir | 0 | Basilan etiket sayisi |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `price_label_batches`
**PK**: `Id`
**Unique**: `BatchNumber`
**FK**: `StoreId` -> `stores.Id`
**Indeksler**: `IX_price_label_batches_StoreId_Status`

### 11.11 PriceLabelItem

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| PriceLabelBatchId | Guid | Hayir | - | FK -> price_label_batches.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | FK -> product_variants.Id |
| OldPrice | decimal(18,4) | Evet | - | Eski fiyat |
| NewPrice | decimal(18,4) | Hayir | - | Yeni fiyat |
| LabelSize | smallint | Hayir | 1 | 0=Small, 1=Standard, 2=Large, 3=Shelf |
| IsPrinted | bool | Hayir | false | Basildi mi |
| PrintedAt | timestamptz | Evet | - | Basim zamani |

**Tablo adi**: `price_label_items`
**PK**: `Id`
**FK**: `PriceLabelBatchId` -> `price_label_batches.Id` (CASCADE), `ProductId` -> `products.Id`
**Indeksler**: `IX_price_label_items_PriceLabelBatchId`, `IX_price_label_items_IsPrinted`

---

## 12. Counting Modulu

### 12.1 InventoryCount

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| CountNumber | varchar(20) | Hayir | - | Otomatik (CNT-20260001) |
| LocationType | smallint | Hayir | - | Enum: 0=Warehouse, 1=Store |
| LocationId | Guid | Hayir | - | Depo veya magaza Id |
| CountDate | timestamptz | Hayir | - | Sayim tarihi |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=InProgress, 2=Completed, 3=Approved, 4=Cancelled |
| CountType | smallint | Hayir | - | Enum: 0=Full, 1=Partial, 2=Cycle |
| ApprovedBy | Guid | Evet | - | |
| ApprovedAt | timestamptz | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `inventory_counts`
**PK**: `Id`
**Unique**: `CountNumber`
**Indeksler**: `IX_inventory_counts_LocationType_LocationId_Status`, `IX_inventory_counts_Status`

---

### 12.2 InventoryCountLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| InventoryCountId | Guid | Hayir | - | FK -> inventory_counts.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| SystemQuantity | decimal(18,4) | Hayir | - | Sistem miktari (snapshot) |
| CountedQuantity | decimal(18,4) | Evet | - | Sayilan miktar |
| Difference | decimal(18,4) | Evet | - | Fark (computed: Counted - System) |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| UpdatedAt | timestamptz | Evet | - | |

**Tablo adi**: `inventory_count_lines`
**PK**: `Id`
**FK**: `InventoryCountId` -> `inventory_counts.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`, `LotId` -> `inventory_lots.Id`

---

## 13. Waste Modulu

### 13.1 WasteRecord

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| RecordNumber | varchar(20) | Hayir | - | Otomatik (WST-20260001) |
| LocationType | smallint | Hayir | - | |
| LocationId | Guid | Hayir | - | |
| RecordDate | timestamptz | Hayir | - | Kayit tarihi |
| Status | smallint | Hayir | 0 | Enum: 0=Draft, 1=PendingApproval, 2=Approved, 3=Posted, 4=Rejected, 5=Cancelled |
| WasteSource | smallint | Hayir | - | Enum: 0=Manual, 1=ExpiryAutomatic, 2=DiscrepancyWriteOff |
| ReasonCode | smallint | Hayir | - | Enum: 0=Expired, 1=Damaged, 2=Spoiled, 3=Theft, 4=QualityIssue, 5=Other |
| Notes | text | Evet | - | |
| ApprovedBy | Guid | Evet | - | |
| ApprovedAt | timestamptz | Evet | - | |
| PostedBy | Guid | Evet | - | |
| PostedAt | timestamptz | Evet | - | |
| RejectionReason | text | Evet | - | |
| TotalCost | decimal(18,4) | Hayir | 0 | Toplam maliyet |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `waste_records`
**PK**: `Id`
**Unique**: `RecordNumber`
**Indeksler**: `IX_waste_records_Status`, `IX_waste_records_LocationType_LocationId`, `IX_waste_records_WasteSource`

---

### 13.2 WasteRecordLine

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| WasteRecordId | Guid | Hayir | - | FK -> waste_records.Id |
| ProductId | Guid | Hayir | - | FK -> products.Id |
| ProductVariantId | Guid | Evet | - | |
| LotId | Guid | Evet | - | FK -> inventory_lots.Id |
| Quantity | decimal(18,4) | Hayir | - | Fire miktari |
| UnitId | Guid | Hayir | - | FK -> product_units.Id |
| UnitCost | decimal(18,4) | Hayir | - | Birim maliyet |
| LineCost | decimal(18,4) | Hayir | - | Satir maliyeti |
| ExpiryDate | timestamptz | Evet | - | SKT (snapshot) |
| Notes | text | Evet | - | |
| PhotoUrl | varchar(500) | Evet | - | Hasar fotografi |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `waste_record_lines`
**PK**: `Id`
**FK**: `WasteRecordId` -> `waste_records.Id`, `ProductId` -> `products.Id`, `UnitId` -> `product_units.Id`, `LotId` -> `inventory_lots.Id`

---

## 14. Finance Modulu

### 14.1 CurrentAccount

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(20) | Hayir | - | Otomatik (CA-000001) |
| Name | varchar(300) | Hayir | - | Hesap adi |
| Type | smallint | Hayir | - | Enum: 0=Supplier, 1=Customer, 2=Other |
| TaxNumber | varchar(20) | Evet | - | Vergi no |
| Balance | decimal(18,4) | Hayir | 0 | Guncel bakiye (running) |
| IsActive | bool | Hayir | true | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `current_accounts`
**PK**: `Id`
**Unique**: `Code`
**Indeksler**: `IX_current_accounts_Code`, `IX_current_accounts_Type`

---

### 14.2 CurrentAccountTransaction

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| AccountId | Guid | Hayir | - | FK -> current_accounts.Id |
| TransactionDate | timestamptz | Hayir | - | Islem tarihi |
| TransactionType | smallint | Hayir | - | Enum: 0=Invoice, 1=Payment, 2=CreditNote, 3=DebitNote, 4=Refund |
| FinanceDocumentType | smallint | Hayir | - | Enum: 0=GoodsReceiptInvoice, 1=SaleIncome, 2=SaleRefund, 3=ConsignmentSale, 4=ManualEntry |
| DocumentId | Guid | Evet | - | Belge Id |
| DocumentNumber | varchar(50) | Evet | - | Belge numarasi |
| Debit | decimal(18,4) | Hayir | 0 | Borc |
| Credit | decimal(18,4) | Hayir | 0 | Alacak |
| RunningBalance | decimal(18,4) | Hayir | - | Islem sonrasi bakiye |
| Notes | text | Evet | - | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `current_account_transactions`
**PK**: `Id`
**FK**: `AccountId` -> `current_accounts.Id`
**Indeksler**: `IX_current_account_transactions_AccountId`, `IX_current_account_transactions_TransactionDate`

---

### 14.3 CashTransaction

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| StoreId | Guid | Hayir | - | FK -> stores.Id |
| CashSessionId | Guid | Evet | - | FK -> cash_sessions.Id |
| TransactionDate | timestamptz | Hayir | - | Islem tarihi |
| Type | smallint | Hayir | - | Enum: 0=SaleIncome, 1=SaleRefund, 2=Expense, 3=OpeningBalance, 4=ClosingAdjustment |
| Amount | decimal(18,4) | Hayir | - | Tutar |
| Reference | varchar(100) | Evet | - | Referans |
| Notes | text | Evet | - | |
| SaleId | Guid | Evet | - | FK -> sales.Id |
| SaleReturnId | Guid | Evet | - | FK -> sale_returns.Id |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `cash_transactions`
**PK**: `Id`
**FK**: `StoreId` -> `stores.Id`, `CashSessionId` -> `cash_sessions.Id`, `SaleId` -> `sales.Id`, `SaleReturnId` -> `sale_returns.Id`
**Indeksler**: `IX_cash_transactions_StoreId`, `IX_cash_transactions_CashSessionId`, `IX_cash_transactions_TransactionDate`

---

### 14.4 BankAccount

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Name | varchar(200) | Hayir | - | Hesap adi |
| BankName | varchar(100) | Hayir | - | Banka adi |
| IBAN | varchar(34) | Hayir | - | IBAN |
| Currency | varchar(3) | Hayir | 'TRY' | Para birimi |
| Balance | decimal(18,4) | Hayir | 0 | Bakiye |
| IsActive | bool | Hayir | true | |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `bank_accounts`
**PK**: `Id`
**Unique**: `IBAN`

---

### 14.5 BankTransaction

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| BankAccountId | Guid | Hayir | - | FK -> bank_accounts.Id |
| TransactionDate | timestamptz | Hayir | - | Islem tarihi |
| Type | smallint | Hayir | - | Enum: 0=Incoming, 1=Outgoing, 2=Transfer |
| Amount | decimal(18,4) | Hayir | - | Tutar |
| Reference | varchar(100) | Evet | - | Referans |
| Description | text | Evet | - | Aciklama |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |

**Tablo adi**: `bank_transactions`
**PK**: `Id`
**FK**: `BankAccountId` -> `bank_accounts.Id`
**Indeksler**: `IX_bank_transactions_BankAccountId`, `IX_bank_transactions_TransactionDate`

---

## 15. Integration Modulu

### 15.1 OutboxMessage

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| EventType | varchar(200) | Hayir | - | Event tipi |
| Payload | jsonb | Hayir | - | Event verisi |
| CreatedAt | timestamptz | Hayir | now() | |
| ProcessedAt | timestamptz | Evet | - | Isleme zamani |
| RetryCount | int | Hayir | 0 | Deneme sayisi |
| LastError | text | Evet | - | Son hata |
| Status | smallint | Hayir | 0 | Enum: 0=Pending, 1=Processing, 2=Completed, 3=Failed |

**Tablo adi**: `outbox_messages`
**PK**: `Id`
**Indeksler**: `IX_outbox_messages_Status_CreatedAt`

---

### 15.2 IntegrationLog

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Direction | smallint | Hayir | - | Enum: 0=Inbound, 1=Outbound |
| Endpoint | varchar(500) | Hayir | - | Hedef endpoint |
| Method | varchar(10) | Hayir | - | HTTP method |
| RequestBody | text | Evet | - | Istek govdesi |
| ResponseBody | text | Evet | - | Yanit govdesi |
| StatusCode | int | Evet | - | HTTP durum kodu |
| Duration | int | Evet | - | Sure (ms) |
| CorrelationId | varchar(50) | Evet | - | Korelasyon Id |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `integration_logs`
**PK**: `Id`
**Indeksler**: `IX_integration_logs_CreatedAt`, `IX_integration_logs_CorrelationId`

---

### 15.3 WebhookDelivery

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| WebhookUrl | varchar(500) | Hayir | - | Hedef URL |
| EventType | varchar(200) | Hayir | - | Event tipi |
| Payload | jsonb | Hayir | - | Gonderi verisi |
| StatusCode | int | Evet | - | Yanit kodu |
| Attempts | int | Hayir | 0 | Deneme sayisi |
| LastAttemptAt | timestamptz | Evet | - | Son deneme |
| NextRetryAt | timestamptz | Evet | - | Sonraki deneme |
| Status | smallint | Hayir | 0 | Enum: 0=Pending, 1=Delivered, 2=Failed |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `webhook_deliveries`
**PK**: `Id`
**Indeksler**: `IX_webhook_deliveries_Status`, `IX_webhook_deliveries_EventType`

---

## 16. System/Audit Modulu

### 16.1 AuditLog

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| EntityName | varchar(100) | Hayir | - | Entity adi |
| EntityId | varchar(50) | Hayir | - | Entity Id |
| Action | varchar(20) | Hayir | - | Create / Update / Delete |
| OldValues | jsonb | Evet | - | Eski degerler |
| NewValues | jsonb | Evet | - | Yeni degerler |
| UserId | Guid | Evet | - | Islem yapan |
| Timestamp | timestamptz | Hayir | - | Zaman |
| IpAddress | varchar(50) | Evet | - | IP adresi |
| CorrelationId | varchar(50) | Evet | - | Korelasyon Id |

**Tablo adi**: `audit_logs`
**PK**: `Id`
**Indeksler**: `IX_audit_logs_EntityName_EntityId`, `IX_audit_logs_UserId`, `IX_audit_logs_Timestamp`

---

### 16.2 Notification

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| UserId | Guid | Hayir | - | FK -> users.Id |
| Title | varchar(200) | Hayir | - | Baslik |
| Message | varchar(500) | Hayir | - | Mesaj |
| NotificationType | smallint | Hayir | - | Enum: 0=StockAlert, 1=PurchaseApproval, 2=TransferPending, 3=ExpiryWarning, 4=ReorderSuggestion, 5=DiscrepancyOpen, 6=SystemMessage |
| Severity | smallint | Hayir | 0 | Enum: 0=Info, 1=Warning, 2=Critical |
| ReferenceEntity | varchar(100) | Evet | - | Referans entity adi |
| ReferenceId | Guid | Evet | - | Referans entity Id |
| IsRead | bool | Hayir | false | Okundu mu |
| ReadAt | timestamptz | Evet | - | Okunma zamani |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `notifications`
**PK**: `Id`
**FK**: `UserId` -> `users.Id`
**Indeksler**: `IX_notifications_UserId_IsRead`, `IX_notifications_CreatedAt`

---

### 16.3 NotificationPreference

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| UserId | Guid | Hayir | - | FK -> users.Id |
| NotificationType | smallint | Hayir | - | Bildirim tipi |
| IsEnabled | bool | Hayir | true | Aktif mi |
| EmailEnabled | bool | Hayir | false | E-posta bildirim |
| PushEnabled | bool | Hayir | true | Push bildirim |
| CreatedAt | timestamptz | Hayir | now() | |
| UpdatedAt | timestamptz | Evet | - | |

**Tablo adi**: `notification_preferences`
**PK**: `Id`
**Unique**: Composite (UserId, NotificationType)
**FK**: `UserId` -> `users.Id`

---

### 16.4 BackgroundJob

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| JobName | varchar(200) | Hayir | - | Is adi |
| Description | varchar(500) | Evet | - | Aciklama |
| Status | smallint | Hayir | 0 | Enum: 0=Pending, 1=Running, 2=Completed, 3=Failed |
| StartedAt | timestamptz | Evet | - | Baslatma zamani |
| CompletedAt | timestamptz | Evet | - | Tamamlanma zamani |
| ErrorMessage | text | Evet | - | Hata mesaji |
| CronExpression | varchar(50) | Evet | - | Cron ifadesi |
| LastRunAt | timestamptz | Evet | - | Son calisma |
| NextRunAt | timestamptz | Evet | - | Sonraki calisma |
| CreatedAt | timestamptz | Hayir | now() | |
| UpdatedAt | timestamptz | Evet | - | |

**Tablo adi**: `background_jobs`
**PK**: `Id`
**Unique**: `JobName`

---

### 16.5 SystemSetting

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Key | varchar(100) | Hayir | - | Ayar anahtari |
| Value | text | Hayir | - | Ayar degeri |
| Description | varchar(500) | Evet | - | Aciklama |
| DataType | smallint | Hayir | - | Enum: 0=String, 1=Int, 2=Decimal, 3=Bool, 4=Json |
| IsPublic | bool | Hayir | false | Frontend'e acilab |
| Category | smallint | Hayir | - | Enum: 0=General, 1=Inventory, 2=Sales, 3=Procurement, 4=Pricing, 5=Finance |
| CreatedAt | timestamptz | Hayir | now() | |
| CreatedBy | Guid | Hayir | - | |
| UpdatedAt | timestamptz | Evet | - | |
| UpdatedBy | Guid | Evet | - | |

**Tablo adi**: `system_settings`
**PK**: `Id`
**Unique**: `Key`

---

### 16.6 Currency

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| Code | varchar(3) | Hayir | - | Para birimi kodu (TRY, USD, EUR) |
| Name | varchar(50) | Hayir | - | Ad |
| Symbol | varchar(5) | Hayir | - | Sembol |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `currencies`
**PK**: `Id`
**Unique**: `Code`

---

### 16.7 ExchangeRate

| Alan | Tip | Nullable | Default | Aciklama |
|------|-----|----------|---------|----------|
| Id | Guid | Hayir | newid() | PK |
| CurrencyCode | varchar(3) | Hayir | - | Para birimi kodu |
| Rate | decimal(18,6) | Hayir | - | Kur degeri |
| EffectiveDate | date | Hayir | - | Gecerlilik tarihi |
| CreatedAt | timestamptz | Hayir | now() | |

**Tablo adi**: `exchange_rates`
**PK**: `Id`
**Unique**: Composite (CurrencyCode, EffectiveDate)

---

## 17. ER Diagram Aciklamasi

Asagidaki metin bazli diagram, modullerin ana entity'leri ve aralarindaki iliskileri gostermektedir.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              IDENTITY                                        │
│  User ─┬── UserRole ──── Role ─── RolePermission ──── Permission            │
│        ├── RefreshToken                                                      │
│        ├── UserStoreScope ─────────────────────────┐                        │
│        └── UserWarehouseScope ──────────────┐      │                        │
└──────────────────────────────────────────────│──────│────────────────────────┘
                                               │      │
┌──────────────────────────────────────────────│──────│────────────────────────┐
│                           WAREHOUSE          │      │        STORE           │
│  Warehouse ── WarehouseZone ── WarehouseLocation   Store ── StoreRegister   │
│       ▲                    ▲                │      │  │      ── StoreSection │
│       │                    │                ▼      ▼  │      ── FiscalDevice │
└───────│────────────────────│──────────────────────────│──────────────────────┘
        │                    │                          │
┌───────│────────────────────│──────────────────────────│──────────────────────┐
│       │              CATALOG                          │                       │
│  Category (self-ref)                                  │                       │
│  Brand                                                │                       │
│  ProductUnit                                          │                       │
│  ProductTaxProfile                                    │                       │
│       │                                               │                       │
│  Product ─┬── ProductStockPolicy (1:1)               │                       │
│           ├── ProductBarcode                          │                       │
│           ├── ProductUnitConversion                   │                       │
│           ├── ProductSupplier ──────────────── Supplier                      │
│           ├── ProductVariant ── ProductVariantValue   │                       │
│           │                  ── ProductVariantBarcode │                       │
│           ├── ProductBundle ── ProductBundleLine      │                       │
│           ├── ProductStorageRule                      │                       │
│           ├── ProductTagMapping ── ProductTag         │                       │
│           └── ProductImage                           │                       │
└───────────────────────────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│             INVENTORY                                 │                       │
│  InventoryMovement ── InventoryMovementLine          │                       │
│  InventoryBalance (Product x Location x Variant x Lot)                      │
│  InventoryCostHistory                                │                       │
│  InventoryFIFOLayer                                  │                       │
│  InventoryLot                                        │                       │
│  InventoryReservation                                │                       │
│  InventorySnapshot                                   │                       │
│  InventoryTransit                                    │                       │
│  InternalTransfer ── InternalTransferLine            │                       │
│  StockAlert                                          │                       │
│  ReorderSuggestion                                   │                       │
│  ConsignmentStock ── ConsignmentStockMovement        │                       │
└───────────────────────────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│            PROCUREMENT                                │                       │
│  PurchaseRequest ── PurchaseRequestLine              │                       │
│  RequestForQuotation ── RFQLine                      │                       │
│                      ── RFQSupplier ── QuotationResponse ── QuotationResponseLine
│  QuotationEvaluation ── QuotationEvaluationLine      │                       │
│  PurchaseContract ── PurchaseContractLine             │                       │
│  PurchaseOrder ── PurchaseOrderLine                  │                       │
│  GoodsReceipt ── GoodsReceiptLine                    │                       │
│               ── SupplierInvoiceReference             │                       │
└───────────────────────────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│              TRANSFER                                 │                       │
│  StoreRequisition ── StoreRequisitionLine            │                       │
│  TransferOrder ── TransferOrderLine                  │                       │
│  TransferShipment ── TransferShipmentLine            │                       │
│  Waybill ── WaybillLine                              │                       │
│  TransferReceipt ── TransferReceiptLine              │                       │
│  TransferDiscrepancy ── TransferDiscrepancyLine ── TransferDiscrepancyAction│
└───────────────────────────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│              SALES / POS                              │                       │
│  CashSession (Store x Register)                      │                       │
│  Sale ── SaleItem ── SaleItemBundleDetail            │                       │
│       ── Payment ── PaymentTransaction               │                       │
│  SaleReturn ── SaleReturnItem                        │                       │
│  FiscalReceipt                                       │                       │
│  FiscalZReport                                       │                       │
└───────────────────│───────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│              CUSTOMER                                 │                       │
│  Customer ── CustomerAddress                         │                       │
│  CardCategory                                        │                       │
│  Card ── CardTransaction                             │                       │
│       ── CardLoadRequest                             │                       │
└───────────────────│───────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│              PRICING                                  │                       │
│  PriceList ── PriceListItem                          │                       │
│  StorePriceOverride                                  │                       │
│  PriceChangeLog                                      │                       │
│  Promotion ── PromotionRule                          │                       │
│            ── PromotionUsage                          │                       │
└───────────────────│───────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│  COUNTING         │          WASTE                    │      FINANCE         │
│  InventoryCount   │    WasteRecord                   │  CurrentAccount      │
│  InventoryCountLine│   WasteRecordLine               │  CurrentAccountTrx   │
│                   │                                   │  CashTransaction     │
│                   │                                   │  BankAccount         │
│                   │                                   │  BankTransaction     │
└───────────────────│───────────────────────────────────│──────────────────────┘
                    │                                   │
┌───────────────────│───────────────────────────────────│──────────────────────┐
│  INTEGRATION      │           SYSTEM / AUDIT          │                       │
│  OutboxMessage    │    AuditLog                      │                       │
│  IntegrationLog   │    Notification                  │                       │
│  WebhookDelivery  │    NotificationPreference        │                       │
│                   │    BackgroundJob                  │                       │
│                   │    SystemSetting                  │                       │
│                   │    Currency, ExchangeRate         │                       │
└───────────────────────────────────────────────────────────────────────────────┘
```

### Anahtar Iliskiler Ozeti

| Kaynak | Hedef | Iliski Tipi | Aciklama |
|--------|-------|-------------|----------|
| User | Role | N-N (UserRole) | Kullanici rolleri |
| Role | Permission | N-N (RolePermission) | Rol yetkileri |
| User | Store | N-N (UserStoreScope) | Magaza erisim kapsamlari |
| User | Warehouse | N-N (UserWarehouseScope) | Depo erisim kapsamlari |
| Product | Category | N-1 | Urun kategorisi |
| Product | Brand | N-1 | Urun markasi |
| Product | ProductStockPolicy | 1-1 | Stok politikasi |
| Product | ProductBarcode | 1-N | Barkodlar |
| Product | ProductVariant | 1-N | Varyantlar |
| Product | Supplier | N-N (ProductSupplier) | Urun tedarikcileri |
| Product | ProductTag | N-N (ProductTagMapping) | Urun etiketleri |
| ProductVariant | ProductVariantAttribute | N-N (ProductVariantValue) | Varyant nitelikleri |
| Warehouse | WarehouseZone | 1-N | Depo bolgeleri |
| WarehouseZone | WarehouseLocation | 1-N | Lokasyonlar |
| Store | StoreRegister | 1-N | Kasalar |
| Store | FiscalDevice | 1-N | OKC cihazlar |
| Customer | Card | 1-N | Musteri kartlari |
| Card | CardTransaction | 1-N | Kart hareketleri |
| InventoryMovement | InventoryMovementLine | 1-N | Hareket kalemleri |
| PurchaseOrder | PurchaseOrderLine | 1-N | Siparis kalemleri |
| PurchaseOrder | GoodsReceipt | 1-N | Mal kabuller |
| TransferOrder | TransferShipment | 1-N | Sevkiyatlar |
| TransferShipment | TransferReceipt | 1-N | Teslim almalar |
| TransferShipment | Waybill | 1-1 | Irsaliye |
| Sale | SaleItem | 1-N | Satis kalemleri |
| Sale | Payment | 1-N | Odemeler |
| Sale | SaleReturn | 1-N | Iadeler |
| PriceList | PriceListItem | 1-N | Fiyat kalemleri |
| Promotion | PromotionRule | 1-N | Promosyon kurallari |
| CurrentAccount | CurrentAccountTransaction | 1-N | Cari hareketler |
| BankAccount | BankTransaction | 1-N | Banka hareketleri |

---

## 18. Seed Data

### 18.1 Roller (IsSystem = true)

| Rol Adi | Aciklama |
|---------|----------|
| Admin | Sistem yoneticisi - tum yetkiler |
| WarehouseManager | Depo yoneticisi |
| StoreManager | Magaza muduru |
| Cashier | Kasiyer |
| Purchaser | Satin alma sorumlusu |
| Accountant | Muhasebeci |

### 18.2 Yetkiler (Permissions)

| Modul | Yetki Kodu | Aciklama |
|-------|-----------|----------|
| Identity | Identity.Users.View | Kullanici goruntuleleme |
| Identity | Identity.Users.Create | Kullanici olusturma |
| Identity | Identity.Users.Update | Kullanici guncelleme |
| Identity | Identity.Users.Delete | Kullanici silme |
| Identity | Identity.Roles.Manage | Rol yonetimi |
| Catalog | Catalog.Products.View | Urun goruntuleleme |
| Catalog | Catalog.Products.Create | Urun olusturma |
| Catalog | Catalog.Products.Update | Urun guncelleme |
| Catalog | Catalog.Products.Delete | Urun silme |
| Catalog | Catalog.Categories.Manage | Kategori yonetimi |
| Catalog | Catalog.Brands.Manage | Marka yonetimi |
| Customer | Customer.View | Musteri goruntuleleme |
| Customer | Customer.Create | Musteri olusturma |
| Customer | Customer.Update | Musteri guncelleme |
| Customer | Customer.LoadCard | Kart bakiye yukleme |
| Customer | Customer.ManageCards | Kart yonetimi |
| Supplier | Supplier.View | Tedarikci goruntuleleme |
| Supplier | Supplier.Create | Tedarikci olusturma |
| Supplier | Supplier.Update | Tedarikci guncelleme |
| Warehouse | Warehouse.View | Depo goruntuleleme |
| Warehouse | Warehouse.Manage | Depo yonetimi |
| Store | Store.View | Magaza goruntuleleme |
| Store | Store.Manage | Magaza yonetimi |
| Inventory | Inventory.View | Stok goruntuleleme |
| Inventory | Inventory.ManualAdjustment | Manuel stok duzeltme |
| Inventory | Inventory.OpeningStock | Acilis fisi |
| Inventory | Inventory.InternalTransfer | Depo ici transfer |
| Inventory | Inventory.Consignment | Konsiye stok yonetimi |
| Procurement | Procurement.Requests.View | Talep goruntuleleme |
| Procurement | Procurement.Requests.Create | Talep olusturma |
| Procurement | Procurement.ApproveRequest | Talep onaylama |
| Procurement | Procurement.RFQ.Manage | Teklif yonetimi |
| Procurement | Procurement.Contracts.Manage | Sozlesme yonetimi |
| Procurement | Procurement.PO.Create | PO olusturma |
| Procurement | Procurement.ApprovePO | PO onaylama |
| Procurement | Procurement.GoodsReceipt | Mal kabul |
| Transfer | Transfer.Requisitions.View | Talep goruntuleleme |
| Transfer | Transfer.Requisitions.Create | Talep olusturma |
| Transfer | Transfer.ApproveRequisition | Talep onaylama |
| Transfer | Transfer.Orders.Manage | Transfer emri yonetimi |
| Transfer | Transfer.Shipment | Sevkiyat |
| Transfer | Transfer.Receipt | Teslim alma |
| Transfer | Transfer.Discrepancy.Manage | Tutarsizlik yonetimi |
| Sales | Sales.CreateSale | Satis yapma |
| Sales | Sales.CancelSale | Satis iptal |
| Sales | Sales.CreateReturn | Iade yapma |
| Sales | Sales.OpenSession | Kasa oturumu acma |
| Sales | Sales.CloseSession | Kasa oturumu kapatma |
| Sales | Sales.ApplyManualDiscount | Manuel indirim |
| Sales | Sales.ViewReports | Satis raporlari |
| Pricing | Pricing.PriceLists.Manage | Fiyat listesi yonetimi |
| Pricing | Pricing.StoreOverride | Magaza fiyat override |
| Pricing | Pricing.Promotions.Manage | Promosyon yonetimi |
| Pricing | Pricing.ApprovePromotion | Promosyon onaylama |
| Counting | Counting.Create | Sayim olusturma |
| Counting | Counting.Execute | Sayim yapma |
| Counting | Counting.Approve | Sayim onaylama |
| Waste | Waste.Create | Fire kaydi olusturma |
| Waste | Waste.Approve | Fire onaylama |
| Waste | Waste.Post | Fire kaydetme (stok dusumu) |
| Finance | Finance.CurrentAccounts.View | Cari hesap goruntuleleme |
| Finance | Finance.CurrentAccounts.Manage | Cari hesap yonetimi |
| Finance | Finance.CashTransactions | Kasa islemleri |
| Finance | Finance.BankAccounts.Manage | Banka hesap yonetimi |
| Reporting | Reporting.Sales | Satis raporlari |
| Reporting | Reporting.Inventory | Stok raporlari |
| Reporting | Reporting.Finance | Finans raporlari |
| Reporting | Reporting.Dashboard | Dashboard |
| System | System.Settings.Manage | Sistem ayarlari |
| System | System.AuditLogs.View | Denetim loglarini goruntuleme |
| System | System.BackgroundJobs.Manage | Arka plan is yonetimi |

### 18.3 Varsayilan Sistem Ayarlari (SystemSetting)

| Anahtar | Deger | Tip | Kategori | Aciklama |
|---------|-------|-----|----------|----------|
| Procurement.ReceiptTolerancePercent | 10 | Decimal | Procurement | Mal kabul tolerans % |
| Inventory.NegativeStockDefault | false | Bool | Inventory | Varsayilan negatif stok izni |
| Inventory.DefaultCostingMethod | WeightedAverage | String | Inventory | Varsayilan maliyet metodu |
| Inventory.TransitAlertDays | 7 | Int | Inventory | Transit stok alarm esigi (gun) |
| Inventory.SlowMovingDays | 90 | Int | Inventory | Hareketsiz stok esigi (gun) |
| Inventory.SnapshotEnabled | true | Bool | Inventory | Gunluk snapshot aktif mi |
| Sales.LoyaltyPointRate | 0.01 | Decimal | Sales | Sadakat puan kazanma orani |
| Sales.LoyaltyPointValue | 0.10 | Decimal | Sales | 1 puan = TRY degeri |
| Waste.ApprovalThreshold | 500 | Decimal | Pricing | Fire onay esigi (TRY) |
| Pricing.ManualDiscountMaxPercent | 15 | Decimal | Pricing | Manuel indirim max % |
| System.OpeningStockEnabled | false | Bool | General | Acilis fisi aktif mi |
| System.DefaultCurrency | TRY | String | General | Varsayilan para birimi |

### 18.4 Varsayilan Birimler (ProductUnit)

| Birim Adi | Sembol | Ondalikli |
|-----------|--------|-----------|
| Adet | ad | Hayir |
| Kilogram | kg | Evet |
| Gram | gr | Evet |
| Litre | lt | Evet |
| Paket | pkt | Hayir |
| Koli | koli | Hayir |
| Metre | m | Evet |

### 18.5 Varsayilan Vergi Profilleri (ProductTaxProfile)

| Profil Adi | Vergi Orani (%) |
|-----------|----------------|
| KDV %1 | 1.00 |
| KDV %10 | 10.00 |
| KDV %20 | 20.00 |
| KDV Muaf | 0.00 |

### 18.6 Varsayilan Para Birimleri (Currency)

| Kod | Ad | Sembol |
|-----|----|--------|
| TRY | Turk Lirasi | TL |
| USD | Amerikan Dolari | $ |
| EUR | Euro | E |

### 18.7 Varsayilan Kullanici

| E-posta | Rol | Aciklama |
|---------|-----|----------|
| admin@erp.local | Admin | Sistem yoneticisi (ilk kurulum) |

### 18.8 Varsayilan Arka Plan Isler (BackgroundJob)

| Is Adi | Cron | Aciklama |
|--------|------|----------|
| StockAlertJob | 0 */1 * * * | Her saat stok alarm kontrolu |
| ExpiryCheckJob | 0 2 * * * | Her gun 02:00 SKT kontrolu |
| ReorderSuggestionJob | 0 3 * * * | Her gun 03:00 yenileme onerisi |
| InventorySnapshotJob | 0 1 * * * | Her gun 01:00 stok snapshot |
| ContractExpiryJob | 0 4 * * * | Her gun 04:00 sozlesme suresi kontrolu |
| PromotionExpiryJob | 0 0 * * * | Her gun 00:00 promosyon suresi kontrolu |
| CardExpiryJob | 0 5 * * * | Her gun 05:00 kart suresi kontrolu |
| OutboxProcessorJob | */30 * * * * * | Her 30 saniye outbox isleme |
| ExpiredReservationJob | 0 */15 * * * | Her 15 dakika suresi dolan rezervasyonlari serbest birak |

---

**Toplam Entity Sayisi**: 95
**Toplam Tablo Sayisi**: 95

**Modul bazli dagılım**:
- Identity: 8 tablo
- Catalog: 16 tablo
- Customer: 6 tablo
- Supplier: 4 tablo
- Warehouse: 3 tablo
- Store: 4 tablo
- Inventory: 15 tablo
- Procurement: 16 tablo
- Transfer: 13 tablo
- Sales/POS: 10 tablo
- Pricing: 7 tablo
- Counting: 2 tablo
- Waste: 2 tablo
- Finance: 5 tablo
- Integration: 3 tablo
- System/Audit: 7 tablo
