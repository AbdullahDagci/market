using ERP.Domain.Common;
using ERP.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ERP.IntegrationTests.Fixtures;

public class TestAppDbContext : AppDbContext
{
    public TestAppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Call base which includes ApplyConfigurationsFromAssembly + ApplySoftDeleteFilter + ApplyXminConcurrency
        base.OnModelCreating(modelBuilder);

        // Remove the PostgreSQL-specific xmin/xid concurrency properties that SQLite doesn't support
        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (!typeof(BaseEntity).IsAssignableFrom(entityType.ClrType)) continue;

            var rowVersionProp = entityType.FindProperty("RowVersion");
            if (rowVersionProp != null)
            {
                entityType.RemoveProperty(rowVersionProp);
            }
        }
    }
}
