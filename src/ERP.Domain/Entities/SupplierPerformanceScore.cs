using ERP.Domain.Common;

namespace ERP.Domain.Entities;

public class SupplierPerformanceScore : BaseEntity
{
    public Guid SupplierId { get; set; }
    public string Period { get; set; } = string.Empty; // YYYY-MM
    public decimal DeliveryOnTimeRate { get; set; }
    public decimal QuantityAccuracyRate { get; set; }
    public decimal QualityScore { get; set; }
    public decimal PriceCompetitivenessScore { get; set; }
    public decimal OverallScore { get; set; }
    public DateTime EvaluatedAt { get; set; }
    public string? EvaluatedBy { get; set; }

    // Navigation
    public Supplier Supplier { get; set; } = null!;
}
