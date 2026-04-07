using System.Text.Json;
using ERP.Application.Common;
using StackExchange.Redis;

namespace ERP.Infrastructure.Services;

public class CacheService(IConnectionMultiplexer redis) : ICacheService
{
    private IDatabase Db => redis.GetDatabase();

    public async Task<T?> GetAsync<T>(string key, CancellationToken ct = default)
    {
        var value = await Db.StringGetAsync(key);
        return value.HasValue ? JsonSerializer.Deserialize<T>((string)value!) : default;
    }

    public async Task SetAsync<T>(string key, T value, TimeSpan? expiry = null, CancellationToken ct = default)
    {
        var json = JsonSerializer.Serialize(value);
        if (expiry.HasValue)
            await Db.StringSetAsync(key, json, new Expiration(expiry.Value));
        else
            await Db.StringSetAsync(key, json);
    }

    public async Task RemoveAsync(string key, CancellationToken ct = default)
    {
        await Db.KeyDeleteAsync(key);
    }

    public async Task RemoveByPrefixAsync(string prefix, CancellationToken ct = default)
    {
        var endpoints = redis.GetEndPoints();
        var server = redis.GetServer(endpoints.First());
        var keys = server.Keys(pattern: $"{prefix}*").ToArray();
        if (keys.Length > 0)
            await Db.KeyDeleteAsync(keys);
    }
}
