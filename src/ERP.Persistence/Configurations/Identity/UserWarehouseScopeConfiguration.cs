using ERP.Domain.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Identity;

public class UserWarehouseScopeConfiguration : IEntityTypeConfiguration<UserWarehouseScope>
{
    public void Configure(EntityTypeBuilder<UserWarehouseScope> builder)
    {
        builder.ToTable("user_warehouse_scopes", "identity");

        builder.HasKey(s => new { s.UserId, s.WarehouseId });
    }
}
