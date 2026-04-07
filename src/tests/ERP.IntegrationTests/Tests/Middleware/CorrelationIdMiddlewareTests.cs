using ERP.IntegrationTests.Fixtures;
using ERP.Shared.Constants;
using FluentAssertions;

namespace ERP.IntegrationTests.Tests.Middleware;

public class CorrelationIdMiddlewareTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public CorrelationIdMiddlewareTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Request_WithoutCorrelationId_GeneratesOne()
    {
        var response = await _client.GetAsync("/health");

        response.Headers.Should().ContainKey(AppConstants.CorrelationIdHeader);
        var correlationId = response.Headers.GetValues(AppConstants.CorrelationIdHeader).First();
        correlationId.Should().NotBeNullOrEmpty();
        Guid.TryParse(correlationId, out _).Should().BeTrue();
    }

    [Fact]
    public async Task Request_WithCorrelationId_PreservesIt()
    {
        var expectedId = "test-correlation-12345";
        var request = new HttpRequestMessage(HttpMethod.Get, "/health");
        request.Headers.Add(AppConstants.CorrelationIdHeader, expectedId);

        var response = await _client.SendAsync(request);

        response.Headers.Should().ContainKey(AppConstants.CorrelationIdHeader);
        var actualId = response.Headers.GetValues(AppConstants.CorrelationIdHeader).First();
        actualId.Should().Be(expectedId);
    }
}
