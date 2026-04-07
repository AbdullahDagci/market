using System.Text.Json;

namespace ERP.API.Middleware;

public class ResponseEnvelopeMiddleware(RequestDelegate next)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task InvokeAsync(HttpContext context)
    {
        // Skip wrapping for non-API paths, health checks, and swagger
        var path = context.Request.Path.Value ?? "";
        if (!path.StartsWith("/api/", StringComparison.OrdinalIgnoreCase)
            || path.Contains("swagger", StringComparison.OrdinalIgnoreCase))
        {
            await next(context);
            return;
        }

        var originalBody = context.Response.Body;
        using var memoryStream = new MemoryStream();
        context.Response.Body = memoryStream;

        await next(context);

        memoryStream.Seek(0, SeekOrigin.Begin);
        var responseBody = await new StreamReader(memoryStream).ReadToEndAsync();
        context.Response.Body = originalBody;

        // Don't wrap error responses (already handled by GlobalExceptionMiddleware)
        if (context.Response.StatusCode >= 400)
        {
            if (responseBody.Length > 0)
            {
                context.Response.ContentLength = null;
                await context.Response.WriteAsync(responseBody);
            }
            return;
        }

        object? data = null;
        if (!string.IsNullOrWhiteSpace(responseBody))
        {
            try
            {
                data = JsonSerializer.Deserialize<object>(responseBody);
            }
            catch
            {
                data = responseBody;
            }
        }

        var envelope = new
        {
            success = true,
            data,
            errors = (object?)null,
            meta = (object?)null
        };

        var json = JsonSerializer.Serialize(envelope, JsonOptions);
        context.Response.ContentType = "application/json";
        context.Response.ContentLength = null;
        await context.Response.WriteAsync(json);
    }
}
