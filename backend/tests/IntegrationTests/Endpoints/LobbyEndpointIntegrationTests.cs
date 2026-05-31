using Controllers;
using Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Models;
using Repositories;
using Services;
using IntegrationTests.Fixtures;

namespace IntegrationTests.Endpoints;

// These tests call the controller directly, but still use the real repository and service.
// The hub context is not used here, so null is enough for construction.
public class LobbyEndpointIntegrationTests : IDisposable
{
    private readonly DatabaseFixture _fixture = new();
    private readonly GameRepository _gameRepository;
    private readonly GameService _gameService;
    private readonly GamePersistence _gamePersistence;
    private readonly LobbyController _controller;

    public LobbyEndpointIntegrationTests()
    {
        _gameRepository = new GameRepository();
        _gamePersistence = new GamePersistence(_fixture.Context);
        var connectionManager = new UserConnectionManager();
        _gameService = new GameService(
            _gameRepository,
            _gamePersistence,
            connectionManager,
            _fixture.Context
        );

        _controller = new LobbyController(
            _gameRepository,
            _gamePersistence,
            _gameService,
            null!
        );
    }

    [Fact]
    // Arrange: repository has no games (fresh fixture).
    // Act: request all lobbies from the controller.
    // Assert: response is 200 OK with an empty list of ActiveGame.
    public void GetAllLobbies_ReturnsEmptyListWhenNoGamesExist()
    {
        var result = _controller.GetAllLobbies();

        var ok = Assert.IsType<OkObjectResult>(result);
        var games = Assert.IsAssignableFrom<List<ActiveGame>>(ok.Value);
        Assert.Empty(games);
    }

    // Arrange: create two games in the repository.
    // Act: call GetAllLobbies.
    // Assert: response contains both created ActiveGame entries.
    [Fact]
    public void GetAllLobbies_ReturnsAllActiveGames()
    {
        _gameRepository.CreateGame("video-1", "user-1", 100, 10);
        _gameRepository.CreateGame("video-2", "user-2", 120, 12);

        var result = _controller.GetAllLobbies();

        var ok = Assert.IsType<OkObjectResult>(result);
        var games = Assert.IsAssignableFrom<List<ActiveGame>>(ok.Value);
        Assert.Equal(2, games.Count);
        Assert.Contains(games, g => g.Id == 1);
        Assert.Contains(games, g => g.Id == 2);
    }

    // Arrange: create a game and get its id.
    // Act: request the lobby by id.
    // Assert: returns 200 OK with the expected ActiveGame payload.
    [Fact]
    public void GetLobbyById_WhenExists_ReturnsGame()
    {
        var game = _gameRepository.CreateGame("video-1", "user-1", 100, 10);

        var result = _controller.GetLobbyById(game.Id);

        var ok = Assert.IsType<OkObjectResult>(result);
        var returnedGame = Assert.IsType<ActiveGame>(ok.Value);
        Assert.Equal(game.Id, returnedGame.Id);
        Assert.Equal("user-1", returnedGame.OwnerUserId);
    }

    // Arrange: no game with id 999 exists.
    // Act: request a non-existing lobby id.
    // Assert: controller returns 404 NotFound.
    [Fact]
    public void GetLobbyById_WhenNotExists_ReturnsNotFound()
    {
        var result = _controller.GetLobbyById(999);

        Assert.IsType<NotFoundResult>(result);
    }

    // Arrange: create a game and prepare a JoinGameDto for a new user.
    // Act: call JoinLobby to add the user to the game.
    // Assert: returns 201 Created with location and user added in both response and repository.
    [Fact]
    public void JoinLobby_WhenGameExists_UserJoinsSuccessfully()
    {
        var game = _gameRepository.CreateGame("video-1", "user-1", 100, 10);

        var dto = new DTOs.JoinGameDto("user-2", game.Id);
        var result = _controller.JoinLobby(dto);

        var created = Assert.IsType<CreatedResult>(result);
        Assert.Equal($"/lobby/{game.Id}", created.Location);
        var returnedGame = Assert.IsType<ActiveGame>(created.Value);
        Assert.Contains("user-2", returnedGame.UserIds.Keys);

        var gameInRepo = _gameRepository.GetGameById(game.Id);
        Assert.NotNull(gameInRepo);
        Assert.Contains("user-2", gameInRepo.UserIds.Keys);
    }

    // Arrange: prepare a JoinGameDto referencing a non-existing game id.
    // Act: attempt to join.
    // Assert: controller returns 400 BadRequest with an explanatory message.
    [Fact]
    public void JoinLobby_WhenGameNotFound_ReturnsBadRequest()
    {
        var dto = new DTOs.JoinGameDto("user-1", 999);
        var result = _controller.JoinLobby(dto);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Game not Found!", badRequest.Value);
    }

    // Arrange: fill the game's user collections to simulate a full lobby.
    // Act: try to join with another user.
    // Assert: controller returns 400 BadRequest with "Game is full!" message.
    [Fact]
    public void JoinLobby_WhenGameFull_ReturnsBadRequest()
    {
        var game = _gameRepository.CreateGame("video-1", "user-1", 100, 10);
        game.UserIds.TryAdd("user-2", true);
        game.UserIds.TryAdd("user-3", true);
        game.UserIds.TryAdd("user-4", true);
        game.UserTimestamps["user-2"] = 0;
        game.UserTimestamps["user-3"] = 0;
        game.UserTimestamps["user-4"] = 0;
        game.UserSpeeds["user-2"] = 1.0;
        game.UserSpeeds["user-3"] = 1.0;
        game.UserSpeeds["user-4"] = 1.0;
        game.UserPositions["user-2"] = 0;
        game.UserPositions["user-3"] = 0;
        game.UserPositions["user-4"] = 0;

        var dto = new DTOs.JoinGameDto("user-5", game.Id);
        var result = _controller.JoinLobby(dto);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Game is full!", badRequest.Value);
    }

    // Arrange: create a game and set its state to started.
    // Act: attempt to join after the game has started.
    // Assert: controller returns 400 BadRequest (payload may contain reason).
    [Fact]
    public void JoinLobby_WhenGameStarted_ReturnsBadRequest()
    {
        var game = _gameRepository.CreateGame("video-1", "user-1", 100, 10);
        game.State = GameState.started;

        var dto = new DTOs.JoinGameDto("user-2", game.Id);
        var result = _controller.JoinLobby(dto);

        var badRequest = Assert.IsType<BadRequestObjectResult>(result);
        Assert.NotNull(badRequest.Value);
    }

    // Arrange: no active game is started in the repository.
    // Act: call GetActiveGame endpoint.
    // Assert: response contains null playbackId and null gameId indicating no active game.
    [Fact]
    public void GetActiveGame_WhenNoGameStarted_ReturnsNull()
    {
        var result = _controller.GetActiveGame();

        var ok = Assert.IsType<OkObjectResult>(result);
        var response = ok.Value;
        var playbackId = response?.GetType().GetProperty("playbackId")?.GetValue(response);
        var gameId = response?.GetType().GetProperty("gameId")?.GetValue(response);

        Assert.Null(playbackId);
        Assert.Null(gameId);
    }

    public void Dispose()
    {
        _fixture?.Dispose();
    }
}
