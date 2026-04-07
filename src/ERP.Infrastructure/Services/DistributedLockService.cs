using ERP.Application.Common;
using StackExchange.Redis;

namespace ERP.Infrastructure.Services;

public class DistributedLockService(IConnectionMultiplexer redis) : IDistributedLockService
{
    private IDatabase Db => redis.GetDatabase();

    public async Task<IAsyncDisposable?> AcquireAsync(string resource, TimeSpan expiry, CancellationToken ct = default)
    {
        var lockKey = $"lock:{resource}";
        var lockValue = Guid.NewGuid().ToString();

        var acquired = await Db.StringSetAsync(lockKey, lockValue, expiry, When.NotExists);
        return acquired ? new RedisLock(Db, lockKey, lockValue) : null;
    }

    private sealed class RedisLock(IDatabase db, string key, string value) : IAsyncDisposable
    {
        private const string UnlockScript = """
            if redis.call('get', KEYS[1]) == ARGV[1] then
                return redis.call('del', KEYS[1])
            else
                return 0
            end
            """;

        public async ValueTask DisposeAsync()
        {
            await db.ScriptEvaluateAsync(UnlockScript, [(RedisKey)key], [value]);
        }
    }
}
