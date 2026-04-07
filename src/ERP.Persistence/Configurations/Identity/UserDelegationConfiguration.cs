using ERP.Domain.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ERP.Persistence.Configurations.Identity;

public class UserDelegationConfiguration : IEntityTypeConfiguration<UserDelegation>
{
    public void Configure(EntityTypeBuilder<UserDelegation> builder)
    {
        builder.ToTable("user_delegations", "identity", t =>
        {
            t.HasCheckConstraint("ck_user_delegations_no_self_delegation",
                "\"delegator_user_id\" != \"delegate_user_id\"");
        });

        builder.HasKey(d => d.Id);

        builder.Property(d => d.Reason)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(d => d.Status)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(d => d.RevokedBy)
            .HasMaxLength(256);

        builder.HasIndex(d => new { d.DelegateUserId, d.Status });

        builder.HasOne(d => d.DelegatorUser)
            .WithMany()
            .HasForeignKey(d => d.DelegatorUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(d => d.DelegateUser)
            .WithMany()
            .HasForeignKey(d => d.DelegateUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(d => d.DelegationRoles)
            .WithOne(dr => dr.UserDelegation)
            .HasForeignKey(dr => dr.UserDelegationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
