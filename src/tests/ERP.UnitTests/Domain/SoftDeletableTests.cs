using ERP.Domain.Common;
using ERP.Domain.Identity;
using FluentAssertions;

namespace ERP.UnitTests.Domain;

public class SoftDeletableTests
{
    [Fact]
    public void NewSoftDeletableEntity_IsDeleted_ShouldBeFalse()
    {
        var entity = new User();

        entity.IsDeleted.Should().BeFalse();
        entity.DeletedAt.Should().BeNull();
        entity.DeletedBy.Should().BeNull();
    }

    [Fact]
    public void SoftDelete_ShouldSetFields()
    {
        var entity = new User();
        var now = DateTime.UtcNow;

        entity.IsDeleted = true;
        entity.DeletedAt = now;
        entity.DeletedBy = "admin";

        entity.IsDeleted.Should().BeTrue();
        entity.DeletedAt.Should().Be(now);
        entity.DeletedBy.Should().Be("admin");
    }
}
