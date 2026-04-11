using System;

namespace Game.Api.Interfaces;

public interface IUserConnectionManager
{
    void RegisterConnection(int userId, string connectionId, string device, string username);
    string? GetBrowserConnectionId(int userId);
    string? GetMobileConnectionId(int userId);
    bool IsFullyConnected(int userId);
    void RemoveConnections(List<int> UserIds);
}
