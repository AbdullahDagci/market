namespace ERP.Application.Features.Integration.DTOs;

public record WebhookDto(Guid Id, string Name, string Url, string EventTypes, bool IsActive, DateTime CreatedAt);
public record WebhookDetailDto(Guid Id, string Name, string Url, string EventTypes, bool IsActive, string? Secret, string? Headers, DateTime CreatedAt, List<WebhookDeliveryDto> RecentDeliveries);
public record CreateWebhookRequest(string Name, string Url, string EventTypes, string? Secret, string? Headers);
public record UpdateWebhookRequest(string Name, string Url, string EventTypes, bool IsActive, string? Secret, string? Headers);

public record WebhookDeliveryDto(Guid Id, Guid WebhookId, string EventType, string Payload, int? ResponseCode, bool Success, int AttemptCount, DateTime? DeliveredAt);
