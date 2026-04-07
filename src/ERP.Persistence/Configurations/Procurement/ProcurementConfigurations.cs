using ERP.Domain.Features.Procurement.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Procurement;

public class PurchaseRequestConfiguration : IEntityTypeConfiguration<PurchaseRequest>
{
    public void Configure(EntityTypeBuilder<PurchaseRequest> builder)
    {
        builder.ToTable("purchase_requests");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.RequestNumber).IsUnique();
        builder.HasIndex(x => x.Status);

        builder.Property(x => x.RequestNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.RequestedBy).HasMaxLength(200);
        builder.Property(x => x.DepartmentOrStore).HasMaxLength(200);
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.ApprovedBy).HasMaxLength(200);
        builder.Property(x => x.RejectionReason).HasMaxLength(1000);
    }
}

public class PurchaseRequestLineConfiguration : IEntityTypeConfiguration<PurchaseRequestLine>
{
    public void Configure(EntityTypeBuilder<PurchaseRequestLine> builder)
    {
        builder.ToTable("purchase_request_lines");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.PurchaseRequestId);

        builder.Property(x => x.RequestedQuantity).HasPrecision(18, 4);
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasOne(x => x.PurchaseRequest)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.PurchaseRequestId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class RequestForQuotationConfiguration : IEntityTypeConfiguration<RequestForQuotation>
{
    public void Configure(EntityTypeBuilder<RequestForQuotation> builder)
    {
        builder.ToTable("request_for_quotations");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.RfqNumber).IsUnique();
        builder.HasIndex(x => x.Status);

        builder.Property(x => x.RfqNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Title).HasMaxLength(300);
        builder.Property(x => x.Description).HasMaxLength(2000);
        builder.Property(x => x.CreatedByUser).HasMaxLength(200);

        builder.HasOne(x => x.PurchaseRequest)
            .WithMany()
            .HasForeignKey(x => x.PurchaseRequestId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class RfqLineConfiguration : IEntityTypeConfiguration<RfqLine>
{
    public void Configure(EntityTypeBuilder<RfqLine> builder)
    {
        builder.ToTable("rfq_lines");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.RequestForQuotationId);

        builder.Property(x => x.Quantity).HasPrecision(18, 4);
        builder.Property(x => x.Specifications).HasMaxLength(1000);

        builder.HasOne(x => x.RequestForQuotation)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.RequestForQuotationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class RfqSupplierConfiguration : IEntityTypeConfiguration<RfqSupplier>
{
    public void Configure(EntityTypeBuilder<RfqSupplier> builder)
    {
        builder.ToTable("rfq_suppliers");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.RequestForQuotationId);
        builder.HasIndex(x => new { x.RequestForQuotationId, x.SupplierId }).IsUnique();

        builder.HasOne(x => x.RequestForQuotation)
            .WithMany(x => x.Suppliers)
            .HasForeignKey(x => x.RequestForQuotationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class QuotationResponseConfiguration : IEntityTypeConfiguration<QuotationResponse>
{
    public void Configure(EntityTypeBuilder<QuotationResponse> builder)
    {
        builder.ToTable("quotation_responses");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.RfqSupplierId).IsUnique();

        builder.Property(x => x.Currency).HasMaxLength(10);
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.TotalAmount).HasPrecision(18, 4);

        builder.HasOne(x => x.RfqSupplier)
            .WithOne(x => x.QuotationResponse)
            .HasForeignKey<QuotationResponse>(x => x.RfqSupplierId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class QuotationResponseLineConfiguration : IEntityTypeConfiguration<QuotationResponseLine>
{
    public void Configure(EntityTypeBuilder<QuotationResponseLine> builder)
    {
        builder.ToTable("quotation_response_lines");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.QuotationResponseId);

        builder.Property(x => x.UnitPrice).HasPrecision(18, 4);
        builder.Property(x => x.Quantity).HasPrecision(18, 4);
        builder.Property(x => x.LineTotal).HasPrecision(18, 4);
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasOne(x => x.QuotationResponse)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.QuotationResponseId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.RfqLine)
            .WithMany()
            .HasForeignKey(x => x.RfqLineId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class QuotationEvaluationConfiguration : IEntityTypeConfiguration<QuotationEvaluation>
{
    public void Configure(EntityTypeBuilder<QuotationEvaluation> builder)
    {
        builder.ToTable("quotation_evaluations");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.RequestForQuotationId).IsUnique();

        builder.Property(x => x.EvaluatedBy).HasMaxLength(200);
        builder.Property(x => x.Notes).HasMaxLength(2000);

        builder.HasOne(x => x.RequestForQuotation)
            .WithMany()
            .HasForeignKey(x => x.RequestForQuotationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class QuotationEvaluationLineConfiguration : IEntityTypeConfiguration<QuotationEvaluationLine>
{
    public void Configure(EntityTypeBuilder<QuotationEvaluationLine> builder)
    {
        builder.ToTable("quotation_evaluation_lines");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.QuotationEvaluationId);

        builder.Property(x => x.SelectionNotes).HasMaxLength(1000);

        builder.HasOne(x => x.QuotationEvaluation)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.QuotationEvaluationId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.RfqLine)
            .WithMany()
            .HasForeignKey(x => x.RfqLineId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.SelectedQuotationResponseLine)
            .WithMany()
            .HasForeignKey(x => x.SelectedQuotationResponseLineId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class PurchaseContractConfiguration : IEntityTypeConfiguration<PurchaseContract>
{
    public void Configure(EntityTypeBuilder<PurchaseContract> builder)
    {
        builder.ToTable("purchase_contracts");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.ContractNumber).IsUnique();
        builder.HasIndex(x => x.SupplierId);
        builder.HasIndex(x => x.Status);

        builder.Property(x => x.ContractNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Title).HasMaxLength(300);
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.SignedBy).HasMaxLength(200);

        builder.HasOne(x => x.Supplier)
            .WithMany()
            .HasForeignKey(x => x.SupplierId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class PurchaseContractLineConfiguration : IEntityTypeConfiguration<PurchaseContractLine>
{
    public void Configure(EntityTypeBuilder<PurchaseContractLine> builder)
    {
        builder.ToTable("purchase_contract_lines");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.PurchaseContractId);

        builder.Property(x => x.AgreedPrice).HasPrecision(18, 4);
        builder.Property(x => x.MinQuantity).HasPrecision(18, 4);
        builder.Property(x => x.MaxQuantity).HasPrecision(18, 4);
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasOne(x => x.PurchaseContract)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.PurchaseContractId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class PurchaseOrderConfiguration : IEntityTypeConfiguration<PurchaseOrder>
{
    public void Configure(EntityTypeBuilder<PurchaseOrder> builder)
    {
        builder.ToTable("purchase_orders");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.OrderNumber).IsUnique();
        builder.HasIndex(x => x.SupplierId);
        builder.HasIndex(x => x.Status);
        builder.HasIndex(x => x.PriceSource);

        builder.Property(x => x.OrderNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.Notes).HasMaxLength(2000);
        builder.Property(x => x.TotalAmount).HasPrecision(18, 4);
        builder.Property(x => x.ApprovedBy).HasMaxLength(200);
        builder.Property(x => x.CancelledBy).HasMaxLength(200);
        builder.Property(x => x.CancelReason).HasMaxLength(1000);

        builder.HasOne(x => x.Supplier)
            .WithMany()
            .HasForeignKey(x => x.SupplierId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Warehouse)
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.PurchaseContract)
            .WithMany()
            .HasForeignKey(x => x.PurchaseContractId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(x => x.PurchaseRequest)
            .WithMany()
            .HasForeignKey(x => x.PurchaseRequestId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}

public class PurchaseOrderLineConfiguration : IEntityTypeConfiguration<PurchaseOrderLine>
{
    public void Configure(EntityTypeBuilder<PurchaseOrderLine> builder)
    {
        builder.ToTable("purchase_order_lines");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.PurchaseOrderId);

        builder.Property(x => x.OrderedQuantity).HasPrecision(18, 4);
        builder.Property(x => x.UnitPrice).HasPrecision(18, 4);
        builder.Property(x => x.ReceivedQuantity).HasPrecision(18, 4);
        builder.Property(x => x.LineTotal).HasPrecision(18, 4);

        builder.HasOne(x => x.PurchaseOrder)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.PurchaseOrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class GoodsReceiptConfiguration : IEntityTypeConfiguration<GoodsReceipt>
{
    public void Configure(EntityTypeBuilder<GoodsReceipt> builder)
    {
        builder.ToTable("goods_receipts");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.GrNumber).IsUnique();
        builder.HasIndex(x => x.PurchaseOrderId);

        builder.Property(x => x.GrNumber).HasMaxLength(20).IsRequired();
        builder.Property(x => x.ReceivedBy).HasMaxLength(200);
        builder.Property(x => x.Notes).HasMaxLength(2000);

        builder.HasOne(x => x.PurchaseOrder)
            .WithMany(x => x.GoodsReceipts)
            .HasForeignKey(x => x.PurchaseOrderId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class GoodsReceiptLineConfiguration : IEntityTypeConfiguration<GoodsReceiptLine>
{
    public void Configure(EntityTypeBuilder<GoodsReceiptLine> builder)
    {
        builder.ToTable("goods_receipt_lines");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.GoodsReceiptId);
        builder.HasIndex(x => x.PurchaseOrderLineId);

        builder.Property(x => x.ReceivedQuantity).HasPrecision(18, 4);
        builder.Property(x => x.UnitPrice).HasPrecision(18, 4);
        builder.Property(x => x.LotNumber).HasMaxLength(100);

        builder.HasOne(x => x.GoodsReceipt)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.GoodsReceiptId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.PurchaseOrderLine)
            .WithMany()
            .HasForeignKey(x => x.PurchaseOrderLineId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class SupplierInvoiceReferenceConfiguration : IEntityTypeConfiguration<SupplierInvoiceReference>
{
    public void Configure(EntityTypeBuilder<SupplierInvoiceReference> builder)
    {
        builder.ToTable("supplier_invoice_references");
        builder.HasKey(x => x.Id);
        builder.HasIndex(x => x.GoodsReceiptId);

        builder.Property(x => x.InvoiceNumber).HasMaxLength(50);
        builder.Property(x => x.InvoiceAmount).HasPrecision(18, 4);

        builder.HasOne(x => x.GoodsReceipt)
            .WithMany(x => x.InvoiceReferences)
            .HasForeignKey(x => x.GoodsReceiptId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
