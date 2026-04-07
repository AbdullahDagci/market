using ERP.Domain.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Identity;

public class UserDelegationRoleConfiguration : IEntityTypeConfiguration<UserDelegationRole>
{
    public void Configure(EntityTypeBuilder<UserDelegationRole> builder)
    {
        builder.ToTable("user_delegation_roles", "identity");

        builder.HasKey(dr => new { dr.UserDelegationId, dr.RoleId });

        builder.HasOne(dr => dr.Role)
            .WithMany()
            .HasForeignKey(dr => dr.RoleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
