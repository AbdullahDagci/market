namespace ERP.Application.Common;

public interface IDistributedLockService
{
    Task<IAsyncDisposable?> AcquireAsync(string resource, TimeSpan expiry, CancellationToken ct = default);
}
