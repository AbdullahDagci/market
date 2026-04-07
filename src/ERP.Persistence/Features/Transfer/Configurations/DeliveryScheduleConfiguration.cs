using ERP.Domain.Features.Transfer.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Features.Transfer.Configurations;

public class DeliveryScheduleConfiguration : IEntityTypeConfiguration<DeliverySchedule>
{
    public void Configure(EntityTypeBuilder<DeliverySchedule> builder)
    {
        builder.ToTable("delivery_schedules");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.DayOfWeek).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.CutoffTime).HasColumnType("time");
        builder.Property(x => x.DeliveryTime).HasColumnType("time");
        builder.Property(x => x.Notes).HasMaxLength(500);

        builder.HasIndex(x => new { x.StoreId, x.WarehouseId, x.DayOfWeek }).IsUnique();

        builder.HasOne(x => x.Store)
            .WithMany()
            .HasForeignKey(x => x.StoreId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Warehouse)
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class DeliveryScheduleExceptionConfiguration : IEntityTypeConfiguration<DeliveryScheduleException>
{
    public void Configure(EntityTypeBuilder<DeliveryScheduleException> builder)
    {
        builder.ToTable("delivery_schedule_exceptions");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ExceptionDate).HasColumnType("date");
        builder.Property(x => x.ExceptionType).HasConversion<string>().HasMaxLength(30);
        builder.Property(x => x.NewDeliveryDate).HasColumnType("date");
        builder.Property(x => x.Reason).HasMaxLength(500).IsRequired();

        builder.HasOne(x => x.DeliverySchedule)
            .WithMany(x => x.Exceptions)
            .HasForeignKey(x => x.DeliveryScheduleId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
