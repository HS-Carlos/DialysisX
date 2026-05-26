using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Moq;
using Xunit;
using Services;
using Models;
using DTOs;
using Data;
using Interfaces;

namespace backend.Tests;

public class GameServiceTests
{
    private readonly Mock<IUserConnectionManager> _connectionManagerMock;
    private readonly Mock<IGameRepository> _gameRepoMock;
    private readonly Mock<IGamePersistence> _persistenceMock;
    private readonly GameService _service;

    public GameServiceTests()
    {
        _connectionManagerMock = new Mock<IUserConnectionManager>();
        _gameRepoMock = new Mock<IGameRepository>();
        _persistenceMock = new Mock<IGamePersistence>();

        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        var context = new ApplicationDbContext(options);

        _service = new GameService(
            _gameRepoMock.Object,
            _persistenceMock.Object,
            _connectionManagerMock.Object,
            context
        );
    }

    private ActiveGame CreateGame()
    {
        return new ActiveGame
        {
            Id = 1,
            OwnerUserId = "100",
            State = GameState.waiting,
            UserIds = new List<string> { "100", "101" },
            UserTimestamps = new Dictionary<string, int>(),
            UserSpeeds = new Dictionary<string, double>(),
            UserPositions = new Dictionary<string, int>(),
            VideoLength = 100
        };
    }

    [Fact]
    public void JoinGame_GameNotFound_ReturnsFalse()
    {
        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns((ActiveGame)null);

        var result = _service.JoinGame(1, "100", "user", "device", "conn");

        Assert.False(result.Success);
        Assert.Equal("Game Not Found!", result.Error);
    }

    [Fact]
    public void JoinGame_GameNotWaiting_ReturnsFalse()
    {
        var game = CreateGame();
        game.State = GameState.started;

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        var result = _service.JoinGame(1, "100", "user", "device", "conn");

        Assert.False(result.Success);
        Assert.Equal("Game has already started", result.Error);
    }

    [Fact]
    public void JoinGame_UserNotInGame_ReturnsFalse()
    {
        var game = CreateGame();

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        var result = _service.JoinGame(1, "999", "user", "device", "conn");

        Assert.False(result.Success);
        Assert.Equal("User is not part of the game", result.Error);
    }

    [Fact]
    public void JoinGame_ValidUser_RegistersConnection()
    {
        var game = CreateGame();

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        _connectionManagerMock
            .Setup(c => c.RegisterConnection(
                It.IsAny<string>(),
                It.IsAny<string>(),
                It.IsAny<string>(),
                It.IsAny<string>()));

        var result = _service.JoinGame(1, "100", "user", "device", "conn");

        Assert.True(result.Success);
        Assert.Equal("100", result.OwnerUserId);
        Assert.Equal(2, result.UserIds?.Count);

        _connectionManagerMock.Verify(c =>
            c.RegisterConnection("100", "conn", "device", "user"),
            Times.Once);
    }

    [Fact]
    public void StartGame_NotOwner_Fails()
    {
        var game = CreateGame();

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        var result = _service.StartGame(1, "999");

        Assert.False(result.Success);
        Assert.Equal("Game hasn't started yet", result.ErrorMessage);
    }

    [Fact]
    public void StartGame_Fails_WhenUserDisconnected()
    {
        var game = CreateGame();

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        _connectionManagerMock
            .Setup(c => c.IsFullyConnected("100"))
            .Returns(true);

        _connectionManagerMock
            .Setup(c => c.IsFullyConnected("101"))
            .Returns(false);

        var result = _service.StartGame(1, "100");

        Assert.False(result.Success);
    }

    [Fact]
    public void UpdateTimestamp_GameNotStarted_ReturnsError()
    {
        var game = CreateGame();
        game.State = GameState.waiting;

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        var result = _service.UpdateTimestamp(1, "100", 50);

        Assert.False(result.Success);
        Assert.Equal("Game hasn't started yet", result.Error);
    }

    [Fact]
    public void UpdateTimestamp_UserFinishes_GameCompletes()
    {
        var game = CreateGame();
        game.State = GameState.started;

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        _service.UpdateTimestamp(1, "100", 120);

        var result = _service.UpdateTimestamp(1, "101", 120);

        Assert.True(result.GameFinished);
    }


    [Fact]
    public void UpdatePlaybackSpeed_NotStarted_ReturnsError()
    {
        var game = CreateGame();
        game.State = GameState.waiting;

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        var result = _service.UpdatePlaybackSpeed(1, "100", 1.5);

        Assert.False(result.Success);
        Assert.Equal("Game hasn't started yet", result.Error);
    }

    [Fact]
    public void UpdatePlaybackSpeed_ValidUser_ReturnsConnectionId()
    {
        var game = CreateGame();
        game.State = GameState.started;

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        _connectionManagerMock
            .Setup(c => c.GetBrowserConnectionId("100"))
            .Returns("browser-conn");

        var result = _service.UpdatePlaybackSpeed(1, "100", 1.25);

        Assert.True(result.Success);
        Assert.Equal("browser-conn", result.BrowserConnectionId);
    }

    [Fact]
    public void CloseGame_GameNotFound_ReturnsFalse()
    {
        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns((ActiveGame)null);

        var result = _service.CloseGame(1);

        Assert.False(result);
    }

    [Fact]
    public void CloseGame_ValidGame_SavesAndDeletes()
    {
        var game = CreateGame();

        _gameRepoMock
            .Setup(r => r.GetGameById(1))
            .Returns(game);

        var result = _service.CloseGame(1);

        Assert.True(result);

        _persistenceMock.Verify(p => p.SaveGame(game), Times.Once);

        _connectionManagerMock.Verify(c =>
            c.RemoveConnections(game.UserIds),
            Times.Once);

        _gameRepoMock.Verify(r =>
            r.DeleteGame(1),
            Times.Once);
    }
}