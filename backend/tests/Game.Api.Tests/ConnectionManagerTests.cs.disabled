using System.Collections.Generic;
using Game.Api.Services;
using Game.Api.Models;

namespace Game.Api.Tests
{
    public class ConnectionManagerTests
    {
        private readonly ConnectionManager _connectionManager;

        public ConnectionManagerTests()
        {
            _connectionManager = new ConnectionManager();
        }

        [Fact]
        public void AddConnection_ShouldAddBrowserConnection()
        {
            int userId = 1;
            string connectionId = "browser-123";
            string username = "TestUser";

            _connectionManager.AddConnection(userId, connectionId, "browser", username);

            Assert.True(_connectionManager.Connections.ContainsKey(userId));
            Assert.Equal(connectionId, _connectionManager.GetBrowserConnectionId(userId));
            Assert.Null(_connectionManager.GetMobileConnectionId(userId));
            Assert.Equal(username, _connectionManager.Connections[userId].UserName);
        }

        [Fact]
        public void AddConnection_ShouldAddMobileConnection()
        {
            int userId = 2;
            string connectionId = "mobile-456";
            string username = "MobileUser";

            _connectionManager.AddConnection(userId, connectionId, "mobile", username);

            Assert.True(_connectionManager.Connections.ContainsKey(userId));
            Assert.Equal(connectionId, _connectionManager.GetMobileConnectionId(userId));
            Assert.Null(_connectionManager.GetBrowserConnectionId(userId));
            Assert.Equal(username, _connectionManager.Connections[userId].UserName);
        }

        [Fact]
        public void UserIsFullyConnected_ShouldReturnTrue_WhenBothConnectionsExist()
        {
            int userId = 3;
            _connectionManager.AddConnection(userId, "browser-1", "browser", "User3");
            _connectionManager.AddConnection(userId, "mobile-1", "mobile", "User3");

            Assert.True(_connectionManager.UserIsFullyConnected(userId));
        }

        [Fact]
        public void UserIsFullyConnected_ShouldReturnFalse_WhenMissingOneConnection()
        {
            int userId = 4;
            _connectionManager.AddConnection(userId, "browser-2", "browser", "User4");

            Assert.False(_connectionManager.UserIsFullyConnected(userId));
        }

        [Fact]
        public void DeleteConnections_ShouldRemoveUsers()
        {
            int userId1 = 5;
            int userId2 = 6;
            _connectionManager.AddConnection(userId1, "browser-5", "browser", "User5");
            _connectionManager.AddConnection(userId2, "mobile-6", "mobile", "User6");

            _connectionManager.DeleteConnections(new List<int> { userId1, userId2 });

            Assert.False(_connectionManager.Connections.ContainsKey(userId1));
            Assert.False(_connectionManager.Connections.ContainsKey(userId2));
        }
    }
}