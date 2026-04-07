using ERP.Application.Features.Sales.DTOs;
using ERP.Application.Features.Sales.Services;
using ERP.Domain.Common;
using ERP.Domain.Sales.Entities;
using ERP.Domain.Sales.Enums;
using ERP.Persistence;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace ERP.UnitTests.Sales;

public class CashSessionServiceTests : IDisposable
{
    private readonly AppDbContext _db;
    private readonly CashSessionService _sut;

    public CashSessionServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        _db = new AppDbContext(options);

        var currentUser = new Mock<ICurrentUserService>();
        currentUser.Setup(x => x.UserName).Returns("testuser");

        _sut = new CashSessionService(_db, currentUser.Object);
    }

    [Fact]
    public async Task Open_WhenAlreadyOpen_Throws()
    {
        var storeId = Guid.NewGuid();
        var registerId = Guid.NewGuid();

        _db.CashSessions.Add(new CashSession
        {
            StoreId = storeId,
            RegisterId = registerId,
            OpenedBy = "user1",
            OpenedAt = DateTime.UtcNow,
            Status = CashSessionStatus.Open,
            OpeningBalance = 100
        });
        await _db.SaveChangesAsync();

        var request = new OpenCashSessionRequest
        {
            StoreId = storeId,
            RegisterId = registerId,
            OpeningBalance = 200
        };

        var act = () => _sut.OpenAsync(request);

        await act.Should().ThrowAsync<InvalidOperationException>()
            .WithMessage("*zaten açık*");
    }

    [Fact]
    public async Task Open_WhenNoPreviousSession_Succeeds()
    {
        var request = new OpenCashSessionRequest
        {
            StoreId = Guid.NewGuid(),
            RegisterId = Guid.NewGuid(),
            OpeningBalance = 500
        };

        var result = await _sut.OpenAsync(request);

        result.Should().NotBeNull();
        result.Status.Should().Be(CashSessionStatus.Open);
        result.OpeningBalance.Should().Be(500);
        result.OpenedBy.Should().Be("testuser");
    }

    [Fact]
    public async Task Close_CalculatesDifference()
    {
        var session = new CashSession
        {
            StoreId = Guid.NewGuid(),
            RegisterId = Guid.NewGuid(),
            OpenedBy = "user1",
            OpenedAt = DateTime.UtcNow,
            Status = CashSessionStatus.Open,
            OpeningBalance = 1000
        };
        _db.CashSessions.Add(session);
        await _db.SaveChangesAsync();

        // No cash sales in InMemory, so expected = opening (1000), closing = 1050
        var closeRequest = new CloseCashSessionRequest { ClosingBalance = 1050 };
        var result = await _sut.CloseAsync(session.Id, closeRequest);

        result.Status.Should().Be(CashSessionStatus.Closed);
        result.ClosingBalance.Should().Be(1050);
        result.ExpectedBalance.Should().Be(1000); // opening + 0 sales - 0 returns
        result.Difference.Should().Be(50); // 1050 - 1000
    }

    public void Dispose() => _db.Dispose();
}
