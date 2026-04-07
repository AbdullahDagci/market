using System.Net.Http.Json;
using System.Text.Json;

namespace ERP.IntegrationTests.Fixtures;

public static class HttpClientExtensions
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    public static HttpClient WithAuth(this HttpClient client)
    {
        client.DefaultRequestHeaders.Add(TestAuthHandler.AuthenticatedHeader, "true");
        return client;
    }

    public static async Task<HttpResponseMessage> PostJsonAsync<T>(
        this HttpClient client, string url, T body)
    {
        return await client.PostAsJsonAsync(url, body, JsonOptions);
    }

    public static async Task<HttpResponseMessage> PutJsonAsync<T>(
        this HttpClient client, string url, T body)
    {
        return await client.PutAsJsonAsync(url, body, JsonOptions);
    }

    public static async Task<TResponse?> ReadJsonAsync<TResponse>(this HttpResponseMessage response)
    {
        var content = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<TResponse>(content, JsonOptions);
    }

    public static async Task<ApiResponse<TData>?> ReadEnvelopeAsync<TData>(this HttpResponseMessage response)
    {
        var content = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<ApiResponse<TData>>(content, JsonOptions);
    }

    public static async Task<JsonElement> ReadJsonElementAsync(this HttpResponseMessage response)
    {
        var content = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<JsonElement>(content, JsonOptions);
    }
}

public class ApiResponse<T>
{
    public bool Success { get; set; }
    public T? Data { get; set; }
    public object? Errors { get; set; }
    public object? Meta { get; set; }
}
