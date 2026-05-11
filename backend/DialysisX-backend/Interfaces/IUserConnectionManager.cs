using System;

namespace Interfaces;

public interface IUserConnectionManager
{
    void RegisterConnection(string userId, string connectionId, string device, string username);
    string? GetBrowserConnectionId(string userId);
    string? GetMobileConnectionId(string userId);
    bool IsFullyConnected(string userId);
    void RemoveConnections(List<string> userIds);
}
