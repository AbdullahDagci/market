using ERP.Domain.Features.Integration.Enums;

namespace ERP.Application.Features.Integration.DTOs;

public record OutboxMessageDto(Guid Id, string EventType, string Payload, OutboxMessageStatus Status, int RetryCount, DateTime? NextRetryAt, string? Error, DateTime? ProcessedAt, DateTime CreatedAt);
