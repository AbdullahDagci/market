using ERP.Domain.Catalog.Entities;
using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Domain.Features.Waste.Entities;
using ERP.Domain.Inventory.Entities;
using Microsoft.EntityFrameworkCore;

namespace ERP.UnitTests.BackgroundJobs;

internal class BackgroundJobTestDbContext : DbContext
{
    public BackgroundJobTestDbContext(DbContextOptions options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<InventoryLot>();
        modelBuilder.Entity<InventoryBalance>();
        modelBuilder.Entity<InventorySnapshot>();
        modelBuilder.Entity<InventoryReservation>();
        modelBuilder.Entity<StockAlert>();
        modelBuilder.Entity<ReorderSuggestion>();
        modelBuilder.Entity<ProductStockPolicy>();
        modelBuilder.Entity<BackgroundJobInfo>();
        modelBuilder.Entity<WasteRecord>();
        modelBuilder.Entity<WasteRecordItem>();
    }
}
