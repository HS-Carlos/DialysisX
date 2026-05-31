using DTOs;
using Interfaces;
using Models;
using Repositories;
using Services;
using IntegrationTests.Fixtures;

namespace IntegrationTests.Services;

// These tests exercise the real service against the in-memory repository and DbContext.
// The goal is to verify service behavior, not to mock the storage layer.
public class GameServiceIntegrationTests : IDisposable
{
    private readonly DatabaseFixture _fixture = new();
    private readonly GameRepository _gameRepository;
    private readonly GameService _gameService;
    private readonly IUserConnectionManager _connectionManager;

    public GameServiceIntegrationTests()
    {
        _gameRepository = new GameRepository();
        _connectionManager = new UserConnectionManager();
        _gameService = new GameService(
            _gameRepository,
            new GamePersistence(_fixture.Context),
            _connectionManager,
            _fixture.Context
        );
    }

    [Fact]
    // Arrange: create a game where the owner is already present.
    // Act: call the service JoinGame using the existing owner's id.
    // Assert: operation succeeds and the user's id appears in both result and repository.
    public void JoinGame_WithExistingUser_ReturnsSuccess()
    {
        var game = _gameRepository.CreateGame("video-1", "user-100", 100, 10);

        var result = _gameService.JoinGame(
            gameId: game.Id,
            userId: "user-100",
            userName: "Alice",
            device: "mobile",
            connectionId: "conn-123"
        );

        Assert.True(result.Success);
        Assert.NotNull(result.UserIds);
        Assert.Contains("user-100", result.UserIds);
        
        var gameInMemory = _gameRepository.GetGameById(game.Id);
        Assert.NotNull(gameInMemory);
        Assert.Contains("user-100", gameInMemory.UserIds.Keys);
    }

    [Fact]
    // Arrange: create a game but the new user is not an expected participant.
    // Act: attempt to join with a different user id.
    // Assert: service returns failure with an explanatory error message.
    public void JoinGame_NewUserNotInLobby_ReturnsError()
    {
        var game = _gameRepository.CreateGame("video-1", "user-100", 100, 10);

        var result = _gameService.JoinGame(game.Id, "user-200", "Bob", "mobile", "conn-2");

        Assert.False(result.Success);
        Assert.Equal("User is not part of the game", result.Error);
    }

    [Fact]
    // Arrange: set up a started game and populate user collections.
    // Act: call UpdateTimestamp for a user.
    // Assert: service indicates success and the timestamp is stored in game state.
    public void UpdateTimestamp_VerifiesTimestampSavedToGameState()
    {
        var game = _gameRepository.CreateGame("video-1", "user-100", 100, 10);
        game.State = GameState.started;
        game.UserIds.TryAdd("user-200", true);
        game.UserTimestamps.TryAdd("user-200", 0);
        game.UserSpeeds.TryAdd("user-200", 1.0);
        game.UserPositions.TryAdd("user-200", 0);

        var result = _gameService.UpdateTimestamp(gameId: game.Id, userId: "user-100", timestamp: 50);

        Assert.True(result.Success);
        Assert.NotNull(result.Timestamps);
        Assert.Equal(50, result.Timestamps?["user-100"]);

        var updatedGame = _gameRepository.GetGameById(game.Id);
        Assert.NotNull(updatedGame);
        Assert.Equal(50, updatedGame.UserTimestamps["user-100"]);
    }

    [Fact]
    // Arrange: no game exists with the requested id.
    // Act: call JoinGame with a non-existent id.
    // Assert: service returns failure and "Game Not Found!" error.
    public void JoinGame_WhenGameNotFound_ReturnsError()
    {
        var result = _gameService.JoinGame(
            gameId: 999,
            userId: "user-100",
            userName: "Alice",
            device: "mobile",
            connectionId: "conn-123"
        );

        Assert.False(result.Success);
        Assert.Equal("Game Not Found!", result.Error);
    }

    [Fact]
    // Arrange: create a game and mark it as finished.
    // Act: attempt to join the finished game.
    // Assert: service rejects the join with an appropriate error message.
    public void JoinGame_WhenGameFinished_RejectsJoin()
    {
        var game = _gameRepository.CreateGame("video-1", "user-100", 100, 10);
        game.State = GameState.finished;

        var result = _gameService.JoinGame(game.Id, "user-100", "Alice", "mobile", "conn-123");

        Assert.False(result.Success);
        Assert.Equal("Game has already finished", result.Error);
    }

    [Fact]
    // Arrange: start a game and set a baseline average speed.
    // Act: request a large speed change from one user.
    // Assert: service clamps/normalizes the playrate into allowed bounds and persists it.
    public void UpdatePlaybackSpeed_NormalizesSpeed()
    {
        var game = _gameRepository.CreateGame("video-1", "user-100", 100, 10);
        game.State = GameState.started;
        game.AverageSpeed = 1.0;

        var result = _gameService.UpdatePlaybackSpeed(gameId: game.Id, userId: "user-100", speed: 3.0);

        Assert.True(result.Success);
        Assert.True(result.Playrate <= 2.5, $"Speed {result.Playrate} exceeds max of 2.5");
        Assert.True(result.Playrate >= 0.5, $"Speed {result.Playrate} below min of 0.5");

        var updatedGame = _gameRepository.GetGameById(game.Id);
        Assert.NotNull(updatedGame);
        Assert.Equal(result.Playrate, updatedGame.UserSpeeds["user-100"]);
    }

    public void Dispose()
    {
        _fixture?.Dispose();
    }
}
