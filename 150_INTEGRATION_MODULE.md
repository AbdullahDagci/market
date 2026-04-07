# 150_INTEGRATION_MODULE

## Kapsam
Entegrasyon modülünü uygula: outbox pattern, webhook, entegrasyon loglama.

## Entity'ler
- **OutboxMessage**: Id, EventType, Payload (JSON), CreatedAt, ProcessedAt, RetryCount, LastError, Status (Pending, Processing, Completed, Failed)
- **IntegrationLog**: Direction (Inbound/Outbound), Endpoint, Method, RequestBody, ResponseBody, StatusCode, Duration, CreatedAt, CorrelationId
- **WebhookDelivery**: WebhookUrl, EventType, Payload, StatusCode, Attempts, LastAttemptAt, NextRetryAt, Status

## İş Kuralları
- Outbox pattern: domain event → outbox'a yaz → arka plan iş ile işle
- Retry: max 5 deneme, exponential backoff (1s, 5s, 30s, 2m, 10m)
- Dead letter: 5 deneme sonrası Failed durumuna geç
- Tüm dış servis çağrıları IntegrationLog'a yazılır
- Webhook: yapılandırılabilir URL'lere event gönderimi

## API Endpoint'leri
```
GET /api/v1/integration/outbox          → sayfalı (status filtre)
GET /api/v1/integration/logs            → sayfalı, AG Grid uyumlu
POST /api/v1/integration/outbox/{id}/retry → manuel retry

GET /api/v1/webhooks                    → yapılandırılmış webhook listesi
POST /api/v1/webhooks                   → 201
GET /api/v1/webhooks/{id}/deliveries    → gönderim geçmişi
```

## Kabul Kriterleri
- [ ] Outbox pattern çalışıyor (event → outbox → işleme)
- [ ] Retry mekanizması exponential backoff ile
- [ ] Dead letter 5 denemeden sonra
- [ ] IntegrationLog tüm dış çağrıları kaydediyor
- [ ] Testler geçiyor
