using ERP.Domain.Common;
using FluentAssertions;

namespace ERP.UnitTests.Domain;

public class BaseEntityTests
{
    private class TestEntity : BaseEntity;

    [Fact]
    public void NewEntity_ShouldHaveEmptyGuid()
    {
        var entity = new TestEntity();
        entity.Id.Should().Be(Guid.Empty);
    }

    [Fact]
    public void AddDomainEvent_ShouldAddEvent()
    {
        var entity = new TestEntity();
        var domainEvent = new TestDomainEvent();

        entity.AddDomainEvent(domainEvent);

        entity.DomainEvents.Should().ContainSingle();
    }

    [Fact]
    public void ClearDomainEvents_ShouldRemoveAllEvents()
    {
        var entity = new TestEntity();
        entity.AddDomainEvent(new TestDomainEvent());
        entity.AddDomainEvent(new TestDomainEvent());

        entity.ClearDomainEvents();

        entity.DomainEvents.Should().BeEmpty();
    }

    private class TestDomainEvent : IDomainEvent
    {
        public DateTime OccurredOn { get; } = DateTime.UtcNow;
    }
}
