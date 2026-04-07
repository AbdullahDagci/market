using System.Threading.RateLimiting;
using ERP.API.Extensions;
using ERP.API.Hubs;
using ERP.API.Middleware;
using ERP.Application.Extensions;
using ERP.Application.Features.Catalog;
using ERP.Application.Features.Counting;
using ERP.Application.Features.Finance;
using ERP.Application.Features.Identity;
using ERP.Application.Features.Integration;
using ERP.Application.Features.Inventory;
using ERP.Application.Features.Pricing;
using ERP.Application.Features.Procurement;
using ERP.Application.Features.Reporting;
using ERP.Application.Features.Sales;
using ERP.Application.Features.SystemAudit;
using ERP.Application.Features.Transfer;
using ERP.Application.Features.Waste;
using ERP.Infrastructure.Extensions;
using ERP.Persistence;
using ERP.Persistence.Seed;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

// Kestrel limits
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 50 * 1024 * 1024; // 50MB
});

// Serilog
builder.Host.UseSerilog((context, loggerConfig) =>
{
    loggerConfig
        .ReadFrom.Configuration(context.Configuration)
        .Enrich.FromLogContext()
        .Enrich.WithMachineName()
        .Enrich.WithProperty("Application", "ERP.API")
        .WriteTo.Console(outputTemplate:
            "[{Timestamp:HH:mm:ss} {Level:u3}] {CorrelationId} {Message:lj}{NewLine}{Exception}")
        .WriteTo.File("logs/erp-.log",
            rollingInterval: RollingInterval.Day,
            retainedFileCountLimit: 30);
});

// Services
builder.Services.AddApiServices(builder.Configuration);
builder.Services.AddPersistenceServices(builder.Configuration);
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddIdentityServices();
builder.Services.AddCoreModuleServices();
builder.Services.AddCatalogServices();
builder.Services.AddInventoryServices();
builder.Services.AddProcurementServices();
builder.Services.AddSalesServices();
builder.Services.AddTransferServices();
builder.Services.AddPricingServices();
builder.Services.AddReportingServices();
builder.Services.AddCountingServices();
builder.Services.AddWasteServices();
builder.Services.AddFinanceServices();
builder.Services.AddIntegrationServices();
builder.Services.AddSystemAuditServices();
builder.Services.AddSignalR();
builder.Services.AddScoped<DbContext>(sp => sp.GetRequiredService<AppDbContext>());

// Rate Limiting
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddFixedWindowLimiter("login", opt =>
    {
        opt.PermitLimit = 5;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueLimit = 0;
    });

    options.AddFixedWindowLimiter("api", opt =>
    {
        opt.PermitLimit = 100;
        opt.Window = TimeSpan.FromMinutes(1);
        opt.QueueLimit = 10;
    });

    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 200,
                Window = TimeSpan.FromMinutes(1)
            }));
});

var app = builder.Build();

// Database initialization & seed data
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    if (app.Environment.IsDevelopment() || app.Environment.IsEnvironment("Testing"))
    {
        await db.Database.EnsureCreatedAsync();
    }
    else
    {
        await db.Database.MigrateAsync();
    }
}
await IdentityDataSeeder.SeedAsync(app.Services);

// Middleware pipeline (order matters)
// Manual CORS headers for development
app.Use(async (context, next) =>
{
    var origin = context.Request.Headers.Origin.FirstOrDefault();
    if (!string.IsNullOrEmpty(origin))
    {
        var allowedOrigins = app.Configuration.GetSection("Cors:Origins").Get<string[]>() ?? [];
        if (allowedOrigins.Contains(origin))
        {
            context.Response.Headers.Append("Access-Control-Allow-Origin", origin);
            context.Response.Headers.Append("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
            context.Response.Headers.Append("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Store-Id, X-Register-Id");
            context.Response.Headers.Append("Access-Control-Allow-Credentials", "true");
        }
        if (context.Request.Method == "OPTIONS")
        {
            context.Response.StatusCode = 204;
            return;
        }
    }
    await next();
});
app.UseMiddleware<CorrelationIdMiddleware>();
app.UseMiddleware<GlobalExceptionMiddleware>();
app.UseMiddleware<RequestLoggingMiddleware>();
app.UseMiddleware<SecurityHeadersMiddleware>();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}
app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "ERP API v1");
        options.RoutePrefix = "swagger";
    });
}

app.UseResponseCompression();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.UseMiddleware<ResponseEnvelopeMiddleware>();

app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");
app.MapHealthChecks("/health");

app.Run();

// For integration tests
public partial class Program;
