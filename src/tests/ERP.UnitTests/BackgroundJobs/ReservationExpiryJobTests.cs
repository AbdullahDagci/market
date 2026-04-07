using ERP.Application.Features.Inventory.Services;
using ERP.Domain.Features.SystemAudit.Entities;
using ERP.Infrastructure.BackgroundJobs;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Moq;

namespace ERP.UnitTests.BackgroundJobs;

public class ReservationExpiryJobTests : IDisposable
{
    private readonly DbContext _db;
    private readonly Mock<IInventoryReservationService> _reservationService;
    private readonly ReservationExpiryJob _sut;
    private readonly IServiceProvider _serviceProvider;

    public ReservationExpiryJobTests()
    {
        var options = new DbContextOptionsBuilder<BackgroundJobTestDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new BackgroundJobTestDbContext(options);

        _reservationService = new Mock<IInventoryReservationService>();

        var services = new ServiceCollection();
        services.AddScoped<DbContext>(_ => _db);
        services.AddScoped(_ => _reservationService.Object);
        _serviceProvider = services.BuildServiceProvider();

        _sut = new ReservationExpiryJob(
            _serviceProvider,
            Mock.Of<ILogger<ReservationExpiryJob>>());
    }

    [Fact]
    public async Task ExecuteJobAsync_CallsExpireOverdueAsync()
    {
        // Arrange
        _db.Set<BackgroundJobInfo>().Add(new BackgroundJobInfo
        {
            Id = Guid.NewGuid(),
            JobName = "ReservationExpiryJob",
            CreatedAt = DateTime.UtcNow,
            CreatedBy = "test"
        });
        await _db.SaveChangesAsync();

        _reservationService
            .Setup(x => x.ExpireOverdueAsync(It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        // Act
        using var scope = _serviceProvider.CreateScope();
        var method = typeof(ReservationExpiryJob).GetMethod(
            "ExecuteJobAsync",
            System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
        var task = (Task)method!.Invoke(_sut, [scope, CancellationToken.None])!;
        await task;

        // Assert
        _reservationService.Verify(
            x => x.ExpireOverdueAsync(It.IsAny<CancellationToken>()),
            Times.Once);
    }

    public void Dispose() => _db.Dispose();
}
