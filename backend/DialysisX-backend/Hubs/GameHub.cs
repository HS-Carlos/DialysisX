using Microsoft.AspNetCore.SignalR;

namespace Hubs;

public class GameHub : Hub
{
    // the web clients call this to join a specific game session group
    public async Task JoinSession(string sessionId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, sessionId);
    }

    // web clients call this to leave a group
    public async Task LeaveSession(string sessionId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, sessionId);
    }
}