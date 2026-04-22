using System.Collections.Generic;
using Game.Api.Services;
using Game.Api.Models;

namespace Game.Api.Tests
{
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
            int userId = 1;
            string connectionId = "browser-123";
            string username = "TestUser";

            _connectionManager.RegisterConnection(userId, connectionId, "browser", username);

            Assert.True(_connectionManager.ActiveConnections.ContainsKey(userId));
            Assert.Equal(connectionId, _connectionManager.GetBrowserConnectionId(userId));
            Assert.Null(_connectionManager.GetMobileConnectionId(userId));
            Assert.Equal(username, _connectionManager.ActiveConnections[userId].UserName);
        }

        [Fact]
        public void RegisterConnection_ShouldAddMobileConnection()
        {
            int userId = 2;
            string connectionId = "mobile-456";
            string username = "MobileUser";

            _connectionManager.RegisterConnection(userId, connectionId, "mobile", username);

            Assert.True(_connectionManager.ActiveConnections.ContainsKey(userId));
            Assert.Equal(connectionId, _connectionManager.GetMobileConnectionId(userId));
            Assert.Null(_connectionManager.GetBrowserConnectionId(userId));
            Assert.Equal(username, _connectionManager.ActiveConnections[userId].UserName);
        }

        [Fact]
        public void IsFullyConnected_ShouldReturnTrue_WhenBothConnectionsExist()
        {
            int userId = 3;
            _connectionManager.RegisterConnection(userId, "browser-1", "browser", "User3");
            _connectionManager.RegisterConnection(userId, "mobile-1", "mobile", "User3");

            Assert.True(_connectionManager.IsFullyConnected(userId));
        }

        [Fact]
        public void IsFullyConnected_ShouldReturnFalse_WhenMissingOneConnection()
        {
            int userId = 4;
            _connectionManager.RegisterConnection(userId, "browser-2", "browser", "User4");

            Assert.False(_connectionManager.IsFullyConnected(userId));
        }

        [Fact]
        public void DeleteConnections_ShouldRemoveUsers()
        {
            int userId1 = 5;
            int userId2 = 6;
            _connectionManager.RegisterConnection(userId1, "browser-5", "browser", "User5");
            _connectionManager.RegisterConnection(userId2, "mobile-6", "mobile", "User6");

            _connectionManager.RemoveConnections(new List<int> { userId1, userId2 });

            Assert.False(_connectionManager.ActiveConnections.ContainsKey(userId1));
            Assert.False(_connectionManager.ActiveConnections.ContainsKey(userId2));
        }
    }
}