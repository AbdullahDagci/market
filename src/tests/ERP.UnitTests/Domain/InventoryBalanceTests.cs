using ERP.Domain.Inventory.Entities;
using FluentAssertions;

namespace ERP.UnitTests.Domain;

public class InventoryBalanceTests
{
    [Fact]
    public void AvailableQuantity_Equals_Quantity_MinusReserved()
    {
        var balance = new InventoryBalance
        {
            Quantity = 100,
            ReservedQuantity = 30
        };

        balance.AvailableQuantity.Should().Be(70);
    }

    [Fact]
    public void TotalValue_Equals_Quantity_TimesAverageCost()
    {
        var balance = new InventoryBalance
        {
            Quantity = 50,
            AverageCost = 12.5m
        };

        balance.TotalValue.Should().Be(625m);
    }
}
