using ERP.Domain.Common;
using ERP.Persistence;
using ERP.Persistence.Interceptors;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace ERP.UnitTests.Persistence;

public class AuditInterceptorTests
{
    private class TestEntity : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
    }

    private class TestDbContext(DbContextOptions<TestDbContext> options) : DbContext(options)
    {
        public DbSet<TestEntity> TestEntities => Set<TestEntity>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<TestEntity>(e =>
            {
                e.HasKey(x => x.Id);
                e.Ignore(x => x.RowVersion);
                e.Ignore(x => x.DomainEvents);
            });
        }
    }

    [Fact]
    public async Task SaveChanges_NewEntity_SetsCreatedAtAndCreatedBy()
    {
        var mockUserService = new Mock<ICurrentUserService>();
        mockUserService.Setup(x => x.UserName).Returns("testuser");

        var interceptor = new AuditInterceptor(mockUserService.Object);

        var options = new DbContextOptionsBuilder<TestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .AddInterceptors(interceptor)
            .Options;

        await using var context = new TestDbContext(options);
        var entity = new TestEntity { Id = Guid.NewGuid(), Name = "Test" };
        context.TestEntities.Add(entity);
        await context.SaveChangesAsync();

        entity.CreatedAt.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(5));
        entity.CreatedBy.Should().Be("testuser");
    }

    [Fact]
    public async Task SaveChanges_ModifiedEntity_SetsUpdatedAtAndUpdatedBy()
    {
        var mockUserService = new Mock<ICurrentUserService>();
        mockUserService.Setup(x => x.UserName).Returns("testuser");

        var interceptor = new AuditInterceptor(mockUserService.Object);

        var options = new DbContextOptionsBuilder<TestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .AddInterceptors(interceptor)
            .Options;

        await using var context = new TestDbContext(options);
        var entity = new TestEntity { Id = Guid.NewGuid(), Name = "Test" };
        context.TestEntities.Add(entity);
        await context.SaveChangesAsync();

        entity.Name = "Updated";
        context.Entry(entity).State = EntityState.Modified;
        await context.SaveChangesAsync();

        entity.UpdatedAt.Should().NotBeNull();
        entity.UpdatedBy.Should().Be("testuser");
    }
}
