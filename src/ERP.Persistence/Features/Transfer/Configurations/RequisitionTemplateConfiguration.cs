using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class RequisitionTemplateConfiguration : IEntityTypeConfiguration<RequisitionTemplate>
{
    public void Configure(EntityTypeBuilder<RequisitionTemplate> builder)
    {
        builder.ToTable("requisition_templates");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).HasMaxLength(200).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(500);

        builder.HasIndex(x => new { x.StoreId, x.Name }).IsUnique();

        builder.HasOne(x => x.Store)
            .WithMany()
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class RequisitionTemplateLineConfiguration : IEntityTypeConfiguration<RequisitionTemplateLine>
{
    public void Configure(EntityTypeBuilder<RequisitionTemplateLine> builder)
    {
        builder.ToTable("requisition_template_lines");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.DefaultQuantity).HasColumnType("decimal(18,4)");

        builder.HasIndex(x => x.ProductId);

        builder.HasOne(x => x.RequisitionTemplate)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.RequisitionTemplateId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Product)
            .WithMany()
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.ProductVariant)
            .WithMany()
            .HasForeignKey(x => x.ProductVariantId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Unit)
            .WithMany()
            .HasForeignKey(x => x.UnitId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
