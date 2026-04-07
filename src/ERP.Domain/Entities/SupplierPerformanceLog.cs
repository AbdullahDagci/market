namespace ERP.Domain.Entities;

public class SupplierPerformanceLog
{
    public Guid Id { get; set; }
    public Guid SupplierId { get; set; }
    public SupplierPerformanceEventType EventType { get; set; }
    public string? ReferenceDocumentType { get; set; }
    public Guid? ReferenceDocumentId { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation
    public Supplier Supplier { get; set; } = null!;
}
