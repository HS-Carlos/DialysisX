using System.Collections.Generic;
using Services;
using Models;
using Xunit;

namespace backend.Tests;

public class UserConnectionManagerTests
{
    private readonly UserConnectionManager _connectionManager;

    public UserConnectionManagerTests()
    {
        _connectionManager = new UserConnectionManager();
    }


    [Fact]
    public void RegisterConnection_ShouldAddBrowserConnection()
    {
        string userId = "1";                   // string, not int
        string connectionId = "browser-123";
        string username = "TestUser";

        _connectionManager.RegisterConnection(userId, connectionId, "browser", username);

        // No ActiveConnections property; check via GetXxx methods
        Assert.NotNull(_connectionManager.GetBrowserConnectionId(userId));
        Assert.Equal(connectionId, _connectionManager.GetBrowserConnectionId(userId));
        Assert.Null(_connectionManager.GetMobileConnectionId(userId));
    }


    [Fact]
    public void RegisterConnection_ShouldAddMobileConnection()
    {
        string userId = "2";
        string connectionId = "mobile-456";
        string username = "MobileUser";

        _connectionManager.RegisterConnection(userId, connectionId, "mobile", username);

        Assert.NotNull(_connectionManager.GetMobileConnectionId(userId));
        Assert.Equal(connectionId, _connectionManager.GetMobileConnectionId(userId));
        Assert.Null(_connectionManager.GetBrowserConnectionId(userId));
    }


    [Fact]
    public void IsFullyConnected_ShouldReturnTrue_WhenBothConnectionsExist()
    {
        string userId = "3";

        _connectionManager.RegisterConnection(userId, "browser-1", "browser", "User3");
        _connectionManager.RegisterConnection(userId, "mobile-1", "mobile", "User3");

        Assert.True(_connectionManager.IsFullyConnected(userId));
    }


    [Fact]
    public void IsFullyConnected_ShouldReturnFalse_WhenMissingOneConnection()
    {
        string userId = "4";

        _connectionManager.RegisterConnection(userId, "browser-2", "browser", "User4");

        Assert.False(_connectionManager.IsFullyConnected(userId));
    }


    [Fact]
    public void RemoveConnections_ShouldRemoveUsers()
    {
        string userId1 = "5";
        string userId2 = "6";

        _connectionManager.RegisterConnection(userId1, "browser-5", "browser", "User5");
        _connectionManager.RegisterConnection(userId2, "mobile-6", "mobile", "User6");

        _connectionManager.RemoveConnections(new List<string> { userId1, userId2 });

        Assert.False(_connectionManager.IsFullyConnected(userId1));
        Assert.False(_connectionManager.IsFullyConnected(userId2));
    }
}