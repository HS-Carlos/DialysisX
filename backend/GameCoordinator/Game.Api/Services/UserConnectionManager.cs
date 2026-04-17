using Game.Api.Interfaces;
using Game.Api.Models;

namespace Game.Api.Services;

// this service only manages connections and device IDs.
public class UserConnectionManager: IUserConnectionManager
{
    public Dictionary<int, UserConnection> ActiveConnections = new Dictionary<int, UserConnection>(); // userId -> user connections
    public void RegisterConnection(int userId, string connectionId, string device, string username)
    {
        if (!ActiveConnections.ContainsKey(userId))
        {
            ActiveConnections[userId] = new UserConnection();
        }
        var conn = ActiveConnections[userId];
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
    public string? GetBrowserConnectionId(int userId)
    {
        return ActiveConnections[userId].Browser==null ? null: ActiveConnections[userId].Browser;
    }
    public string? GetMobileConnectionId(int userId)
    {
        return ActiveConnections[userId].Mobile==null ? null: ActiveConnections[userId].Mobile;
    }
    public bool IsFullyConnected(int userId)
    {
        return ActiveConnections[userId].Browser!=null && ActiveConnections[userId].Mobile!=null;
    }
    public void RemoveConnections(List<int> UserIds)
    {
        foreach(int i in UserIds)
        {
            ActiveConnections.Remove(i);
        }
    }
}
