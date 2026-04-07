using ERP.Domain.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Identity;

public class UserStoreScopeConfiguration : IEntityTypeConfiguration<UserStoreScope>
{
    public void Configure(EntityTypeBuilder<UserStoreScope> builder)
    {
        builder.ToTable("user_store_scopes", "identity");

        builder.HasKey(s => new { s.UserId, s.StoreId });
    }
}
