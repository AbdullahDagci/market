# API Sözleşmesi (API Contract)

Perakende ERP + POS Sistemi — REST API Dokümantasyonu

---

## GENEL KURALLAR

### Base URL

```
https://api.market.com/api/v1/
```

Tüm endpoint'ler bu base URL üzerine inşa edilir.

### Authentication

API, JWT (JSON Web Token) tabanlı kimlik doğrulama kullanır.

```
Authorization: Bearer <jwt_token>
```

- Token, `/api/v1/auth/login` endpoint'inden alınır.
- Access token süresi: 15 dakika.
- Refresh token süresi: 7 gün.
- Her istekte `Authorization` header'ı zorunludur (login ve refresh hariç).

### Response Format

Tüm API yanıtları aşağıdaki standart formattadır:

```json
{
  "success": true,
  "data": { },
  "errors": [],
  "meta": {
    "timestamp": "2026-03-25T10:30:00Z",
    "requestId": "req_abc123"
  }
}
```

| Alan | Tip | Açıklama |
|------|-----|----------|
| success | boolean | İşlem başarılı mı? |
| data | object/array/null | Yanıt verisi |
| errors | array | Hata listesi (başarılı isteklerde boş dizi) |
| meta | object | Ek bilgiler (timestamp, requestId, sayfalama vb.) |

### Sayfalama (Pagination)

Listeleme endpoint'leri sayfalama destekler.

**Request Parametreleri (Query String):**

| Parametre | Tip | Varsayılan | Açıklama |
|-----------|-----|------------|----------|
| pageNumber | int | 1 | Sayfa numarası |
| pageSize | int | 20 | Sayfa başına kayıt (max: 100) |
| sortBy | string | "id" | Sıralama alanı |
| sortDir | string | "asc" | Sıralama yönü (asc/desc) |

**Response Meta:**

```json
{
  "meta": {
    "pagination": {
      "pageNumber": 1,
      "pageSize": 20,
      "totalCount": 150,
      "totalPages": 8,
      "hasNext": true,
      "hasPrevious": false
    }
  }
}
```

### Hata Formatı — ProblemDetails (RFC 7807)

Hata yanıtları RFC 7807 standardına uygun ProblemDetails formatındadır:

```json
{
  "success": false,
  "data": null,
  "errors": [
    {
      "type": "https://api.market.com/errors/validation",
      "title": "Doğrulama Hatası",
      "status": 400,
      "detail": "Ürün adı boş olamaz.",
      "instance": "/api/v1/products",
      "extensions": {
        "field": "name",
        "code": "REQUIRED_FIELD"
      }
    }
  ],
  "meta": {
    "timestamp": "2026-03-25T10:30:00Z",
    "requestId": "req_abc123"
  }
}
```

### HTTP Status Kodları

| Kod | Anlamı | Kullanım |
|-----|--------|----------|
| 200 | OK | Başarılı GET, PUT, PATCH |
| 201 | Created | Başarılı POST (yeni kayıt) |
| 204 | No Content | Başarılı DELETE |
| 400 | Bad Request | Validasyon hatası, geçersiz istek |
| 401 | Unauthorized | Token yok veya geçersiz |
| 403 | Forbidden | Yetki yetersiz |
| 404 | Not Found | Kayıt bulunamadı |
| 409 | Conflict | Çakışma (duplicate vb.) |
| 422 | Unprocessable Entity | İş kuralı ihlali |
| 429 | Too Many Requests | Rate limit aşıldı |
| 500 | Internal Server Error | Sunucu hatası |

### Ortak Header'lar

| Header | Zorunlu | Açıklama |
|--------|---------|----------|
| Authorization | Evet* | Bearer JWT token (*login hariç) |
| Content-Type | Evet | application/json |
| Accept | Evet | application/json |
| X-Store-Id | Hayır | POS istekleri için mağaza ID |
| X-Register-Id | Hayır | POS istekleri için kasa ID |
| Accept-Language | Hayır | Dil tercihi (tr, en) |

---

## MODÜL BAZLI ENDPOINT LİSTESİ

---

### 1. Auth Modülü

**Base Path:** `/api/v1/auth`

#### POST /api/v1/auth/login

Sisteme giriş yapar, JWT token döner.

- **Yetki:** Herkese açık

**Request Body:**
```json
{
  "email": "kasiyer@market.com",
  "password": "Sifre123!",
  "storeId": "store_01",
  "registerId": "register_01"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| email | string | Evet | Kullanıcı e-posta adresi |
| password | string | Evet | Şifre |
| storeId | string | Hayır | POS girişi için mağaza ID |
| registerId | string | Hayır | POS girişi için kasa ID |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "rt_abc123def456",
    "expiresIn": 3600,
    "user": {
      "id": "usr_001",
      "email": "kasiyer@market.com",
      "fullName": "Ahmet Yılmaz",
      "role": "Kasiyer",
      "permissions": ["pos.sell", "pos.return"],
      "storeId": "store_01"
    }
  },
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/auth/refresh

Token yeniler.

- **Yetki:** Herkese açık (geçerli refresh token gerekli)

**Request Body:**
```json
{
  "refreshToken": "rt_abc123def456"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "rt_new789ghi012",
    "expiresIn": 3600
  },
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/auth/logout

Oturumu sonlandırır, token'ları geçersiz kılar.

- **Yetki:** Giriş yapmış kullanıcı

**Request Body:**
```json
{
  "refreshToken": "rt_abc123def456"
}
```

**Response (204):** No Content

#### GET /api/v1/auth/me

Giriş yapan kullanıcının bilgilerini döner.

- **Yetki:** Giriş yapmış kullanıcı

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "usr_001",
    "email": "kasiyer@market.com",
    "fullName": "Ahmet Yılmaz",
    "phone": "05551234567",
    "role": {
      "id": "role_kasiyer",
      "name": "Kasiyer"
    },
    "permissions": ["pos.sell", "pos.return", "pos.park"],
    "store": {
      "id": "store_01",
      "name": "Mağaza 1"
    }
  },
  "errors": [],
  "meta": {}
}
```

---

### 2. Users Modülü

**Base Path:** `/api/v1/users`

#### GET /api/v1/users

Kullanıcı listesi döner.

- **Yetki:** `users.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Ad, e-posta ile arama |
| roleId | string | Rol filtresi |
| storeId | string | Mağaza filtresi |
| isActive | boolean | Durum filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "usr_001",
      "email": "ahmet@market.com",
      "fullName": "Ahmet Yılmaz",
      "phone": "05551234567",
      "role": { "id": "role_kasiyer", "name": "Kasiyer" },
      "store": { "id": "store_01", "name": "Mağaza 1" },
      "isActive": true,
      "createdAt": "2026-01-15T08:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 45, "pageNumber": 1, "pageSize": 20, "totalPages": 3 } }
}
```

#### POST /api/v1/users

Yeni kullanıcı oluşturur.

- **Yetki:** `users.create`

**Request Body:**
```json
{
  "email": "yeni@market.com",
  "fullName": "Yeni Kullanıcı",
  "phone": "05559876543",
  "password": "GeciciSifre123!",
  "roleId": "role_kasiyer",
  "storeId": "store_01",
  "pin": "1234"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "usr_046",
    "email": "yeni@market.com",
    "fullName": "Yeni Kullanıcı",
    "role": { "id": "role_kasiyer", "name": "Kasiyer" },
    "isActive": true,
    "createdAt": "2026-03-25T10:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

#### GET /api/v1/users/{id}

Kullanıcı detayı döner.

- **Yetki:** `users.view`

**Response (200):** Tek kullanıcı nesnesi (liste yanıtındaki formatta, ek detaylarla)

#### PUT /api/v1/users/{id}

Kullanıcı bilgilerini günceller.

- **Yetki:** `users.edit`

**Request Body:** POST ile aynı alanlar (password opsiyonel)

**Response (200):** Güncellenmiş kullanıcı nesnesi

#### DELETE /api/v1/users/{id}

Kullanıcıyı pasife çeker (soft delete).

- **Yetki:** `users.delete`

**Response (204):** No Content

#### PUT /api/v1/users/{id}/role

Kullanıcıya rol atar.

- **Yetki:** `users.assign_role`

**Request Body:**
```json
{
  "roleId": "role_magaza_muduru"
}
```

**Response (200):** Güncellenmiş kullanıcı nesnesi

---

### 3. Roles Modülü

**Base Path:** `/api/v1/roles`

#### GET /api/v1/roles

Rol listesi döner.

- **Yetki:** `roles.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "role_admin",
      "name": "Sistem Yöneticisi",
      "description": "Tüm yetkilere sahip",
      "userCount": 2,
      "isSystem": true,
      "permissions": ["*"]
    },
    {
      "id": "role_kasiyer",
      "name": "Kasiyer",
      "description": "POS satış yetkileri",
      "userCount": 24,
      "isSystem": true,
      "permissions": ["pos.sell", "pos.return", "pos.park"]
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/roles

Yeni rol oluşturur.

- **Yetki:** `roles.create`

**Request Body:**
```json
{
  "name": "Kıdemli Kasiyer",
  "description": "İndirim yetkisi olan kasiyer",
  "permissions": ["pos.sell", "pos.return", "pos.park", "pos.discount"]
}
```

**Response (201):** Oluşturulan rol nesnesi

#### PUT /api/v1/roles/{id}

Rol bilgilerini günceller.

- **Yetki:** `roles.edit`

**Response (200):** Güncellenmiş rol nesnesi

#### DELETE /api/v1/roles/{id}

Rolü siler (kullanıcı atanmışsa hata döner).

- **Yetki:** `roles.delete`

**Response (204):** No Content

#### PUT /api/v1/roles/{id}/permissions

Role yetki atar.

- **Yetki:** `roles.assign_permissions`

**Request Body:**
```json
{
  "permissions": ["pos.sell", "pos.return", "pos.park", "pos.discount", "pos.manual_price"]
}
```

**Response (200):** Güncellenmiş rol nesnesi

---

### 4. Delegations (Vekalet) Modülü

**Base Path:** `/api/v1/delegations`

Kullanıcılar arasında yetki devri (vekalet) işlemlerini yönetir. Belirli roller geçici olarak bir kullanıcıdan başka bir kullanıcıya devredilebilir.

#### POST /api/v1/delegations

Yeni vekalet oluşturur.

- **Yetki:** `delegations.create`

**Request Body:**
```json
{
  "delegatorUserId": "usr_001",
  "delegateUserId": "usr_010",
  "roleIds": ["role_magaza_muduru", "role_satin_alma"],
  "startDate": "2026-04-10T00:00:00Z",
  "endDate": "2026-04-20T23:59:59Z",
  "reason": "Yıllık izin — 10-20 Nisan arası"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| delegatorUserId | string | Evet | Vekalet veren kullanıcı ID |
| delegateUserId | string | Evet | Vekalet alan kullanıcı ID |
| roleIds | array | Evet | Devredilen rol ID listesi |
| startDate | datetime | Evet | Vekalet başlangıç tarihi |
| endDate | datetime | Evet | Vekalet bitiş tarihi |
| reason | string | Evet | Vekalet nedeni |

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "dlg_001",
    "delegator": { "id": "usr_001", "fullName": "Ahmet Yılmaz", "email": "ahmet@market.com" },
    "delegate": { "id": "usr_010", "fullName": "Fatma Şahin", "email": "fatma@market.com" },
    "roles": [
      { "id": "role_magaza_muduru", "name": "Mağaza Müdürü" },
      { "id": "role_satin_alma", "name": "Satın Alma Sorumlusu" }
    ],
    "startDate": "2026-04-10T00:00:00Z",
    "endDate": "2026-04-20T23:59:59Z",
    "reason": "Yıllık izin — 10-20 Nisan arası",
    "status": "pending",
    "createdAt": "2026-04-06T10:00:00Z",
    "createdBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" }
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 400 | INVALID_DATE_RANGE | Başlangıç tarihi bitiş tarihinden sonra olamaz |
| 400 | REQUIRED_FIELD | Zorunlu alan eksik |
| 404 | USER_NOT_FOUND | Kullanıcı bulunamadı |
| 404 | ROLE_NOT_FOUND | Rol bulunamadı |
| 409 | DELEGATION_CONFLICT | Bu kullanıcı için çakışan tarih aralığında vekalet var |
| 422 | SELF_DELEGATION | Kullanıcı kendisine vekalet veremez |
| 422 | ROLE_NOT_ASSIGNED | Vekalet veren bu role sahip değil |

#### GET /api/v1/delegations

Vekalet listesi döner (sayfalı, AG Grid destekli).

- **Yetki:** `delegations.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| delegatorUserId | string | Vekalet veren filtresi |
| delegateUserId | string | Vekalet alan filtresi |
| status | string | pending, active, expired, revoked |
| startDate | date | Tarih aralığı başlangıcı |
| endDate | date | Tarih aralığı bitişi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |
| sortBy | string | Sıralama alanı |
| sortDir | string | asc/desc |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "dlg_001",
      "delegator": { "id": "usr_001", "fullName": "Ahmet Yılmaz" },
      "delegate": { "id": "usr_010", "fullName": "Fatma Şahin" },
      "roles": [
        { "id": "role_magaza_muduru", "name": "Mağaza Müdürü" },
        { "id": "role_satin_alma", "name": "Satın Alma Sorumlusu" }
      ],
      "startDate": "2026-04-10T00:00:00Z",
      "endDate": "2026-04-20T23:59:59Z",
      "reason": "Yıllık izin — 10-20 Nisan arası",
      "status": "active",
      "createdAt": "2026-04-06T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 12, "pageNumber": 1, "pageSize": 20, "totalPages": 1 } }
}
```

#### GET /api/v1/delegations/{id}

Vekalet detayı döner.

- **Yetki:** `delegations.view`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "dlg_001",
    "delegator": { "id": "usr_001", "fullName": "Ahmet Yılmaz", "email": "ahmet@market.com" },
    "delegate": { "id": "usr_010", "fullName": "Fatma Şahin", "email": "fatma@market.com" },
    "roles": [
      { "id": "role_magaza_muduru", "name": "Mağaza Müdürü" },
      { "id": "role_satin_alma", "name": "Satın Alma Sorumlusu" }
    ],
    "startDate": "2026-04-10T00:00:00Z",
    "endDate": "2026-04-20T23:59:59Z",
    "reason": "Yıllık izin — 10-20 Nisan arası",
    "status": "active",
    "activatedAt": "2026-04-10T00:00:00Z",
    "revokedAt": null,
    "revokedBy": null,
    "revokeReason": null,
    "createdAt": "2026-04-06T10:00:00Z",
    "createdBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" }
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Vekalet bulunamadı |

#### PUT /api/v1/delegations/{id}/revoke

Vekaleti iptal eder (süre bitmeden sonlandırır).

- **Yetki:** `delegations.revoke`

**Request Body:**
```json
{
  "reason": "İzin erken sonlandırıldı"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| reason | string | Evet | İptal nedeni |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "dlg_001",
    "status": "revoked",
    "revokedAt": "2026-04-15T10:00:00Z",
    "revokedBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" },
    "revokeReason": "İzin erken sonlandırıldı"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Vekalet bulunamadı |
| 422 | DELEGATION_NOT_ACTIVE | Vekalet aktif durumda değil |
| 422 | DELEGATION_EXPIRED | Vekalet süresi zaten dolmuş |
| 400 | REQUIRED_FIELD | İptal nedeni zorunludur |

#### GET /api/v1/delegations/my-delegations

Giriş yapan kullanıcının aldığı vekaletleri döner.

- **Yetki:** Giriş yapmış kullanıcı

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | pending, active, expired, revoked |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "dlg_001",
      "delegator": { "id": "usr_001", "fullName": "Ahmet Yılmaz" },
      "roles": [
        { "id": "role_magaza_muduru", "name": "Mağaza Müdürü" },
        { "id": "role_satin_alma", "name": "Satın Alma Sorumlusu" }
      ],
      "startDate": "2026-04-10T00:00:00Z",
      "endDate": "2026-04-20T23:59:59Z",
      "reason": "Yıllık izin — 10-20 Nisan arası",
      "status": "active"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 2, "pageNumber": 1, "pageSize": 20, "totalPages": 1 } }
}
```

#### GET /api/v1/delegations/my-given

Giriş yapan kullanıcının verdiği vekaletleri döner.

- **Yetki:** Giriş yapmış kullanıcı

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | pending, active, expired, revoked |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "dlg_001",
      "delegate": { "id": "usr_010", "fullName": "Fatma Şahin" },
      "roles": [
        { "id": "role_magaza_muduru", "name": "Mağaza Müdürü" },
        { "id": "role_satin_alma", "name": "Satın Alma Sorumlusu" }
      ],
      "startDate": "2026-04-10T00:00:00Z",
      "endDate": "2026-04-20T23:59:59Z",
      "reason": "Yıllık izin — 10-20 Nisan arası",
      "status": "active"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 1, "pageNumber": 1, "pageSize": 20, "totalPages": 1 } }
}
```

**Vekalet Durumları:**

| Durum | Açıklama |
|-------|----------|
| pending | Henüz başlamamış (başlangıç tarihi gelmemiş) |
| active | Aktif (başlangıç tarihi geçmiş, bitiş tarihi gelmemiş) |
| expired | Süresi dolmuş (bitiş tarihi geçmiş) |
| revoked | İptal edilmiş |

---

### 5. Products Modülü

**Base Path:** `/api/v1/products`

#### GET /api/v1/products

Ürün listesi döner.

- **Yetki:** `products.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Ad, SKU, barkod ile arama |
| categoryId | string | Kategori filtresi |
| brandId | string | Marka filtresi |
| type | string | Ürün tipi: standard, variant, bundle |
| isActive | boolean | Durum filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "prd_001",
      "name": "Tam Yağlı Süt 1Lt",
      "sku": "SUT-TY-1LT",
      "barcode": "8690000000001",
      "type": "standard",
      "category": { "id": "cat_sut", "name": "Süt Ürünleri" },
      "brand": { "id": "brn_001", "name": "Marka A" },
      "unit": "Adet",
      "vatRate": 10,
      "price": 45.90,
      "isActive": true,
      "hasVariants": false,
      "isBundle": false,
      "trackLot": true,
      "trackExpiry": true,
      "imageUrl": "https://cdn.market.com/products/prd_001.jpg"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 3500, "pageNumber": 1, "pageSize": 20, "totalPages": 175 } }
}
```

#### POST /api/v1/products

Yeni ürün oluşturur.

- **Yetki:** `products.create`

**Request Body:**
```json
{
  "name": "Tam Yağlı Süt 1Lt",
  "sku": "SUT-TY-1LT",
  "barcode": "8690000000001",
  "type": "standard",
  "categoryId": "cat_sut",
  "brandId": "brn_001",
  "unit": "Adet",
  "vatRate": 10,
  "description": "Pastörize tam yağlı inek sütü",
  "minStock": 50,
  "maxStock": 500,
  "reorderPoint": 100,
  "shelfLifeDays": 14,
  "trackLot": true,
  "trackExpiry": true,
  "purchasePrice": 35.00,
  "salePrice": 45.90
}
```

**Response (201):** Oluşturulan ürün nesnesi

#### GET /api/v1/products/{id}

Ürün detayı döner (varyantlar, bundle bileşenleri dahil).

- **Yetki:** `products.view`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "prd_001",
    "name": "Tam Yağlı Süt 1Lt",
    "sku": "SUT-TY-1LT",
    "barcode": "8690000000001",
    "type": "standard",
    "category": { "id": "cat_sut", "name": "Süt Ürünleri", "path": "Gıda > Süt Ürünleri" },
    "brand": { "id": "brn_001", "name": "Marka A" },
    "unit": "Adet",
    "vatRate": 10,
    "description": "Pastörize tam yağlı inek sütü",
    "minStock": 50,
    "maxStock": 500,
    "reorderPoint": 100,
    "shelfLifeDays": 14,
    "trackLot": true,
    "trackExpiry": true,
    "purchasePrice": 35.00,
    "salePrice": 45.90,
    "images": [
      { "id": "img_001", "url": "https://cdn.market.com/products/prd_001.jpg", "isPrimary": true }
    ],
    "variants": [],
    "bundleItems": [],
    "isActive": true,
    "createdAt": "2026-01-10T08:00:00Z",
    "updatedAt": "2026-03-20T14:30:00Z"
  },
  "errors": [],
  "meta": {}
}
```

#### PUT /api/v1/products/{id}

Ürün bilgilerini günceller.

- **Yetki:** `products.edit`

**Response (200):** Güncellenmiş ürün nesnesi

#### DELETE /api/v1/products/{id}

Ürünü pasife çeker (stok hareketi varsa silinemez).

- **Yetki:** `products.delete`

**Response (204):** No Content

#### POST /api/v1/products/{id}/variants

Ürüne varyant ekler.

- **Yetki:** `products.edit`

**Request Body:**
```json
{
  "variantGroup": "Gramaj",
  "options": [
    { "name": "250g", "sku": "SUT-TY-250G", "barcode": "8690000000002", "priceAdjustment": -20.00 },
    { "name": "500ml", "sku": "SUT-TY-500ML", "barcode": "8690000000003", "priceAdjustment": -10.00 }
  ]
}
```

**Response (201):** Varyant bilgileri ile güncel ürün nesnesi

#### GET /api/v1/products/{id}/variants

Ürünün varyantlarını listeler.

- **Yetki:** `products.view`

#### POST /api/v1/products/{id}/bundle-items

Bundle ürüne bileşen ekler (type=bundle olan ürünler için).

- **Yetki:** `products.edit`

**Request Body:**
```json
{
  "items": [
    { "productId": "prd_001", "quantity": 2 },
    { "productId": "prd_045", "quantity": 1 },
    { "productId": "prd_078", "quantity": 3 }
  ]
}
```

**Response (200):** Güncel bundle nesnesi

#### GET /api/v1/products/barcode/{barcode}

Barkod ile ürün arar (POS için optimize).

- **Yetki:** `products.view`

**Response (200):** Ürün nesnesi (fiyat, stok, promosyon bilgileriyle)

---

### 6. Categories Modülü

**Base Path:** `/api/v1/categories`

#### GET /api/v1/categories

Kategori listesini ağaç yapısında döner.

- **Yetki:** `categories.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| flat | boolean | true ise düz liste, false ise ağaç yapısı |
| parentId | string | Belirli üst kategorinin alt kategorileri |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cat_gida",
      "name": "Gıda",
      "parentId": null,
      "sortOrder": 1,
      "isActive": true,
      "productCount": 1200,
      "children": [
        {
          "id": "cat_sut",
          "name": "Süt Ürünleri",
          "parentId": "cat_gida",
          "sortOrder": 1,
          "isActive": true,
          "productCount": 85,
          "children": []
        },
        {
          "id": "cat_et",
          "name": "Et Ürünleri",
          "parentId": "cat_gida",
          "sortOrder": 2,
          "isActive": true,
          "productCount": 60,
          "children": []
        }
      ]
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/categories

Yeni kategori oluşturur.

- **Yetki:** `categories.create`

**Request Body:**
```json
{
  "name": "Atıştırmalık",
  "parentId": "cat_gida",
  "sortOrder": 5
}
```

**Response (201):** Oluşturulan kategori nesnesi

#### PUT /api/v1/categories/{id}

Kategori bilgilerini günceller.

- **Yetki:** `categories.edit`

#### DELETE /api/v1/categories/{id}

Kategoriyi siler (alt kategori veya bağlı ürün varsa hata döner).

- **Yetki:** `categories.delete`

**Response (204):** No Content

---

### 7. Brands Modülü

**Base Path:** `/api/v1/brands`

#### GET /api/v1/brands

Marka listesi döner.

- **Yetki:** `brands.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Marka adı ile arama |
| isActive | boolean | Durum filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "brn_001",
      "name": "Marka A",
      "logoUrl": "https://cdn.market.com/brands/brn_001.png",
      "productCount": 45,
      "isActive": true
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 120 } }
}
```

#### POST /api/v1/brands

Yeni marka oluşturur.

- **Yetki:** `brands.create`

**Request Body:**
```json
{
  "name": "Yeni Marka",
  "logoUrl": "https://cdn.market.com/brands/yeni.png"
}
```

**Response (201):** Oluşturulan marka nesnesi

#### PUT /api/v1/brands/{id}

Marka bilgilerini günceller.

- **Yetki:** `brands.edit`

#### DELETE /api/v1/brands/{id}

Markayı siler (bağlı ürün varsa hata döner).

- **Yetki:** `brands.delete`

**Response (204):** No Content

---

### 8. Customers Modülü

**Base Path:** `/api/v1/customers`

#### GET /api/v1/customers

Müşteri listesi döner.

- **Yetki:** `customers.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Ad, telefon, e-posta ile arama |
| hasCard | boolean | Kart sahipliği filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cust_001",
      "fullName": "Mehmet Demir",
      "phone": "05551112233",
      "email": "mehmet@email.com",
      "identityNo": "12345678901",
      "birthDate": "1985-06-15",
      "totalPoints": 2500,
      "totalSpent": 15780.50,
      "card": { "id": "card_001", "number": "9000000000001", "type": "Gold" },
      "isActive": true,
      "createdAt": "2026-02-01T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 5200 } }
}
```

#### POST /api/v1/customers

Yeni müşteri oluşturur.

- **Yetki:** `customers.create`

**Request Body:**
```json
{
  "fullName": "Ayşe Kara",
  "phone": "05559998877",
  "email": "ayse@email.com",
  "identityNo": "98765432109",
  "birthDate": "1990-03-20",
  "addresses": [
    {
      "title": "Ev",
      "address": "Atatürk Cad. No:15 Kadıköy/İstanbul",
      "isDefault": true
    }
  ]
}
```

**Response (201):** Oluşturulan müşteri nesnesi

#### GET /api/v1/customers/{id}

Müşteri detayı döner (adresler, kartlar, satış geçmişi özeti dahil).

- **Yetki:** `customers.view`

#### PUT /api/v1/customers/{id}

Müşteri bilgilerini günceller.

- **Yetki:** `customers.edit`

#### DELETE /api/v1/customers/{id}

Müşteriyi pasife çeker.

- **Yetki:** `customers.delete`

#### GET /api/v1/customers/{id}/addresses

Müşteri adreslerini listeler.

- **Yetki:** `customers.view`

#### POST /api/v1/customers/{id}/addresses

Müşteriye adres ekler.

- **Yetki:** `customers.edit`

#### GET /api/v1/customers/{id}/cards

Müşterinin kartlarını listeler.

- **Yetki:** `customers.view`

#### POST /api/v1/customers/{id}/cards

Müşteriye kart bağlar.

- **Yetki:** `customers.edit`

**Request Body:**
```json
{
  "cardId": "card_050"
}
```

---

### 9. Cards Modülü

**Base Path:** `/api/v1/cards`

#### GET /api/v1/cards

Kart listesi döner.

- **Yetki:** `cards.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Kart numarası ile arama |
| type | string | Kart tipi: Standard, Gold, VIP |
| status | string | Aktif, Pasif, Bloke |
| isAssigned | boolean | Müşteriye bağlı mı? |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "card_001",
      "number": "9000000000001",
      "type": "Gold",
      "status": "Active",
      "balance": 150.00,
      "pointBalance": 2500,
      "customer": { "id": "cust_001", "fullName": "Mehmet Demir" },
      "createdAt": "2026-01-15T08:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 8000 } }
}
```

#### POST /api/v1/cards

Tek kart oluşturur.

- **Yetki:** `cards.create`

**Request Body:**
```json
{
  "number": "9000000000099",
  "type": "Standard",
  "customerId": null,
  "initialBalance": 0
}
```

**Response (201):** Oluşturulan kart nesnesi

#### POST /api/v1/cards/bulk

Toplu kart oluşturur.

- **Yetki:** `cards.create`

**Request Body:**
```json
{
  "type": "Standard",
  "quantity": 100,
  "numberPrefix": "9000",
  "initialBalance": 0
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "createdCount": 100,
    "numberRange": { "from": "9000000010001", "to": "9000000010100" }
  },
  "errors": [],
  "meta": {}
}
```

#### GET /api/v1/cards/{id}

Kart detayı döner.

- **Yetki:** `cards.view`

#### PUT /api/v1/cards/{id}

Kart bilgilerini günceller.

- **Yetki:** `cards.edit`

#### PUT /api/v1/cards/{id}/balance

Kart bakiyesini günceller (yükleme/düşüm).

- **Yetki:** `cards.manage_balance`

**Request Body:**
```json
{
  "amount": 100.00,
  "operation": "credit",
  "reason": "Bakiye yükleme"
}
```

| Alan | Açıklama |
|------|----------|
| amount | İşlem tutarı |
| operation | "credit" (yükleme) veya "debit" (düşüm) |
| reason | İşlem açıklaması |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "cardId": "card_001",
    "previousBalance": 150.00,
    "newBalance": 250.00,
    "operation": "credit",
    "amount": 100.00
  },
  "errors": [],
  "meta": {}
}
```

---

### 10. Suppliers Modülü

**Base Path:** `/api/v1/suppliers`

#### GET /api/v1/suppliers

Tedarikçi listesi döner.

- **Yetki:** `suppliers.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Ad, vergi no ile arama |
| isActive | boolean | Durum filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "sup_001",
      "name": "ABC Gıda A.Ş.",
      "taxNumber": "1234567890",
      "taxOffice": "Kadıköy",
      "phone": "02161234567",
      "email": "satis@abcgida.com",
      "address": "Organize Sanayi Bölgesi No:15 Tuzla/İstanbul",
      "contactPerson": "Ali Veli",
      "paymentTermDays": 30,
      "productCount": 85,
      "isActive": true
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 45 } }
}
```

#### POST /api/v1/suppliers

Yeni tedarikçi oluşturur.

- **Yetki:** `suppliers.create`

**Request Body:**
```json
{
  "name": "ABC Gıda A.Ş.",
  "taxNumber": "1234567890",
  "taxOffice": "Kadıköy",
  "phone": "02161234567",
  "email": "satis@abcgida.com",
  "address": "Organize Sanayi Bölgesi No:15 Tuzla/İstanbul",
  "contactPerson": "Ali Veli",
  "paymentTermDays": 30
}
```

**Response (201):** Oluşturulan tedarikçi nesnesi

#### GET /api/v1/suppliers/{id}

Tedarikçi detayı döner (ürün ilişkileri, PO geçmişi dahil).

- **Yetki:** `suppliers.view`

#### PUT /api/v1/suppliers/{id}

Tedarikçi bilgilerini günceller.

- **Yetki:** `suppliers.edit`

#### DELETE /api/v1/suppliers/{id}

Tedarikçiyi pasife çeker.

- **Yetki:** `suppliers.delete`

---

### 11. Supplier Performance (Tedarikçi Performansı) Modülü

**Base Path:** `/api/v1/suppliers`

Tedarikçilerin teslimat zamanlaması, kalite, fiyat uyumu gibi kriterlere göre performans puanlarını yönetir.

#### GET /api/v1/suppliers/{id}/performance

Tedarikçinin son 12 aylık performans puanlarını döner.

- **Yetki:** `suppliers.view_performance`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| months | int | Kaç aylık veri (varsayılan: 12, max: 24) |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "supplierId": "sup_001",
    "supplierName": "ABC Gıda A.Ş.",
    "overallScore": 87.5,
    "scoreBreakdown": {
      "deliveryTimeliness": 90.0,
      "qualityScore": 85.0,
      "priceCompliance": 92.0,
      "orderAccuracy": 88.0,
      "communicationScore": 82.0
    },
    "trend": "improving",
    "monthlyScores": [
      { "month": "2026-03", "overallScore": 89.0, "deliveryTimeliness": 92.0, "qualityScore": 86.0, "priceCompliance": 93.0, "orderAccuracy": 90.0, "communicationScore": 84.0 },
      { "month": "2026-02", "overallScore": 86.5, "deliveryTimeliness": 88.0, "qualityScore": 84.0, "priceCompliance": 91.0, "orderAccuracy": 87.0, "communicationScore": 83.0 },
      { "month": "2026-01", "overallScore": 85.0, "deliveryTimeliness": 87.0, "qualityScore": 83.0, "priceCompliance": 90.0, "orderAccuracy": 86.0, "communicationScore": 79.0 }
    ],
    "stats": {
      "totalOrders": 156,
      "onTimeDeliveries": 140,
      "lateDeliveries": 16,
      "qualityIssues": 8,
      "returnedItems": 23,
      "averageLeadTimeDays": 3.2
    },
    "calculatedAt": "2026-04-01T06:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

**Puan Kriterleri:**

| Kriter | Ağırlık | Açıklama |
|--------|---------|----------|
| deliveryTimeliness | %30 | Zamanında teslimat oranı |
| qualityScore | %25 | Kalite sorunları / iade oranı |
| priceCompliance | %20 | Sipariş fiyatına uyum |
| orderAccuracy | %15 | Sipariş doğruluğu (miktar/ürün) |
| communicationScore | %10 | İletişim ve yanıt süresi |

#### GET /api/v1/suppliers/{id}/performance-logs

Tedarikçinin performans olay kayıtlarını döner.

- **Yetki:** `suppliers.view_performance`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| eventType | string | delivery, quality, price, order, communication |
| impact | string | positive, negative, neutral |
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "plog_001",
      "supplierId": "sup_001",
      "eventType": "delivery",
      "impact": "negative",
      "title": "Geç teslimat",
      "description": "PO-2026-0089 siparişi 2 gün geç teslim edildi",
      "relatedEntityType": "PurchaseOrder",
      "relatedEntityId": "po_089",
      "scoreEffect": -3.5,
      "occurredAt": "2026-03-22T14:00:00Z",
      "createdAt": "2026-03-22T14:00:00Z"
    },
    {
      "id": "plog_002",
      "supplierId": "sup_001",
      "eventType": "quality",
      "impact": "negative",
      "title": "Kalite sorunu",
      "description": "GRN-2026-0045 girişinde 5 ürün hasarlı bulundu",
      "relatedEntityType": "GoodsReceipt",
      "relatedEntityId": "grn_045",
      "scoreEffect": -2.0,
      "occurredAt": "2026-03-18T10:00:00Z",
      "createdAt": "2026-03-18T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 45, "pageNumber": 1, "pageSize": 20, "totalPages": 3 } }
}
```

#### GET /api/v1/suppliers/performance-ranking

Tüm tedarikçilerin performans sıralamasını döner.

- **Yetki:** `suppliers.view_performance`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| sortBy | string | overallScore, deliveryTimeliness, qualityScore (varsayılan: overallScore) |
| sortDir | string | asc/desc (varsayılan: desc) |
| minOrders | int | Minimum sipariş sayısı filtresi |
| isActive | boolean | Durum filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "supplierId": "sup_003",
      "supplierName": "XYZ Gıda Ltd.",
      "overallScore": 94.2,
      "deliveryTimeliness": 96.0,
      "qualityScore": 93.0,
      "priceCompliance": 95.0,
      "orderAccuracy": 94.0,
      "communicationScore": 91.0,
      "totalOrders": 89,
      "trend": "stable",
      "isActive": true
    },
    {
      "rank": 2,
      "supplierId": "sup_001",
      "supplierName": "ABC Gıda A.Ş.",
      "overallScore": 87.5,
      "deliveryTimeliness": 90.0,
      "qualityScore": 85.0,
      "priceCompliance": 92.0,
      "orderAccuracy": 88.0,
      "communicationScore": 82.0,
      "totalOrders": 156,
      "trend": "improving",
      "isActive": true
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 45, "pageNumber": 1, "pageSize": 20, "totalPages": 3 } }
}
```

#### POST /api/v1/suppliers/{id}/performance/recalculate

Tedarikçinin performans puanını manuel olarak yeniden hesaplar.

- **Yetki:** `suppliers.manage_performance`

**Request Body:**
```json
{
  "reason": "Yanlış kaydedilen teslimat tarihi düzeltildi",
  "recalculateMonths": 3
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| reason | string | Evet | Yeniden hesaplama nedeni |
| recalculateMonths | int | Hayır | Kaç ay geriye hesaplansın (varsayılan: 12) |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "supplierId": "sup_001",
    "supplierName": "ABC Gıda A.Ş.",
    "previousScore": 87.5,
    "newScore": 89.0,
    "scoreDifference": 1.5,
    "recalculatedMonths": 3,
    "recalculatedAt": "2026-04-06T10:00:00Z",
    "recalculatedBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" }
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Tedarikçi bulunamadı |
| 400 | REQUIRED_FIELD | Yeniden hesaplama nedeni zorunludur |
| 429 | RECALCULATION_IN_PROGRESS | Zaten devam eden bir hesaplama var |

#### GET /api/v1/suppliers/suggest

Belirli bir ürün için en iyi tedarikçi önerisini döner. Performans puanı, fiyat ve teslimat süresine göre sıralama yapar.

- **Yetki:** `suppliers.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| productId | string | Ürün ID (zorunlu) |
| quantity | int | Talep edilen miktar |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "productId": "prd_001",
    "productName": "Tam Yağlı Süt 1Lt",
    "suggestions": [
      {
        "rank": 1,
        "supplierId": "sup_001",
        "supplierName": "ABC Gıda A.Ş.",
        "unitPrice": 35.00,
        "performanceScore": 87.5,
        "averageLeadTimeDays": 3.2,
        "lastOrderDate": "2026-03-20",
        "isPreferredSupplier": true,
        "recommendation": "En iyi fiyat-performans dengesi"
      },
      {
        "rank": 2,
        "supplierId": "sup_003",
        "supplierName": "XYZ Gıda Ltd.",
        "unitPrice": 36.50,
        "performanceScore": 94.2,
        "averageLeadTimeDays": 2.1,
        "lastOrderDate": "2026-03-15",
        "isPreferredSupplier": false,
        "recommendation": "En yüksek performans puanı"
      }
    ]
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 400 | REQUIRED_FIELD | productId parametresi zorunludur |
| 404 | PRODUCT_NOT_FOUND | Ürün bulunamadı |
| 404 | NO_SUPPLIER_FOUND | Bu ürün için tedarikçi tanımlı değil |

---

### 12. Warehouses Modülü

**Base Path:** `/api/v1/warehouses`

#### GET /api/v1/warehouses

Depo listesi döner.

- **Yetki:** `warehouses.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "wh_001",
      "name": "Merkez Depo",
      "code": "WH-MERKEZ",
      "address": "Depo Yolu Cad. No:1 Esenyurt/İstanbul",
      "type": "central",
      "zoneCount": 5,
      "locationCount": 250,
      "isActive": true
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/warehouses

Yeni depo oluşturur.

- **Yetki:** `warehouses.create`

**Request Body:**
```json
{
  "name": "Merkez Depo",
  "code": "WH-MERKEZ",
  "address": "Depo Yolu Cad. No:1 Esenyurt/İstanbul",
  "type": "central"
}
```

**Response (201):** Oluşturulan depo nesnesi

#### GET /api/v1/warehouses/{id}

Depo detayı döner (bölge ve lokasyonlar dahil).

- **Yetki:** `warehouses.view`

#### PUT /api/v1/warehouses/{id}

Depo bilgilerini günceller.

- **Yetki:** `warehouses.edit`

#### GET /api/v1/warehouses/{id}/zones

Depo bölgelerini listeler.

- **Yetki:** `warehouses.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "zone_001",
      "name": "A - Kuru Gıda",
      "warehouseId": "wh_001",
      "temperatureType": "normal",
      "locationCount": 80
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/warehouses/{id}/zones

Depoya bölge ekler.

- **Yetki:** `warehouses.edit`

**Request Body:**
```json
{
  "name": "A - Kuru Gıda",
  "temperatureType": "normal"
}
```

#### GET /api/v1/warehouses/{warehouseId}/zones/{zoneId}/locations

Bölgedeki lokasyonları listeler.

- **Yetki:** `warehouses.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "loc_001",
      "code": "A-01-03-02",
      "zoneId": "zone_001",
      "aisle": "01",
      "rack": "03",
      "level": "02",
      "capacity": 100,
      "currentOccupancy": 75
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/warehouses/{warehouseId}/zones/{zoneId}/locations

Bölgeye lokasyon ekler.

- **Yetki:** `warehouses.edit`

---

### 13. Stores Modülü

**Base Path:** `/api/v1/stores`

#### GET /api/v1/stores

Mağaza listesi döner.

- **Yetki:** `stores.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "store_01",
      "name": "Kadıköy Mağaza",
      "code": "STR-01",
      "address": "Bahariye Cad. No:45 Kadıköy/İstanbul",
      "phone": "02161234567",
      "manager": { "id": "usr_010", "fullName": "Fatma Şahin" },
      "registerCount": 3,
      "isActive": true
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/stores

Yeni mağaza oluşturur.

- **Yetki:** `stores.create`

**Request Body:**
```json
{
  "name": "Kadıköy Mağaza",
  "code": "STR-01",
  "address": "Bahariye Cad. No:45 Kadıköy/İstanbul",
  "phone": "02161234567",
  "managerId": "usr_010"
}
```

**Response (201):** Oluşturulan mağaza nesnesi

#### GET /api/v1/stores/{id}

Mağaza detayı döner (kasalar, OKC bilgileri dahil).

- **Yetki:** `stores.view`

#### PUT /api/v1/stores/{id}

Mağaza bilgilerini günceller.

- **Yetki:** `stores.edit`

#### GET /api/v1/stores/{id}/registers

Mağazanın kasalarını listeler.

- **Yetki:** `stores.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "reg_001",
      "code": "KASA-01",
      "name": "Kasa 1",
      "storeId": "store_01",
      "okc": { "id": "okc_001", "serialNumber": "OKC-SN-12345", "brand": "Hugin" },
      "isActive": true,
      "currentSession": null
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/stores/{id}/registers

Mağazaya kasa ekler.

- **Yetki:** `stores.edit`

**Request Body:**
```json
{
  "code": "KASA-01",
  "name": "Kasa 1"
}
```

#### POST /api/v1/stores/{storeId}/registers/{registerId}/okc

Kasaya OKC bağlar.

- **Yetki:** `stores.edit`

**Request Body:**
```json
{
  "serialNumber": "OKC-SN-12345",
  "brand": "Hugin",
  "model": "FP-300"
}
```

---

### 14. Inventory Modülü

**Base Path:** `/api/v1/inventory`

#### GET /api/v1/inventory/balance

Stok bakiyelerini listeler.

- **Yetki:** `inventory.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| locationId | string | Depo veya mağaza ID |
| locationType | string | warehouse, store |
| productId | string | Ürün filtresi |
| categoryId | string | Kategori filtresi |
| status | string | all, critical, zero, negative |
| search | string | Ürün adı, SKU, barkod |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "productId": "prd_001",
      "productName": "Tam Yağlı Süt 1Lt",
      "sku": "SUT-TY-1LT",
      "barcode": "8690000000001",
      "unit": "Adet",
      "warehouseStock": 250,
      "storeStock": 180,
      "transitStock": 50,
      "totalStock": 480,
      "minLevel": 50,
      "maxLevel": 500,
      "status": "normal",
      "locations": [
        { "locationId": "wh_001", "locationName": "Merkez Depo", "quantity": 250 },
        { "locationId": "store_01", "locationName": "Kadıköy Mağaza", "quantity": 45 },
        { "locationId": "store_02", "locationName": "Beşiktaş Mağaza", "quantity": 35 }
      ]
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 3500 } }
}
```

#### GET /api/v1/inventory/movements

Stok hareketlerini listeler.

- **Yetki:** `inventory.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| productId | string | Ürün filtresi |
| locationId | string | Lokasyon filtresi |
| movementType | string | purchase_in, sale_out, return_in, transfer_out, transfer_in, count_adj, waste |
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "mov_001",
      "productId": "prd_001",
      "productName": "Tam Yağlı Süt 1Lt",
      "movementType": "purchase_in",
      "quantity": 100,
      "locationId": "wh_001",
      "locationName": "Merkez Depo",
      "referenceType": "GoodsReceipt",
      "referenceId": "gr_001",
      "lotNumber": "LOT-2026-001",
      "expiryDate": "2026-04-10",
      "userId": "usr_020",
      "userName": "Depo Personeli",
      "createdAt": "2026-03-25T08:30:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 25000 } }
}
```

#### GET /api/v1/inventory/lots

Lot bazlı stok bilgilerini döner.

- **Yetki:** `inventory.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| productId | string | Ürün filtresi |
| locationId | string | Lokasyon filtresi |
| expiringInDays | int | SKT'ye kalan gün filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "lot_001",
      "productId": "prd_001",
      "productName": "Tam Yağlı Süt 1Lt",
      "lotNumber": "LOT-2026-001",
      "expiryDate": "2026-04-10",
      "quantity": 45,
      "locationId": "wh_001",
      "locationName": "Merkez Depo",
      "daysUntilExpiry": 16,
      "status": "normal",
      "receivedAt": "2026-03-20T08:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### GET /api/v1/inventory/transit

Transit (yoldaki) stokları listeler.

- **Yetki:** `inventory.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "transferId": "tr_015",
      "productId": "prd_001",
      "productName": "Tam Yağlı Süt 1Lt",
      "quantity": 50,
      "sourceLocation": { "id": "wh_001", "name": "Merkez Depo" },
      "destinationLocation": { "id": "store_01", "name": "Kadıköy Mağaza" },
      "shippedAt": "2026-03-25T07:00:00Z",
      "estimatedArrival": "2026-03-25T12:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### GET /api/v1/inventory/alerts

Stok alarmlarını listeler.

- **Yetki:** `inventory.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| alertType | string | min_stock, max_stock, expiry, zero_stock |
| locationId | string | Lokasyon filtresi |
| severity | string | warning, critical |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "alert_001",
      "alertType": "min_stock",
      "severity": "critical",
      "productId": "prd_045",
      "productName": "Ayçiçek Yağı 2Lt",
      "locationId": "store_03",
      "locationName": "Bakırköy Mağaza",
      "currentStock": 5,
      "threshold": 20,
      "message": "Stok kritik seviyenin altında",
      "createdAt": "2026-03-25T06:00:00Z",
      "isRead": false
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 23 } }
}
```

---

### 15. Procurement Modülü

**Base Path:** `/api/v1/procurement`

#### Satın Alma Talepleri

##### GET /api/v1/procurement/requests

Talep listesi döner.

- **Yetki:** `procurement.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | draft, pending, approved, rejected |
| urgency | string | normal, urgent |
| requestedBy | string | Talep eden kullanıcı ID |
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "pr_001",
      "number": "PR-2026-0001",
      "status": "pending",
      "urgency": "normal",
      "requestedBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
      "note": "Haftalık süt ürünleri talebi",
      "items": [
        {
          "productId": "prd_001",
          "productName": "Tam Yağlı Süt 1Lt",
          "requestedQuantity": 200,
          "desiredDate": "2026-03-28"
        }
      ],
      "createdAt": "2026-03-25T08:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/procurement/requests

Yeni talep oluşturur.

- **Yetki:** `procurement.create_request`

**Request Body:**
```json
{
  "urgency": "normal",
  "note": "Haftalık süt ürünleri talebi",
  "items": [
    { "productId": "prd_001", "quantity": 200, "desiredDate": "2026-03-28" },
    { "productId": "prd_002", "quantity": 100, "desiredDate": "2026-03-28" }
  ]
}
```

**Response (201):** Oluşturulan talep nesnesi

##### PUT /api/v1/procurement/requests/{id}/approve

Talebi onaylar.

- **Yetki:** `procurement.approve_request`

**Response (200):** Güncellenmiş talep (status: approved)

##### PUT /api/v1/procurement/requests/{id}/reject

Talebi reddeder.

- **Yetki:** `procurement.approve_request`

**Request Body:**
```json
{
  "reason": "Stok yeterli, talep gereksiz"
}
```

#### Teklif Talebi (RFQ)

##### GET /api/v1/procurement/rfqs

RFQ listesi döner.

- **Yetki:** `procurement.view`

##### POST /api/v1/procurement/rfqs

Yeni RFQ oluşturur.

- **Yetki:** `procurement.create_rfq`

**Request Body:**
```json
{
  "requestId": "pr_001",
  "supplierIds": ["sup_001", "sup_003"],
  "items": [
    { "productId": "prd_001", "quantity": 200 },
    { "productId": "prd_002", "quantity": 100 }
  ],
  "deadline": "2026-03-27",
  "notes": "Teslim tarihi önemli"
}
```

**Response (201):** Oluşturulan RFQ nesnesi

##### PUT /api/v1/procurement/rfqs/{id}/quotes

Tedarikçi teklifini kaydeder.

- **Yetki:** `procurement.manage_rfq`

**Request Body:**
```json
{
  "supplierId": "sup_001",
  "items": [
    { "productId": "prd_001", "unitPrice": 35.00, "deliveryDays": 2 },
    { "productId": "prd_002", "unitPrice": 28.50, "deliveryDays": 2 }
  ],
  "paymentTerms": "30 gün vadeli",
  "totalAmount": 9850.00
}
```

##### POST /api/v1/procurement/rfqs/{id}/convert-to-po

RFQ'yu seçilen teklifle PO'ya dönüştürür.

- **Yetki:** `procurement.create_po`

**Request Body:**
```json
{
  "selectedSupplierId": "sup_001"
}
```

#### Satın Alma Siparişleri (PO)

##### GET /api/v1/procurement/purchase-orders

PO listesi döner.

- **Yetki:** `procurement.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | draft, approved, partial, completed, cancelled |
| supplierId | string | Tedarikçi filtresi |
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "po_001",
      "number": "PO-2026-0001",
      "status": "approved",
      "supplier": { "id": "sup_001", "name": "ABC Gıda A.Ş." },
      "expectedDelivery": "2026-03-28",
      "deliveryLocationId": "wh_001",
      "paymentTerms": "30 gün vadeli",
      "items": [
        {
          "productId": "prd_001",
          "productName": "Tam Yağlı Süt 1Lt",
          "quantity": 200,
          "unitPrice": 35.00,
          "vatRate": 10,
          "totalPrice": 7700.00,
          "receivedQuantity": 0
        }
      ],
      "subtotal": 9850.00,
      "vatTotal": 985.00,
      "grandTotal": 10835.00,
      "createdAt": "2026-03-25T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/procurement/purchase-orders

Yeni PO oluşturur.

- **Yetki:** `procurement.create_po`

**Request Body:**
```json
{
  "supplierId": "sup_001",
  "expectedDelivery": "2026-03-28",
  "deliveryLocationId": "wh_001",
  "paymentTerms": "30 gün vadeli",
  "items": [
    { "productId": "prd_001", "quantity": 200, "unitPrice": 35.00, "vatRate": 10 },
    { "productId": "prd_002", "quantity": 100, "unitPrice": 28.50, "vatRate": 10 }
  ]
}
```

##### PUT /api/v1/procurement/purchase-orders/{id}/approve

PO'yu onaylar.

- **Yetki:** `procurement.approve_po`

##### PUT /api/v1/procurement/purchase-orders/{id}/cancel

PO'yu iptal eder.

- **Yetki:** `procurement.cancel_po`

#### Mal Kabul

##### GET /api/v1/procurement/goods-receipts

Mal kabul listesi döner.

- **Yetki:** `procurement.view`

##### POST /api/v1/procurement/goods-receipts

Yeni mal kabul kaydı oluşturur.

- **Yetki:** `procurement.create_receipt`

**Request Body:**
```json
{
  "purchaseOrderId": "po_001",
  "items": [
    {
      "productId": "prd_001",
      "receivedQuantity": 195,
      "acceptedQuantity": 190,
      "rejectedQuantity": 5,
      "rejectionReason": "Hasarlı ambalaj",
      "lots": [
        { "lotNumber": "LOT-2026-001", "expiryDate": "2026-04-10", "quantity": 100 },
        { "lotNumber": "LOT-2026-002", "expiryDate": "2026-04-15", "quantity": 90 }
      ]
    },
    {
      "productId": "prd_002",
      "receivedQuantity": 100,
      "acceptedQuantity": 100,
      "rejectedQuantity": 0,
      "lots": [
        { "lotNumber": "LOT-2026-010", "expiryDate": "2026-05-01", "quantity": 100 }
      ]
    }
  ],
  "notes": "5 adet süt hasarlı teslim alındı"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "gr_001",
    "number": "GR-2026-0001",
    "purchaseOrderId": "po_001",
    "purchaseOrderNumber": "PO-2026-0001",
    "status": "completed",
    "items": [
      {
        "productId": "prd_001",
        "receivedQuantity": 195,
        "acceptedQuantity": 190,
        "rejectedQuantity": 5
      }
    ],
    "createdAt": "2026-03-25T14:00:00Z",
    "createdBy": { "id": "usr_020", "fullName": "Depo Personeli" }
  },
  "errors": [],
  "meta": {}
}
```

---

### 16. Transfers Modülü

**Base Path:** `/api/v1/transfers`

#### Transfer Talepleri (SRQ)

##### GET /api/v1/transfers/requests

Transfer talep listesi döner.

- **Yetki:** `transfers.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | draft, pending, approved, rejected |
| sourceLocationId | string | Kaynak lokasyon |
| destinationLocationId | string | Hedef lokasyon |
| urgency | string | normal, urgent |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "srq_001",
      "number": "SRQ-2026-0001",
      "status": "approved",
      "urgency": "normal",
      "requestingLocation": { "id": "store_01", "name": "Kadıköy Mağaza" },
      "sourceLocation": { "id": "wh_001", "name": "Merkez Depo" },
      "items": [
        { "productId": "prd_001", "productName": "Tam Yağlı Süt 1Lt", "requestedQuantity": 50 }
      ],
      "requestedBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
      "createdAt": "2026-03-25T07:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/transfers/requests

Yeni transfer talebi oluşturur.

- **Yetki:** `transfers.create_request`

**Request Body:**
```json
{
  "sourceLocationId": "wh_001",
  "destinationLocationId": "store_01",
  "urgency": "normal",
  "items": [
    { "productId": "prd_001", "quantity": 50 },
    { "productId": "prd_045", "quantity": 30 }
  ]
}
```

##### PUT /api/v1/transfers/requests/{id}/approve

Transfer talebini onaylar.

- **Yetki:** `transfers.approve_request`

##### PUT /api/v1/transfers/requests/{id}/reject

Transfer talebini reddeder.

- **Yetki:** `transfers.approve_request`

#### Transfer Emirleri

##### GET /api/v1/transfers/orders

Transfer emri listesi döner.

- **Yetki:** `transfers.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | created, picking, shipped, delivered, completed |
| sourceLocationId | string | Kaynak lokasyon |
| destinationLocationId | string | Hedef lokasyon |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "tr_015",
      "number": "TR-2026-0015",
      "status": "shipped",
      "sourceLocation": { "id": "wh_001", "name": "Merkez Depo" },
      "destinationLocation": { "id": "store_01", "name": "Kadıköy Mağaza" },
      "items": [
        {
          "productId": "prd_001",
          "productName": "Tam Yağlı Süt 1Lt",
          "requestedQuantity": 50,
          "pickedQuantity": 48,
          "shippedQuantity": 48,
          "receivedQuantity": null
        }
      ],
      "requestId": "srq_001",
      "shippedAt": "2026-03-25T09:00:00Z",
      "estimatedArrival": "2026-03-25T12:00:00Z",
      "createdAt": "2026-03-25T08:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/transfers/orders

Transfer emri oluşturur.

- **Yetki:** `transfers.create_order`

**Request Body:**
```json
{
  "requestId": "srq_001",
  "items": [
    { "productId": "prd_001", "quantity": 48 },
    { "productId": "prd_045", "quantity": 30 }
  ]
}
```

#### Sevkiyat

##### PUT /api/v1/transfers/orders/{id}/ship

Transfer emrini sevk eder.

- **Yetki:** `transfers.ship`

**Request Body:**
```json
{
  "vehicleInfo": "34 ABC 123 - Panelvan",
  "carrierName": "Ahmet Şoför",
  "estimatedArrival": "2026-03-25T12:00:00Z",
  "items": [
    { "productId": "prd_001", "shippedQuantity": 48 },
    { "productId": "prd_045", "shippedQuantity": 30 }
  ]
}
```

**Response (200):** Güncellenmiş transfer emri (status: shipped)

#### Teslim Alma

##### PUT /api/v1/transfers/orders/{id}/receive

Transferi teslim alır.

- **Yetki:** `transfers.receive`

**Request Body:**
```json
{
  "items": [
    { "productId": "prd_001", "receivedQuantity": 47 },
    { "productId": "prd_045", "receivedQuantity": 30 }
  ]
}
```

**Response (200):** Güncellenmiş transfer emri (status: completed)

#### Tutarsızlık

##### GET /api/v1/transfers/discrepancies

Transfer tutarsızlıklarını listeler.

- **Yetki:** `transfers.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "disc_001",
      "transferId": "tr_015",
      "transferNumber": "TR-2026-0015",
      "productId": "prd_001",
      "productName": "Tam Yağlı Süt 1Lt",
      "shippedQuantity": 48,
      "receivedQuantity": 47,
      "discrepancy": -1,
      "reason": "Taşıma sırasında hasar",
      "status": "pending",
      "reportedAt": "2026-03-25T13:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### PUT /api/v1/transfers/discrepancies/{id}/resolve

Tutarsızlığı çözümler.

- **Yetki:** `transfers.resolve_discrepancy`

**Request Body:**
```json
{
  "resolution": "accepted",
  "notes": "Hasar teyit edildi, fire kaydı oluşturuldu"
}
```

---

### 17. Requisition Templates (Talep Şablonları) Modülü

**Base Path:** `/api/v1/requisition-templates`

Mağazaların sık kullandığı transfer talep şablonlarını yönetir. Şablonlar sayesinde rutin siparişler hızla oluşturulabilir.

#### GET /api/v1/requisition-templates

Talep şablonu listesi döner.

- **Yetki:** `requisition_templates.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| storeId | string | Mağaza filtresi |
| search | string | Şablon adı ile arama |
| isActive | boolean | Durum filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "rqt_001",
      "name": "Haftalık Süt Ürünleri Siparişi",
      "storeId": "store_01",
      "storeName": "Kadıköy Mağaza",
      "sourceLocationId": "wh_001",
      "sourceLocationName": "Merkez Depo",
      "lineCount": 12,
      "isActive": true,
      "lastUsedAt": "2026-03-20T07:00:00Z",
      "usageCount": 24,
      "createdBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
      "createdAt": "2026-01-05T09:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 8, "pageNumber": 1, "pageSize": 20, "totalPages": 1 } }
}
```

#### GET /api/v1/requisition-templates/{id}

Şablon detayını kalem listesiyle birlikte döner.

- **Yetki:** `requisition_templates.view`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "rqt_001",
    "name": "Haftalık Süt Ürünleri Siparişi",
    "description": "Her Pazartesi kullanılan standart süt ürünleri talebi",
    "storeId": "store_01",
    "storeName": "Kadıköy Mağaza",
    "sourceLocationId": "wh_001",
    "sourceLocationName": "Merkez Depo",
    "urgency": "normal",
    "isActive": true,
    "lines": [
      {
        "id": "rqtl_001",
        "productId": "prd_001",
        "productName": "Tam Yağlı Süt 1Lt",
        "barcode": "8690000000001",
        "defaultQuantity": 50,
        "unit": "Adet",
        "sortOrder": 1
      },
      {
        "id": "rqtl_002",
        "productId": "prd_002",
        "productName": "Yarım Yağlı Süt 1Lt",
        "barcode": "8690000000002",
        "defaultQuantity": 30,
        "unit": "Adet",
        "sortOrder": 2
      }
    ],
    "lastUsedAt": "2026-03-20T07:00:00Z",
    "usageCount": 24,
    "createdBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
    "createdAt": "2026-01-05T09:00:00Z",
    "updatedAt": "2026-03-10T14:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/requisition-templates

Yeni talep şablonu oluşturur.

- **Yetki:** `requisition_templates.create`

**Request Body:**
```json
{
  "name": "Haftalık Süt Ürünleri Siparişi",
  "description": "Her Pazartesi kullanılan standart süt ürünleri talebi",
  "storeId": "store_01",
  "sourceLocationId": "wh_001",
  "urgency": "normal",
  "lines": [
    { "productId": "prd_001", "defaultQuantity": 50, "sortOrder": 1 },
    { "productId": "prd_002", "defaultQuantity": 30, "sortOrder": 2 }
  ]
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| name | string | Evet | Şablon adı |
| description | string | Hayır | Açıklama |
| storeId | string | Evet | Mağaza ID |
| sourceLocationId | string | Evet | Kaynak lokasyon (depo) ID |
| urgency | string | Hayır | normal, urgent (varsayılan: normal) |
| lines | array | Evet | Şablon kalemleri |
| lines[].productId | string | Evet | Ürün ID |
| lines[].defaultQuantity | int | Evet | Varsayılan talep miktarı |
| lines[].sortOrder | int | Hayır | Sıralama |

**Response (201):** Oluşturulan şablon nesnesi

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 409 | DUPLICATE_TEMPLATE_NAME | Aynı mağazada bu isimde şablon var |
| 404 | PRODUCT_NOT_FOUND | Belirtilen ürün bulunamadı |

#### PUT /api/v1/requisition-templates/{id}

Şablon bilgilerini ve kalemlerini günceller.

- **Yetki:** `requisition_templates.edit`

**Request Body:** POST ile aynı alanlar

**Response (200):** Güncellenmiş şablon nesnesi

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Şablon bulunamadı |

#### DELETE /api/v1/requisition-templates/{id}

Şablonu siler.

- **Yetki:** `requisition_templates.delete`

**Response (204):** No Content

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Şablon bulunamadı |

#### POST /api/v1/requisition-templates/{id}/create-requisition

Şablondan transfer talebi oluşturur. Miktarlar override edilebilir.

- **Yetki:** `transfers.create_request`

**Request Body:**
```json
{
  "overrides": [
    { "productId": "prd_001", "quantity": 60 },
    { "productId": "prd_002", "quantity": 30 }
  ],
  "excludeProductIds": [],
  "notes": "Bu hafta süt talebi yüksek"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| overrides | array | Hayır | Miktar override listesi (boşsa varsayılanlar kullanılır) |
| overrides[].productId | string | Evet | Ürün ID |
| overrides[].quantity | int | Evet | Yeni miktar |
| excludeProductIds | array | Hayır | Hariç tutulacak ürünler |
| notes | string | Hayır | Talep notu |

**Response (201):**
```json
{
  "success": true,
  "data": {
    "requisitionId": "srq_045",
    "requisitionNumber": "SRQ-2026-0045",
    "status": "draft",
    "templateId": "rqt_001",
    "templateName": "Haftalık Süt Ürünleri Siparişi",
    "sourceLocation": { "id": "wh_001", "name": "Merkez Depo" },
    "destinationLocation": { "id": "store_01", "name": "Kadıköy Mağaza" },
    "items": [
      { "productId": "prd_001", "productName": "Tam Yağlı Süt 1Lt", "quantity": 60 },
      { "productId": "prd_002", "productName": "Yarım Yağlı Süt 1Lt", "quantity": 30 }
    ],
    "createdAt": "2026-03-25T07:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Şablon bulunamadı |
| 422 | TEMPLATE_INACTIVE | Şablon pasif durumda |

---

### 18. Delivery Schedules (Teslimat Takvimi) Modülü

**Base Path:** `/api/v1/delivery-schedules`

Mağazalara düzenli teslimat takvimlerini yönetir. Hangi mağazaya hangi günlerde teslimat yapılacağını tanımlar.

#### GET /api/v1/delivery-schedules

Teslimat takvimi listesi döner.

- **Yetki:** `delivery_schedules.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| storeId | string | Mağaza filtresi |
| warehouseId | string | Depo filtresi |
| isActive | boolean | Durum filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ds_001",
      "storeId": "store_01",
      "storeName": "Kadıköy Mağaza",
      "warehouseId": "wh_001",
      "warehouseName": "Merkez Depo",
      "deliveryDays": ["monday", "wednesday", "friday"],
      "cutoffTime": "14:00",
      "deliveryTime": "08:00",
      "isActive": true,
      "exceptionsCount": 2,
      "createdAt": "2026-01-01T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 12, "pageNumber": 1, "pageSize": 20, "totalPages": 1 } }
}
```

#### POST /api/v1/delivery-schedules

Yeni teslimat takvimi oluşturur.

- **Yetki:** `delivery_schedules.create`

**Request Body:**
```json
{
  "storeId": "store_01",
  "warehouseId": "wh_001",
  "deliveryDays": ["monday", "wednesday", "friday"],
  "cutoffTime": "14:00",
  "deliveryTime": "08:00"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| storeId | string | Evet | Mağaza ID |
| warehouseId | string | Evet | Depo ID |
| deliveryDays | array | Evet | Teslimat günleri (monday-sunday) |
| cutoffTime | string | Evet | Sipariş kesim saati (HH:mm) |
| deliveryTime | string | Evet | Teslimat saati (HH:mm) |

**Response (201):** Oluşturulan takvim nesnesi

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 409 | DUPLICATE_SCHEDULE | Bu mağaza-depo ikilisi için takvim zaten mevcut |
| 400 | INVALID_DAY | Geçersiz gün değeri |
| 400 | INVALID_TIME_FORMAT | Geçersiz saat formatı |

#### PUT /api/v1/delivery-schedules/{id}

Teslimat takvimini günceller.

- **Yetki:** `delivery_schedules.edit`

**Request Body:** POST ile aynı alanlar (storeId ve warehouseId hariç)

**Response (200):** Güncellenmiş takvim nesnesi

#### DELETE /api/v1/delivery-schedules/{id}

Teslimat takvimini siler.

- **Yetki:** `delivery_schedules.delete`

**Response (204):** No Content

#### GET /api/v1/delivery-schedules/next-delivery

Mağaza için bir sonraki teslimat bilgisini döner.

- **Yetki:** `delivery_schedules.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| storeId | string | Mağaza ID (zorunlu) |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "storeId": "store_01",
    "storeName": "Kadıköy Mağaza",
    "nextDeliveryDate": "2026-04-07",
    "nextDeliveryDay": "monday",
    "deliveryTime": "08:00",
    "cutoffTime": "14:00",
    "cutoffDateTime": "2026-04-06T14:00:00Z",
    "isCutoffPassed": false,
    "hoursUntilCutoff": 4.5,
    "warehouseId": "wh_001",
    "warehouseName": "Merkez Depo",
    "hasException": false
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 400 | REQUIRED_FIELD | storeId parametresi zorunludur |
| 404 | SCHEDULE_NOT_FOUND | Bu mağaza için teslimat takvimi tanımlı değil |

#### POST /api/v1/delivery-schedules/{id}/exceptions

Teslimat takvimine istisna ekler (tatil günleri, özel durumlar).

- **Yetki:** `delivery_schedules.manage`

**Request Body:**
```json
{
  "exceptionDate": "2026-04-23",
  "type": "skip",
  "reason": "23 Nisan Ulusal Egemenlik ve Çocuk Bayramı",
  "alternativeDate": "2026-04-24"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| exceptionDate | date | Evet | İstisna tarihi |
| type | string | Evet | skip (atlama), reschedule (erteleme) |
| reason | string | Evet | İstisna nedeni |
| alternativeDate | date | Hayır | Alternatif tarih (reschedule tipinde zorunlu) |

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "dse_001",
    "scheduleId": "ds_001",
    "exceptionDate": "2026-04-23",
    "type": "skip",
    "reason": "23 Nisan Ulusal Egemenlik ve Çocuk Bayramı",
    "alternativeDate": "2026-04-24",
    "createdBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" },
    "createdAt": "2026-04-01T10:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 409 | DUPLICATE_EXCEPTION | Bu tarih için zaten istisna tanımlı |
| 400 | INVALID_DATE | Geçmiş tarih için istisna tanımlanamaz |
| 400 | ALTERNATIVE_DATE_REQUIRED | Erteleme tipinde alternatif tarih zorunlu |

#### DELETE /api/v1/delivery-schedule-exceptions/{id}

Teslimat istisnasını kaldırır.

- **Yetki:** `delivery_schedules.manage`

**Response (204):** No Content

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | İstisna bulunamadı |

---

### 19. Transfer Suggestions (Transfer Önerileri) Modülü

**Base Path:** `/api/v1/transfer-suggestions`

Sistem tarafından otomatik oluşturulan transfer önerilerini yönetir. Stok seviyeleri, satış trendleri ve teslimat takvimine göre öneriler oluşturulur.

#### GET /api/v1/transfer-suggestions

Transfer öneri listesi döner.

- **Yetki:** `transfer_suggestions.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | pending, accepted, rejected, expired |
| storeId | string | Hedef mağaza filtresi |
| urgency | string | normal, urgent, critical |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ts_001",
      "status": "pending",
      "urgency": "urgent",
      "destinationStore": { "id": "store_01", "name": "Kadıköy Mağaza" },
      "sourceWarehouse": { "id": "wh_001", "name": "Merkez Depo" },
      "reason": "Düşük stok seviyesi — tahmini 3 gün içinde tükenecek",
      "items": [
        {
          "productId": "prd_001",
          "productName": "Tam Yağlı Süt 1Lt",
          "currentStock": 12,
          "suggestedQuantity": 50,
          "averageDailySales": 8.5,
          "daysOfStockLeft": 1.4
        },
        {
          "productId": "prd_002",
          "productName": "Yarım Yağlı Süt 1Lt",
          "currentStock": 8,
          "suggestedQuantity": 30,
          "averageDailySales": 5.2,
          "daysOfStockLeft": 1.5
        }
      ],
      "suggestedDeliveryDate": "2026-04-07",
      "expiresAt": "2026-04-06T14:00:00Z",
      "createdAt": "2026-04-06T06:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 5, "pageNumber": 1, "pageSize": 20, "totalPages": 1 } }
}
```

#### PUT /api/v1/transfer-suggestions/{id}/accept

Transfer önerisini kabul eder ve otomatik olarak transfer talebi oluşturur.

- **Yetki:** `transfer_suggestions.manage`

**Request Body:**
```json
{
  "quantityOverrides": [
    { "productId": "prd_001", "quantity": 60 }
  ],
  "notes": "Hafta sonu yoğunluğu nedeniyle miktar artırıldı"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| quantityOverrides | array | Hayır | Miktar değişiklikleri (boşsa önerilen miktarlar kullanılır) |
| notes | string | Hayır | Kabul notu |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "ts_001",
    "status": "accepted",
    "acceptedAt": "2026-04-06T08:30:00Z",
    "acceptedBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
    "createdRequisitionId": "srq_050",
    "createdRequisitionNumber": "SRQ-2026-0050"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Öneri bulunamadı |
| 422 | SUGGESTION_EXPIRED | Öneri süresi dolmuş |
| 422 | SUGGESTION_ALREADY_PROCESSED | Öneri zaten işlenmiş |

#### PUT /api/v1/transfer-suggestions/{id}/reject

Transfer önerisini reddeder.

- **Yetki:** `transfer_suggestions.manage`

**Request Body:**
```json
{
  "reason": "Mevcut stok yeterli, promosyon sonlandırıldı"
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| reason | string | Evet | Red nedeni |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "ts_001",
    "status": "rejected",
    "rejectedAt": "2026-04-06T08:30:00Z",
    "rejectedBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
    "rejectionReason": "Mevcut stok yeterli, promosyon sonlandırıldı"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Öneri bulunamadı |
| 422 | SUGGESTION_ALREADY_PROCESSED | Öneri zaten işlenmiş |
| 400 | REQUIRED_FIELD | Red nedeni zorunludur |

---

### 20. Sales Modülü

**Base Path:** `/api/v1/sales`

#### Satışlar

##### GET /api/v1/sales

Satış listesi döner.

- **Yetki:** `sales.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| storeId | string | Mağaza filtresi |
| registerId | string | Kasa filtresi |
| cashierId | string | Kasiyer filtresi |
| customerId | string | Müşteri filtresi |
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| minAmount | decimal | Minimum tutar |
| maxAmount | decimal | Maksimum tutar |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "sale_001",
      "receiptNumber": "FIS-2026-0001",
      "store": { "id": "store_01", "name": "Kadıköy Mağaza" },
      "register": { "id": "reg_001", "name": "Kasa 1" },
      "cashier": { "id": "usr_001", "fullName": "Ahmet Yılmaz" },
      "customer": { "id": "cust_001", "fullName": "Mehmet Demir" },
      "items": [
        {
          "productId": "prd_001",
          "productName": "Tam Yağlı Süt 1Lt",
          "barcode": "8690000000001",
          "quantity": 3,
          "unitPrice": 45.90,
          "discount": 0,
          "vatRate": 10,
          "lineTotal": 137.70
        }
      ],
      "subtotal": 137.70,
      "totalDiscount": 0,
      "vatTotal": 12.52,
      "grandTotal": 137.70,
      "payments": [
        { "method": "cash", "amount": 150.00, "change": 12.30 }
      ],
      "pointsEarned": 138,
      "pointsUsed": 0,
      "createdAt": "2026-03-25T10:30:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 15000 } }
}
```

##### POST /api/v1/sales

Yeni satış kaydı oluşturur (POS'tan).

- **Yetki:** `sales.create`

**Request Body:**
```json
{
  "storeId": "store_01",
  "registerId": "reg_001",
  "sessionId": "sess_001",
  "customerId": "cust_001",
  "items": [
    {
      "productId": "prd_001",
      "barcode": "8690000000001",
      "quantity": 3,
      "unitPrice": 45.90,
      "discount": 0
    },
    {
      "productId": "prd_045",
      "barcode": "8690000000045",
      "quantity": 1,
      "unitPrice": 89.90,
      "discount": 10.00
    }
  ],
  "payments": [
    { "method": "cash", "amount": 100.00 },
    { "method": "card", "amount": 117.60 }
  ],
  "pointsUsed": 0
}
```

**Response (201):** Oluşturulan satış nesnesi

##### GET /api/v1/sales/{id}

Satış detayı döner.

- **Yetki:** `sales.view`

#### İadeler

##### POST /api/v1/sales/returns

İade işlemi oluşturur.

- **Yetki:** `sales.return`

**Request Body:**
```json
{
  "originalSaleId": "sale_001",
  "storeId": "store_01",
  "registerId": "reg_001",
  "sessionId": "sess_001",
  "items": [
    {
      "productId": "prd_001",
      "quantity": 1,
      "reason": "Bozuk ürün"
    }
  ],
  "refundMethod": "cash"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "ret_001",
    "returnNumber": "IADE-2026-0001",
    "originalSaleId": "sale_001",
    "originalReceiptNumber": "FIS-2026-0001",
    "items": [
      {
        "productId": "prd_001",
        "productName": "Tam Yağlı Süt 1Lt",
        "quantity": 1,
        "refundAmount": 45.90,
        "reason": "Bozuk ürün"
      }
    ],
    "totalRefund": 45.90,
    "refundMethod": "cash",
    "createdAt": "2026-03-25T14:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

##### GET /api/v1/sales/returns

İade listesi döner.

- **Yetki:** `sales.view`

#### Kasa Oturumları

##### POST /api/v1/sales/sessions

Kasa oturumu açar.

- **Yetki:** `sales.manage_session`

**Request Body:**
```json
{
  "storeId": "store_01",
  "registerId": "reg_001",
  "openingBalance": 500.00
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "sess_001",
    "storeId": "store_01",
    "registerId": "reg_001",
    "cashierId": "usr_001",
    "cashierName": "Ahmet Yılmaz",
    "openingBalance": 500.00,
    "status": "open",
    "openedAt": "2026-03-25T08:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

##### PUT /api/v1/sales/sessions/{id}/close

Kasa oturumunu kapatır (Z-Raporu).

- **Yetki:** `sales.manage_session`

**Request Body:**
```json
{
  "countedCash": 2350.00,
  "notes": ""
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "sess_001",
    "status": "closed",
    "openingBalance": 500.00,
    "totalCashSales": 1900.00,
    "totalCashReturns": 45.90,
    "totalCashIn": 0,
    "totalCashOut": 0,
    "expectedCash": 2354.10,
    "countedCash": 2350.00,
    "difference": -4.10,
    "totalCardSales": 3200.00,
    "totalCardReturns": 0,
    "totalSalesCount": 85,
    "totalReturnsCount": 1,
    "openedAt": "2026-03-25T08:00:00Z",
    "closedAt": "2026-03-25T20:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

##### GET /api/v1/sales/sessions

Kasa oturum listesi döner.

- **Yetki:** `sales.view`

##### GET /api/v1/sales/sessions/{id}

Kasa oturumu detayı döner.

- **Yetki:** `sales.view`

---

### 21. Pricing Modülü

**Base Path:** `/api/v1/pricing`

#### Fiyat Listeleri

##### GET /api/v1/pricing/price-lists

Fiyat listelerini döner.

- **Yetki:** `pricing.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "pl_001",
      "name": "Genel Satış Fiyat Listesi",
      "currency": "TRY",
      "validFrom": "2026-01-01",
      "validTo": null,
      "isDefault": true,
      "itemCount": 3500,
      "isActive": true
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/pricing/price-lists

Yeni fiyat listesi oluşturur.

- **Yetki:** `pricing.create`

**Request Body:**
```json
{
  "name": "Genel Satış Fiyat Listesi",
  "currency": "TRY",
  "validFrom": "2026-01-01",
  "validTo": null,
  "isDefault": true,
  "items": [
    { "productId": "prd_001", "price": 45.90 },
    { "productId": "prd_002", "price": 32.50 }
  ]
}
```

##### PUT /api/v1/pricing/price-lists/{id}

Fiyat listesini günceller.

- **Yetki:** `pricing.edit`

##### POST /api/v1/pricing/price-lists/{id}/items

Fiyat listesine ürün ekler/günceller.

- **Yetki:** `pricing.edit`

**Request Body:**
```json
{
  "items": [
    { "productId": "prd_001", "price": 48.90 },
    { "productId": "prd_099", "price": 15.00 }
  ]
}
```

#### Mağaza Override

##### GET /api/v1/pricing/overrides

Mağaza fiyat override listesi döner.

- **Yetki:** `pricing.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| storeId | string | Mağaza filtresi |
| productId | string | Ürün filtresi |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ov_001",
      "storeId": "store_05",
      "storeName": "Taksim Mağaza",
      "productId": "prd_001",
      "productName": "Tam Yağlı Süt 1Lt",
      "basePrice": 45.90,
      "overridePrice": 47.90,
      "validFrom": "2026-03-01",
      "validTo": null
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/pricing/overrides

Yeni override oluşturur.

- **Yetki:** `pricing.create_override`

**Request Body:**
```json
{
  "storeId": "store_05",
  "items": [
    { "productId": "prd_001", "overridePrice": 47.90, "validFrom": "2026-03-01", "validTo": null }
  ]
}
```

#### Promosyonlar

##### GET /api/v1/pricing/promotions

Promosyon listesi döner.

- **Yetki:** `pricing.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | draft, active, expired, disabled |
| storeId | string | Mağaza filtresi |
| type | string | percentage, fixed_amount, buy_x_pay_y, gift |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "promo_001",
      "name": "Süt Ürünleri %15 İndirim",
      "type": "percentage",
      "value": 15,
      "startDate": "2026-03-20",
      "endDate": "2026-03-31",
      "status": "active",
      "applicableStores": ["store_01", "store_02", "store_03"],
      "conditions": {
        "minQuantity": null,
        "minAmount": null,
        "categoryIds": ["cat_sut"],
        "productIds": [],
        "brandIds": []
      },
      "priority": 1,
      "isStackable": false,
      "createdAt": "2026-03-18T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/pricing/promotions

Yeni promosyon oluşturur.

- **Yetki:** `pricing.create_promotion`

**Request Body:**
```json
{
  "name": "Süt Ürünleri %15 İndirim",
  "type": "percentage",
  "value": 15,
  "startDate": "2026-03-20",
  "endDate": "2026-03-31",
  "applicableStoreIds": ["store_01", "store_02", "store_03"],
  "conditions": {
    "minQuantity": null,
    "minAmount": null,
    "categoryIds": ["cat_sut"],
    "productIds": [],
    "brandIds": []
  },
  "priority": 1,
  "isStackable": false
}
```

**Promosyon Tipleri:**

| Tip | Açıklama | value Alanı |
|-----|----------|-------------|
| percentage | Yüzde indirimi | İndirim yüzdesi (örn. 15) |
| fixed_amount | Sabit tutar indirimi | İndirim tutarı (TL) |
| buy_x_pay_y | X al Y öde | { "buy": 3, "pay": 2 } |
| gift | Hediye ürün | { "giftProductId": "prd_099" } |

##### PUT /api/v1/pricing/promotions/{id}

Promosyonu günceller.

- **Yetki:** `pricing.edit_promotion`

##### PUT /api/v1/pricing/promotions/{id}/activate

Promosyonu aktifleştirir.

- **Yetki:** `pricing.manage_promotion`

##### PUT /api/v1/pricing/promotions/{id}/deactivate

Promosyonu devre dışı bırakır.

- **Yetki:** `pricing.manage_promotion`

---

### 22. Coupons (Kuponlar) Modülü

**Base Path:** `/api/v1/coupons`

Kupon oluşturma, yönetme ve POS'ta kullanma işlemlerini kapsar.

#### GET /api/v1/coupons

Kupon listesi döner (sayfalı, AG Grid destekli).

- **Yetki:** `coupons.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Kupon kodu veya ad ile arama |
| status | string | active, inactive, expired |
| type | string | percentage, fixed_amount, free_shipping |
| startDate | date | Geçerlilik başlangıcı filtresi |
| endDate | date | Geçerlilik bitişi filtresi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |
| sortBy | string | Sıralama alanı |
| sortDir | string | asc/desc |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cpn_001",
      "code": "YAZ2026",
      "name": "Yaz Sezonu İndirimi",
      "type": "percentage",
      "value": 10,
      "minOrderAmount": 200.00,
      "maxDiscountAmount": 50.00,
      "startDate": "2026-06-01",
      "endDate": "2026-08-31",
      "usageLimit": 1000,
      "usagePerCustomer": 1,
      "usedCount": 245,
      "applicableStoreIds": ["store_01", "store_02"],
      "applicableCategoryIds": [],
      "applicableProductIds": [],
      "status": "active",
      "createdAt": "2026-05-15T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 32, "pageNumber": 1, "pageSize": 20, "totalPages": 2 } }
}
```

#### GET /api/v1/coupons/{id}

Kupon detayını kullanım istatistikleriyle birlikte döner.

- **Yetki:** `coupons.view`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "cpn_001",
    "code": "YAZ2026",
    "name": "Yaz Sezonu İndirimi",
    "type": "percentage",
    "value": 10,
    "minOrderAmount": 200.00,
    "maxDiscountAmount": 50.00,
    "startDate": "2026-06-01",
    "endDate": "2026-08-31",
    "usageLimit": 1000,
    "usagePerCustomer": 1,
    "usedCount": 245,
    "applicableStoreIds": ["store_01", "store_02"],
    "applicableStoreNames": ["Kadıköy Mağaza", "Bakırköy Mağaza"],
    "applicableCategoryIds": [],
    "applicableProductIds": [],
    "excludedProductIds": [],
    "status": "active",
    "usageStats": {
      "totalUsed": 245,
      "totalDiscountGiven": 8750.50,
      "averageDiscountPerUse": 35.72,
      "uniqueCustomers": 230
    },
    "createdBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" },
    "createdAt": "2026-05-15T10:00:00Z",
    "updatedAt": "2026-06-20T14:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/coupons

Yeni kupon oluşturur.

- **Yetki:** `coupons.create`

**Request Body:**
```json
{
  "code": "YAZ2026",
  "name": "Yaz Sezonu İndirimi",
  "type": "percentage",
  "value": 10,
  "minOrderAmount": 200.00,
  "maxDiscountAmount": 50.00,
  "startDate": "2026-06-01",
  "endDate": "2026-08-31",
  "usageLimit": 1000,
  "usagePerCustomer": 1,
  "applicableStoreIds": ["store_01", "store_02"],
  "applicableCategoryIds": [],
  "applicableProductIds": [],
  "excludedProductIds": []
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| code | string | Evet | Benzersiz kupon kodu |
| name | string | Evet | Kupon adı |
| type | string | Evet | percentage, fixed_amount, free_shipping |
| value | decimal | Evet | İndirim değeri (yüzde veya tutar) |
| minOrderAmount | decimal | Hayır | Minimum sipariş tutarı |
| maxDiscountAmount | decimal | Hayır | Maksimum indirim tutarı |
| startDate | date | Evet | Geçerlilik başlangıcı |
| endDate | date | Evet | Geçerlilik bitişi |
| usageLimit | int | Hayır | Toplam kullanım limiti (null: sınırsız) |
| usagePerCustomer | int | Hayır | Müşteri başı kullanım limiti |
| applicableStoreIds | array | Hayır | Geçerli mağazalar (boş: tümü) |
| applicableCategoryIds | array | Hayır | Geçerli kategoriler (boş: tümü) |
| applicableProductIds | array | Hayır | Geçerli ürünler (boş: tümü) |
| excludedProductIds | array | Hayır | Hariç tutulan ürünler |

**Response (201):** Oluşturulan kupon nesnesi

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 409 | DUPLICATE_COUPON_CODE | Bu kupon kodu zaten mevcut |
| 400 | INVALID_DATE_RANGE | Başlangıç tarihi bitiş tarihinden sonra olamaz |
| 400 | INVALID_COUPON_VALUE | Yüzde değeri 0-100 arasında olmalı |

#### PUT /api/v1/coupons/{id}

Kupon bilgilerini günceller.

- **Yetki:** `coupons.edit`

**Request Body:** POST ile aynı alanlar (code hariç, code değiştirilemez)

**Response (200):** Güncellenmiş kupon nesnesi

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Kupon bulunamadı |
| 422 | COUPON_EXPIRED | Süresi dolmuş kupon güncellenemez |

#### PUT /api/v1/coupons/{id}/deactivate

Kuponu devre dışı bırakır.

- **Yetki:** `coupons.manage`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "cpn_001",
    "code": "YAZ2026",
    "status": "inactive",
    "deactivatedAt": "2026-07-15T12:00:00Z",
    "deactivatedBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" }
  },
  "errors": [],
  "meta": {}
}
```

#### DELETE /api/v1/coupons/{id}

Kuponu siler (hiç kullanılmamışsa kalıcı siler, kullanılmışsa soft delete).

- **Yetki:** `coupons.delete`

**Response (204):** No Content

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Kupon bulunamadı |
| 422 | COUPON_IN_USE | Aktif kullanımda olan kupon silinemez |

#### POST /api/v1/pos/validate-coupon

POS'ta kupon doğrulama. Kuponun geçerli olup olmadığını kontrol eder.

- **Yetki:** `pos.sell`

**Request Body:**
```json
{
  "couponCode": "YAZ2026",
  "storeId": "store_01",
  "customerId": "cust_001",
  "cartTotal": 350.00,
  "cartItems": [
    { "productId": "prd_001", "quantity": 2, "unitPrice": 45.90 },
    { "productId": "prd_045", "quantity": 1, "unitPrice": 120.00 }
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "isValid": true,
    "couponId": "cpn_001",
    "couponCode": "YAZ2026",
    "discountType": "percentage",
    "discountValue": 10,
    "calculatedDiscount": 35.00,
    "maxDiscountAmount": 50.00,
    "applicableItems": [
      { "productId": "prd_001", "discount": 9.18 },
      { "productId": "prd_045", "discount": 12.00 }
    ],
    "message": "Kupon geçerli. %10 indirim uygulanabilir."
  },
  "errors": [],
  "meta": {}
}
```

**Geçersiz Kupon Yanıtı (200):**
```json
{
  "success": true,
  "data": {
    "isValid": false,
    "couponCode": "GECERSIZ123",
    "reason": "COUPON_NOT_FOUND",
    "message": "Kupon kodu bulunamadı."
  },
  "errors": [],
  "meta": {}
}
```

**Olası `reason` Değerleri:**

| Kod | Açıklama |
|-----|----------|
| COUPON_NOT_FOUND | Kupon kodu bulunamadı |
| COUPON_EXPIRED | Kupon süresi dolmuş |
| COUPON_INACTIVE | Kupon devre dışı |
| COUPON_USAGE_LIMIT_REACHED | Toplam kullanım limiti aşıldı |
| COUPON_CUSTOMER_LIMIT_REACHED | Müşteri kullanım limiti aşıldı |
| COUPON_MIN_AMOUNT_NOT_MET | Minimum sipariş tutarına ulaşılmadı |
| COUPON_STORE_NOT_APPLICABLE | Kupon bu mağazada geçerli değil |
| COUPON_NO_APPLICABLE_ITEMS | Sepette kupona uygun ürün yok |

#### POST /api/v1/pos/apply-coupon

Satışa kupon uygular.

- **Yetki:** `pos.sell`

**Request Body:**
```json
{
  "saleId": "sale_abc123",
  "couponCode": "YAZ2026",
  "customerId": "cust_001"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "saleId": "sale_abc123",
    "couponId": "cpn_001",
    "couponCode": "YAZ2026",
    "discountApplied": 35.00,
    "newTotal": 315.00,
    "appliedAt": "2026-07-10T14:25:00Z"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | SALE_NOT_FOUND | Satış bulunamadı |
| 422 | COUPON_ALREADY_APPLIED | Bu satışa zaten kupon uygulanmış |
| 422 | COUPON_VALIDATION_FAILED | Kupon doğrulaması başarısız |

---

### 23. Price Labels (Fiyat Etiketleri) Modülü

**Base Path:** `/api/v1/price-labels`

Fiyat etiketi oluşturma, yazdırma ve yönetim işlemlerini kapsar. Fiyat değişikliklerinde otomatik veya manuel etiket batch'leri oluşturulur.

#### GET /api/v1/price-labels/batches

Etiket batch listesi döner.

- **Yetki:** `price_labels.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| storeId | string | Mağaza filtresi |
| status | string | pending, partially_printed, completed |
| source | string | price_change, manual, promotion |
| startDate | date | Oluşturulma başlangıcı |
| endDate | date | Oluşturulma bitişi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "plb_001",
      "storeId": "store_01",
      "storeName": "Kadıköy Mağaza",
      "source": "price_change",
      "status": "pending",
      "totalItems": 15,
      "printedItems": 0,
      "createdAt": "2026-04-01T08:00:00Z",
      "createdBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" }
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 28, "pageNumber": 1, "pageSize": 20, "totalPages": 2 } }
}
```

#### GET /api/v1/price-labels/batches/{id}

Batch detayını etiket kalemleriyle birlikte döner.

- **Yetki:** `price_labels.view`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "plb_001",
    "storeId": "store_01",
    "storeName": "Kadıköy Mağaza",
    "source": "price_change",
    "status": "pending",
    "totalItems": 15,
    "printedItems": 0,
    "items": [
      {
        "id": "pli_001",
        "productId": "prd_001",
        "productName": "Tam Yağlı Süt 1Lt",
        "barcode": "8690000000001",
        "oldPrice": 45.90,
        "newPrice": 48.90,
        "unit": "Adet",
        "shelfLocation": "A-03-02",
        "isPrinted": false,
        "labelSize": "standard"
      },
      {
        "id": "pli_002",
        "productId": "prd_045",
        "productName": "Ayçiçek Yağı 2Lt",
        "barcode": "8690000000045",
        "oldPrice": 120.00,
        "newPrice": 125.00,
        "unit": "Adet",
        "shelfLocation": "B-01-05",
        "isPrinted": false,
        "labelSize": "standard"
      }
    ],
    "createdAt": "2026-04-01T08:00:00Z",
    "createdBy": { "id": "usr_001", "fullName": "Ahmet Yılmaz" }
  },
  "errors": [],
  "meta": {}
}
```

#### PUT /api/v1/price-labels/items/{id}/mark-printed

Etiketi yazdırıldı olarak işaretler.

- **Yetki:** `price_labels.print`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "pli_001",
    "isPrinted": true,
    "printedAt": "2026-04-01T09:30:00Z",
    "printedBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
    "batchStatus": "partially_printed",
    "batchProgress": "1/15"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Etiket kalemi bulunamadı |
| 422 | LABEL_ALREADY_PRINTED | Etiket zaten yazdırılmış |

#### POST /api/v1/price-labels/generate

Manuel etiket batch'i oluşturur.

- **Yetki:** `price_labels.create`

**Request Body:**
```json
{
  "storeId": "store_01",
  "reason": "Raf düzenlemesi sonrası etiket yenileme",
  "items": [
    { "productId": "prd_001", "labelSize": "standard", "quantity": 1 },
    { "productId": "prd_045", "labelSize": "large", "quantity": 2 },
    { "productId": "prd_099", "labelSize": "standard", "quantity": 1 }
  ]
}
```

| Alan | Tip | Zorunlu | Açıklama |
|------|-----|---------|----------|
| storeId | string | Evet | Mağaza ID |
| reason | string | Hayır | Batch oluşturma nedeni |
| items | array | Evet | Etiket kalemleri |
| items[].productId | string | Evet | Ürün ID |
| items[].labelSize | string | Hayır | standard, large, small (varsayılan: standard) |
| items[].quantity | int | Hayır | Etiket adedi (varsayılan: 1) |

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "plb_005",
    "storeId": "store_01",
    "storeName": "Kadıköy Mağaza",
    "source": "manual",
    "status": "pending",
    "totalItems": 4,
    "printedItems": 0,
    "reason": "Raf düzenlemesi sonrası etiket yenileme",
    "createdAt": "2026-04-01T10:00:00Z"
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | PRODUCT_NOT_FOUND | Belirtilen ürün bulunamadı |
| 400 | INVALID_LABEL_SIZE | Geçersiz etiket boyutu |

#### GET /api/v1/price-labels/batches/{id}/print-data

Batch için yazdırma verisini PDF formatında döner.

- **Yetki:** `price_labels.print`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| format | string | pdf (varsayılan), zpl |
| onlyUnprinted | boolean | Sadece yazdırılmamış etiketler (varsayılan: true) |

**Response (200):**
- **Content-Type:** `application/pdf`
- PDF dosyası binary olarak döner.

**Alternatif JSON Response (format=json):**
```json
{
  "success": true,
  "data": {
    "batchId": "plb_001",
    "printJobId": "pj_001",
    "labels": [
      {
        "productName": "Tam Yağlı Süt 1Lt",
        "barcode": "8690000000001",
        "price": 48.90,
        "unit": "Adet",
        "vatRate": 10,
        "shelfLocation": "A-03-02",
        "labelSize": "standard",
        "priceValidFrom": "2026-04-01"
      }
    ],
    "totalLabels": 15
  },
  "errors": [],
  "meta": {}
}
```

**Hata Durumları:**

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 404 | NOT_FOUND | Batch bulunamadı |
| 422 | BATCH_ALREADY_COMPLETED | Tüm etiketler zaten yazdırılmış |

---

### 24. Counting Modülü

**Base Path:** `/api/v1/counting`

#### GET /api/v1/counting

Sayım listesi döner.

- **Yetki:** `counting.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | draft, in_progress, completed, approved |
| locationId | string | Lokasyon filtresi |
| type | string | full, category, random |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cnt_001",
      "name": "Mart 2026 Genel Sayım",
      "type": "full",
      "status": "in_progress",
      "location": { "id": "wh_001", "name": "Merkez Depo" },
      "plannedDate": "2026-03-25",
      "assignedTo": { "id": "usr_020", "fullName": "Depo Personeli" },
      "totalItems": 3500,
      "countedItems": 1200,
      "progress": 34.3,
      "createdAt": "2026-03-24T10:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

#### POST /api/v1/counting

Yeni sayım oluşturur.

- **Yetki:** `counting.create`

**Request Body:**
```json
{
  "name": "Mart 2026 Genel Sayım",
  "type": "full",
  "locationId": "wh_001",
  "plannedDate": "2026-03-25",
  "assignedToId": "usr_020",
  "categoryIds": [],
  "lockMovements": true
}
```

**Response (201):** Oluşturulan sayım nesnesi

#### GET /api/v1/counting/{id}

Sayım detayı döner (kalemler dahil).

- **Yetki:** `counting.view`

#### PUT /api/v1/counting/{id}/start

Sayımı başlatır.

- **Yetki:** `counting.manage`

#### POST /api/v1/counting/{id}/items

Sayım kalemi ekler/günceller (mobil uygulamadan).

- **Yetki:** `counting.count`

**Request Body:**
```json
{
  "items": [
    { "productId": "prd_001", "barcode": "8690000000001", "countedQuantity": 245 },
    { "productId": "prd_002", "barcode": "8690000000002", "countedQuantity": 120 }
  ]
}
```

#### GET /api/v1/counting/{id}/results

Sayım sonuçlarını (fark raporu) döner.

- **Yetki:** `counting.view`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "countingId": "cnt_001",
    "name": "Mart 2026 Genel Sayım",
    "summary": {
      "totalItems": 3500,
      "matchedItems": 3200,
      "positiveVarianceItems": 120,
      "negativeVarianceItems": 180,
      "totalPositiveVarianceValue": 5600.00,
      "totalNegativeVarianceValue": -12300.00
    },
    "variances": [
      {
        "productId": "prd_045",
        "productName": "Ayçiçek Yağı 2Lt",
        "systemQuantity": 100,
        "countedQuantity": 95,
        "variance": -5,
        "variancePercent": -5.0,
        "varianceValue": -449.50
      }
    ]
  },
  "errors": [],
  "meta": {}
}
```

#### PUT /api/v1/counting/{id}/approve

Sayım sonuçlarını onaylar (stok düzeltmeleri uygulanır).

- **Yetki:** `counting.approve`

**Request Body:**
```json
{
  "approvedVariances": ["prd_045", "prd_078"],
  "rejectedVariances": [],
  "notes": "Onaylandı, fire kaydı oluşturulsun"
}
```

---

### 25. Waste Modülü

**Base Path:** `/api/v1/waste`

#### GET /api/v1/waste

Fire listesi döner.

- **Yetki:** `waste.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| status | string | pending, approved, rejected |
| locationId | string | Lokasyon filtresi |
| reason | string | spoilage, breakage, expiry, damage, other |
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "waste_001",
      "number": "FIRE-2026-0001",
      "status": "approved",
      "location": { "id": "store_01", "name": "Kadıköy Mağaza" },
      "product": { "id": "prd_001", "name": "Tam Yağlı Süt 1Lt", "sku": "SUT-TY-1LT" },
      "quantity": 5,
      "unitCost": 35.00,
      "totalCost": 175.00,
      "reason": "expiry",
      "notes": "SKT dolmuş ürünler",
      "photos": [
        { "id": "photo_001", "url": "https://cdn.market.com/waste/photo_001.jpg" }
      ],
      "reportedBy": { "id": "usr_015", "fullName": "Depo Personeli" },
      "approvedBy": { "id": "usr_010", "fullName": "Fatma Şahin" },
      "createdAt": "2026-03-25T09:00:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 320 } }
}
```

#### POST /api/v1/waste

Yeni fire kaydı oluşturur.

- **Yetki:** `waste.create`

**Request Body:**
```json
{
  "locationId": "store_01",
  "productId": "prd_001",
  "quantity": 5,
  "reason": "expiry",
  "notes": "SKT dolmuş ürünler",
  "photos": ["base64_encoded_image_data"]
}
```

| reason | Açıklama |
|--------|----------|
| spoilage | Bozulma |
| breakage | Kırılma |
| expiry | SKT dolumu |
| damage | Hasar |
| other | Diğer |

**Response (201):** Oluşturulan fire nesnesi

#### GET /api/v1/waste/{id}

Fire detayı döner.

- **Yetki:** `waste.view`

#### PUT /api/v1/waste/{id}/approve

Fire kaydını onaylar (stoktan düşüm yapılır).

- **Yetki:** `waste.approve`

#### PUT /api/v1/waste/{id}/reject

Fire kaydını reddeder.

- **Yetki:** `waste.approve`

**Request Body:**
```json
{
  "reason": "Kanıt yetersiz, tekrar kontrol edilmeli"
}
```

---

### 26. Finance Modülü

**Base Path:** `/api/v1/finance`

#### Cari Hesaplar

##### GET /api/v1/finance/accounts

Cari hesap listesi döner.

- **Yetki:** `finance.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| search | string | Hesap adı, tedarikçi adı |
| type | string | supplier, customer |
| hasBalance | boolean | Bakiyesi olan hesaplar |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "acc_001",
      "type": "supplier",
      "name": "ABC Gıda A.Ş.",
      "supplierId": "sup_001",
      "debit": 50000.00,
      "credit": 35000.00,
      "balance": -15000.00,
      "currency": "TRY"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### GET /api/v1/finance/accounts/{id}

Cari hesap detayı döner (hareketler dahil).

- **Yetki:** `finance.view`

##### GET /api/v1/finance/accounts/{id}/transactions

Cari hesap hareketlerini listeler.

- **Yetki:** `finance.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "txn_001",
      "date": "2026-03-25",
      "type": "invoice",
      "description": "PO-2026-0001 Fatura",
      "debit": 10835.00,
      "credit": 0,
      "balance": -10835.00,
      "referenceType": "PurchaseOrder",
      "referenceId": "po_001"
    },
    {
      "id": "txn_002",
      "date": "2026-03-20",
      "type": "payment",
      "description": "Havale ödemesi",
      "debit": 0,
      "credit": 5000.00,
      "balance": -5835.00,
      "referenceType": "Payment",
      "referenceId": "pay_001"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/finance/accounts/{id}/transactions

Cari hesaba hareket ekler.

- **Yetki:** `finance.create_transaction`

**Request Body:**
```json
{
  "date": "2026-03-25",
  "type": "payment",
  "description": "Havale ödemesi",
  "amount": 5000.00,
  "direction": "credit"
}
```

#### Banka Hesapları

##### GET /api/v1/finance/bank-accounts

Banka hesaplarını listeler.

- **Yetki:** `finance.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "bank_001",
      "bankName": "Ziraat Bankası",
      "branchName": "Kadıköy Şubesi",
      "accountNumber": "1234567890",
      "iban": "TR000000000000001234567890",
      "currency": "TRY",
      "balance": 150000.00,
      "isActive": true
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/finance/bank-accounts

Banka hesabı oluşturur.

- **Yetki:** `finance.create`

**Request Body:**
```json
{
  "bankName": "Ziraat Bankası",
  "branchName": "Kadıköy Şubesi",
  "accountNumber": "1234567890",
  "iban": "TR000000000000001234567890",
  "currency": "TRY",
  "initialBalance": 0
}
```

##### GET /api/v1/finance/bank-accounts/{id}/transactions

Banka hesabı hareketlerini listeler.

- **Yetki:** `finance.view`

##### POST /api/v1/finance/bank-accounts/{id}/transactions

Banka hesabına hareket ekler.

- **Yetki:** `finance.create_transaction`

#### Kasa (Nakit)

##### GET /api/v1/finance/cash-registers

Nakit kasa listesi döner.

- **Yetki:** `finance.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cash_001",
      "name": "Kadıköy Mağaza Kasası",
      "storeId": "store_01",
      "storeName": "Kadıköy Mağaza",
      "balance": 5200.00,
      "currency": "TRY"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### GET /api/v1/finance/cash-registers/{id}/transactions

Nakit kasa hareketlerini listeler.

- **Yetki:** `finance.view`

##### POST /api/v1/finance/cash-registers/{id}/transactions

Nakit kasaya hareket ekler (para giriş/çıkış).

- **Yetki:** `finance.create_transaction`

**Request Body:**
```json
{
  "date": "2026-03-25",
  "type": "withdrawal",
  "description": "Bankaya yatırma",
  "amount": 3000.00,
  "bankAccountId": "bank_001"
}
```

---

### 27. Reports Modülü

**Base Path:** `/api/v1/reports`

#### Dashboard

##### GET /api/v1/reports/dashboard

Dashboard verilerini döner.

- **Yetki:** `reports.view`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| storeId | string | Mağaza filtresi (boş = tüm mağazalar) |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "todaySales": { "amount": 125000.00, "count": 450 },
    "weeklySalesTrend": [
      { "date": "2026-03-19", "amount": 110000 },
      { "date": "2026-03-20", "amount": 115000 },
      { "date": "2026-03-21", "amount": 130000 },
      { "date": "2026-03-22", "amount": 140000 },
      { "date": "2026-03-23", "amount": 95000 },
      { "date": "2026-03-24", "amount": 120000 },
      { "date": "2026-03-25", "amount": 125000 }
    ],
    "stockAlertCount": 23,
    "pendingOrders": { "purchaseOrders": 5, "transfers": 3 },
    "activeRegisters": { "open": 18, "total": 36 },
    "todayWaste": { "amount": 450.00, "count": 8 },
    "recentTransactions": [],
    "lowStockProducts": [],
    "pendingApprovals": [],
    "expiringProducts": []
  },
  "errors": [],
  "meta": {}
}
```

#### Satış Raporları

##### GET /api/v1/reports/sales

Satış raporu döner.

- **Yetki:** `reports.view_sales`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| storeId | string | Mağaza filtresi |
| categoryId | string | Kategori filtresi |
| productId | string | Ürün filtresi |
| groupBy | string | day, week, month, store, category, product, cashier |
| format | string | json, xlsx, pdf, csv |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalSales": 3750000.00,
      "totalReturns": 45000.00,
      "netSales": 3705000.00,
      "totalTransactions": 12500,
      "averageTransaction": 296.40
    },
    "breakdown": [
      {
        "label": "2026-03-01",
        "salesAmount": 125000.00,
        "returnAmount": 1500.00,
        "netAmount": 123500.00,
        "transactionCount": 420
      }
    ]
  },
  "errors": [],
  "meta": {}
}
```

##### GET /api/v1/reports/sales/products

Ürün satış performans raporu döner.

- **Yetki:** `reports.view_sales`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| storeId | string | Mağaza filtresi |
| categoryId | string | Kategori filtresi |
| sortBy | string | quantity, amount, profit |
| limit | int | Top N ürün |

##### GET /api/v1/reports/sales/stores

Mağaza performans raporu döner.

- **Yetki:** `reports.view_sales`

##### GET /api/v1/reports/sales/cashiers

Kasiyer performans raporu döner.

- **Yetki:** `reports.view_sales`

#### Stok Raporları

##### GET /api/v1/reports/inventory/status

Stok durum raporu döner.

- **Yetki:** `reports.view_inventory`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| locationId | string | Lokasyon filtresi |
| categoryId | string | Kategori filtresi |
| status | string | all, critical, zero |
| format | string | json, xlsx, pdf, csv |

##### GET /api/v1/reports/inventory/movements

Stok hareket raporu döner.

- **Yetki:** `reports.view_inventory`

##### GET /api/v1/reports/inventory/expiry

SKT raporu döner.

- **Yetki:** `reports.view_inventory`

##### GET /api/v1/reports/inventory/waste

Fire raporu döner.

- **Yetki:** `reports.view_inventory`

#### Satın Alma Raporları

##### GET /api/v1/reports/procurement

Satın alma raporu döner.

- **Yetki:** `reports.view_procurement`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| startDate | date | Başlangıç tarihi |
| endDate | date | Bitiş tarihi |
| supplierId | string | Tedarikçi filtresi |
| groupBy | string | supplier, product, month |
| format | string | json, xlsx, pdf, csv |

---

### 28. System Modülü

**Base Path:** `/api/v1/system`

#### Ayarlar

##### GET /api/v1/system/settings

Sistem ayarlarını döner.

- **Yetki:** `system.view`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "company": {
      "name": "Market Zinciri A.Ş.",
      "taxNumber": "1234567890",
      "taxOffice": "Büyük Mükellefler",
      "address": "Merkez Mah. Ticaret Cad. No:1 İstanbul",
      "phone": "02121234567",
      "email": "info@market.com"
    },
    "pos": {
      "maxManualDiscount": 15,
      "requireManagerApprovalAbove": 10,
      "returnTimeLimit": 15,
      "receiptFooterText": "Bizi tercih ettiğiniz için teşekkürler!",
      "pointsPerTL": 1,
      "pointValueTL": 0.01
    },
    "inventory": {
      "defaultMinStock": 10,
      "defaultMaxStock": 1000,
      "countVarianceThreshold": 5,
      "expiryWarningDays": 30,
      "expiryCriticalDays": 7
    },
    "procurement": {
      "autoCreateRequestOnLowStock": true,
      "poApprovalRequired": true,
      "poApprovalThreshold": 10000
    }
  },
  "errors": [],
  "meta": {}
}
```

##### PUT /api/v1/system/settings

Sistem ayarlarını günceller.

- **Yetki:** `system.manage`

**Request Body:** Yukarıdaki response formatında güncellenecek alanlar

#### Audit Log

##### GET /api/v1/system/audit-logs

Audit log kayıtlarını listeler.

- **Yetki:** `system.view_audit`

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| userId | string | Kullanıcı filtresi |
| module | string | Modül filtresi (products, sales, inventory vb.) |
| action | string | İşlem tipi (create, update, delete, approve) |
| startDate | datetime | Başlangıç tarihi |
| endDate | datetime | Bitiş tarihi |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "log_001",
      "userId": "usr_001",
      "userName": "Ahmet Yılmaz",
      "module": "products",
      "action": "update",
      "entityType": "Product",
      "entityId": "prd_001",
      "description": "Ürün fiyatı güncellendi",
      "changes": {
        "salePrice": { "old": 42.90, "new": 45.90 }
      },
      "ipAddress": "192.168.1.100",
      "userAgent": "Mozilla/5.0...",
      "createdAt": "2026-03-25T10:30:00Z"
    }
  ],
  "errors": [],
  "meta": { "pagination": { "totalCount": 150000 } }
}
```

#### Bildirimler

##### GET /api/v1/system/notifications

Kullanıcı bildirimlerini listeler.

- **Yetki:** Giriş yapmış kullanıcı

**Query Parametreleri:**

| Parametre | Tip | Açıklama |
|-----------|-----|----------|
| isRead | boolean | Okunma durumu |
| type | string | alert, approval, info |
| pageNumber | int | Sayfa no |
| pageSize | int | Sayfa boyutu |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "notif_001",
      "type": "alert",
      "title": "Düşük Stok Uyarısı",
      "message": "Ayçiçek Yağı 2Lt - Bakırköy Mağaza stoku kritik seviyede (5 adet)",
      "isRead": false,
      "actionUrl": "/inventory?productId=prd_045&locationId=store_03",
      "createdAt": "2026-03-25T06:00:00Z"
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### PUT /api/v1/system/notifications/{id}/read

Bildirimi okundu olarak işaretler.

- **Yetki:** Giriş yapmış kullanıcı

##### PUT /api/v1/system/notifications/read-all

Tüm bildirimleri okundu olarak işaretler.

- **Yetki:** Giriş yapmış kullanıcı

#### Arka Plan İşleri

##### GET /api/v1/system/background-jobs

Arka plan işlerini listeler.

- **Yetki:** `system.view`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "job_001",
      "name": "Günlük Stok Alarm Kontrolü",
      "type": "scheduled",
      "schedule": "0 6 * * *",
      "lastRun": "2026-03-25T06:00:00Z",
      "lastStatus": "completed",
      "nextRun": "2026-03-26T06:00:00Z",
      "isEnabled": true
    },
    {
      "id": "job_002",
      "name": "SKT Kontrol",
      "type": "scheduled",
      "schedule": "0 7 * * *",
      "lastRun": "2026-03-25T07:00:00Z",
      "lastStatus": "completed",
      "nextRun": "2026-03-26T07:00:00Z",
      "isEnabled": true
    },
    {
      "id": "job_003",
      "name": "Fiyat Listesi Güncelleme",
      "type": "manual",
      "lastRun": "2026-03-24T10:00:00Z",
      "lastStatus": "completed",
      "isEnabled": true
    }
  ],
  "errors": [],
  "meta": {}
}
```

##### POST /api/v1/system/background-jobs/{id}/run

Arka plan işini manuel tetikler.

- **Yetki:** `system.manage`

##### PUT /api/v1/system/background-jobs/{id}/toggle

Arka plan işini etkinleştirir/devre dışı bırakır.

- **Yetki:** `system.manage`

---

## HATA KODLARI TABLOSU

### İş Kuralı Hataları (422 Unprocessable Entity)

| Kod | Açıklama | Detay |
|-----|----------|-------|
| INSUFFICIENT_STOCK | Yetersiz stok | Transfer veya satışta stok yeterli değil |
| DUPLICATE_BARCODE | Mükerrer barkod | Aynı barkod başka ürüne tanımlı |
| DUPLICATE_SKU | Mükerrer SKU | Aynı SKU başka ürüne tanımlı |
| PO_ALREADY_COMPLETED | PO tamamlanmış | Tamamlanan PO'ya mal kabul yapılamaz |
| PO_CANCELLED | PO iptal edilmiş | İptal edilen PO'ya işlem yapılamaz |
| SESSION_ALREADY_OPEN | Oturum zaten açık | Aynı kasada açık oturum var |
| SESSION_NOT_FOUND | Oturum bulunamadı | Geçersiz veya kapalı oturum |
| TRANSFER_ALREADY_SHIPPED | Transfer zaten sevk edilmiş | Sevk edilen transferde değişiklik yapılamaz |
| COUNTING_IN_PROGRESS | Aktif sayım var | Aynı lokasyonda başka sayım devam ediyor |
| COUNTING_LOCKED | Stok kilitli | Sayım sırasında stok hareketi yapılamaz |
| CARD_BLOCKED | Kart bloke | Bloke edilmiş kartla işlem yapılamaz |
| CARD_INSUFFICIENT_BALANCE | Yetersiz kart bakiyesi | Kart bakiyesi yeterli değil |
| PROMOTION_CONFLICT | Promosyon çakışması | Çakışan promosyon kuralları |
| RETURN_TIME_EXCEEDED | İade süresi aşıldı | İade süresi (gün) dolmuş |
| DISCOUNT_LIMIT_EXCEEDED | İndirim limiti aşıldı | Maksimum indirim oranı aşıldı |
| CANNOT_DELETE_WITH_STOCK | Stoklu ürün silinemez | Stok hareketi olan ürün silinemez |
| CANNOT_DELETE_WITH_CHILDREN | Alt kayıt var | Alt kategorisi/kaydı olan öğe silinemez |
| CANNOT_DELETE_SYSTEM_ROLE | Sistem rolü silinemez | Sistem varsayılan rolleri silinemez |
| LOT_EXPIRED | Lot süresi dolmuş | SKT'si geçmiş lot ile işlem yapılamaz |
| MAX_STOCK_EXCEEDED | Maksimum stok aşıldı | Lokasyon kapasitesi veya max stok aşıldı |

### Validasyon Hataları (400 Bad Request)

| Kod | Açıklama | Detay |
|-----|----------|-------|
| REQUIRED_FIELD | Zorunlu alan | Belirtilen alan boş olamaz |
| INVALID_FORMAT | Geçersiz format | Beklenen formata uygun değil (e-posta, telefon vb.) |
| INVALID_DATE_RANGE | Geçersiz tarih aralığı | Başlangıç tarihi bitiş tarihinden sonra |
| INVALID_QUANTITY | Geçersiz miktar | Miktar 0 veya negatif olamaz |
| INVALID_PRICE | Geçersiz fiyat | Fiyat negatif olamaz |
| INVALID_BARCODE | Geçersiz barkod | Barkod formatı geçersiz |
| INVALID_ENUM_VALUE | Geçersiz değer | Kabul edilen değerler dışında |
| MAX_LENGTH_EXCEEDED | Maksimum uzunluk aşıldı | Alan karakter sınırı aşıldı |
| INVALID_PAGE_SIZE | Geçersiz sayfa boyutu | PageSize 1-100 arasında olmalı |
| INVALID_JSON | Geçersiz JSON | Request body JSON formatında değil |

### Yetki Hataları

| HTTP Kodu | Kod | Açıklama |
|-----------|-----|----------|
| 401 | TOKEN_EXPIRED | Token süresi dolmuş, yenileyin |
| 401 | TOKEN_INVALID | Token geçersiz |
| 401 | TOKEN_MISSING | Authorization header eksik |
| 403 | INSUFFICIENT_PERMISSIONS | Bu işlem için yetkiniz yok |
| 403 | STORE_ACCESS_DENIED | Bu mağazaya erişim yetkiniz yok |
| 403 | MANAGER_APPROVAL_REQUIRED | Yönetici onayı gerekli |
| 429 | RATE_LIMIT_EXCEEDED | Çok fazla istek, lütfen bekleyin |

### Örnek Hata Yanıtı

```json
{
  "success": false,
  "data": null,
  "errors": [
    {
      "type": "https://api.market.com/errors/business-rule",
      "title": "İş Kuralı Hatası",
      "status": 422,
      "detail": "Ürün stoku yetersiz. Mevcut: 5, İstenen: 10",
      "instance": "/api/v1/transfers/orders",
      "extensions": {
        "code": "INSUFFICIENT_STOCK",
        "productId": "prd_045",
        "productName": "Ayçiçek Yağı 2Lt",
        "availableStock": 5,
        "requestedQuantity": 10,
        "locationId": "wh_001"
      }
    }
  ],
  "meta": {
    "timestamp": "2026-03-25T10:30:00Z",
    "requestId": "req_xyz789"
  }
}
```

---

*Bu API sözleşmesi, Perakende ERP + POS Sistemi'nin tüm modüllerini kapsar. API değişikliklerinde versiyon numarası artırılır ve geriye dönük uyumluluk korunur.*
