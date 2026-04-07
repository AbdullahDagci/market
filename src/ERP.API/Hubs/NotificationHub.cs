using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace ERP.API.Hubs;

[Authorize]
public class NotificationHub : Hub
{
    public async Task SendToUser(string userId, string title, string message)
    {
        await Clients.User(userId).SendAsync("ReceiveNotification", new { title, message, timestamp = DateTime.UtcNow });
    }

    public async Task SendToAll(string title, string message)
    {
        await Clients.All.SendAsync("ReceiveNotification", new { title, message, timestamp = DateTime.UtcNow });
    }
}
