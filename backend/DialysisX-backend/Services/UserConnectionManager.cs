using System.Collections.Concurrent;
using Interfaces;


namespace Services;

public class UserConnectionManager : IUserConnectionManager
{
    // Use ConcurrentDictionary to avoid race conditions
    private readonly ConcurrentDictionary<string, Models.UserConnection> _activeConnections = new();

    public void RegisterConnection(string userId, string connectionId, string device, string username)
    {
        // GetOrAdd es thread-safe (atómico)
        var conn = _activeConnections.GetOrAdd(userId, _ => new Models.UserConnection());
        conn.UserName = username;

        if (device == "browser")
        {
            conn.Browser = connectionId;
        }
        else if (device == "mobile")
        {
            conn.Mobile = connectionId;
        }
    }

    public string? GetBrowserConnectionId(string userId)
    {
        return _activeConnections.TryGetValue(userId, out var conn) ? conn.Browser : null;
    }

    public string? GetMobileConnectionId(string userId)
    {
        return _activeConnections.TryGetValue(userId, out var conn) ? conn.Mobile : null;
    }

    public bool IsFullyConnected(string userId)
    {
        return _activeConnections.TryGetValue(userId, out var conn) && conn.Browser != null && conn.Mobile != null;
    }

    public void RemoveConnections(List<string> userIds)
    {
        foreach(var id in userIds)
        {
            _activeConnections.TryRemove(id, out _);
        }
    }
}