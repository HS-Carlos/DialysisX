using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Controllers;
using DTOs;
using Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using Models;
using Xunit;

namespace Tests.Controllers;

public class LobbyEndpointTests
{
    private readonly Mock<IGameRepository> _gameRepositoryMock = new();
    private readonly Mock<IGamePersistence> _persistenceMock = new();
    private readonly Mock<IGameService> _gameServiceMock = new();

    private LobbyController CreateController(ClaimsPrincipal? user = null)
    {
        var controller = new LobbyController(
            _gameRepositoryMock.Object,
            _persistenceMock.Object,
            _gameServiceMock.Object);

        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = user ?? new ClaimsPrincipal(new ClaimsIdentity())
            }
        };

        return controller;
    }

    // Tests that GetAllLobbies returns all active games wrapped in an Ok response.
    [Fact]
    public void GetAllLobbies_ReturnsOk()
    {
        var games = new List<ActiveGame>
        {
            new ActiveGame { Id = 1 },
            new ActiveGame { Id = 2 }
        };

        _gameRepositoryMock.Setup(r => r.GetAllActiveGames()).Returns(games);

        var result = CreateController().GetAllLobbies();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Same(games, ok.Value);
    }

    // Tests that GetLobbyById returns the requested lobby when it exists.
    [Fact]
    public void GetLobbyById_WhenFound_ReturnsOk()
    {
        var game = new ActiveGame { Id = 1 };
        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns(game);

        var result = CreateController().GetLobbyById(1);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Same(game, ok.Value);
    }

    // Tests that GetLobbyById returns NotFound when the lobby does not exist.
    [Fact]
    public void GetLobbyById_WhenMissing_ReturnsNotFound()
    {
        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns((ActiveGame?)null);

        var result = CreateController().GetLobbyById(1);

        Assert.IsType<NotFoundResult>(result);
    }

    // Tests that CreateLobby returns BadRequest when the video does not exist.
    [Fact]
    public void CreateLobby_WhenVideoMissing_ReturnsBadRequest()
    {
        _persistenceMock.Setup(p => p.GetVideoById("video-1")).Returns((VideoRoute?)null);

        var dto = new CreateGameDto("video-1", "owner-1");
        var result = CreateController().CreateLobby(dto);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Video not found!", bad.Value);
    }

    // Tests that CreateLobby successfully creates a lobby when the video exists.
    [Fact]
    public void CreateLobby_WhenVideoExists_ReturnsCreated()
    {
        var video = new VideoRoute
        {
            Id = "video-1",
            Duration = 123
        };

        var game = new ActiveGame { Id = 99 };

        _persistenceMock.Setup(p => p.GetVideoById("video-1")).Returns(video);
        _gameRepositoryMock.Setup(r => r.CreateGame("video-1", "owner-1", 123)).Returns(game);

        var dto = new CreateGameDto("video-1", "owner-1");
        var result = CreateController().CreateLobby(dto);

        var created = Assert.IsType<CreatedResult>(result);
        Assert.Equal("/lobby/99", created.Location);
        Assert.Same(game, created.Value);
    }

    // Tests that JoinLobby returns BadRequest when the game does not exist.
    [Fact]
    public void JoinLobby_WhenGameMissing_ReturnsBadRequest()
    {
        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns((ActiveGame?)null);

        var dto = new JoinGameDto("user-1", 1);
        var result = CreateController().JoinLobby(dto);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Game not Found!", bad.Value);
    }

    // Tests that JoinLobby blocks users from joining a started game.
    [Fact]
    public void JoinLobby_WhenStarted_ReturnsBadRequest()
    {
        var game = new ActiveGame
        {
            Id = 1,
            State = GameState.started,
            UserIds = new List<string>(),
            UserTimestamps = new Dictionary<string, int>(),
            UserSpeeds = new Dictionary<string, double>()
        };

        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns(game);

        var dto = new JoinGameDto("user-1", 1);
        var result = CreateController().JoinLobby(dto);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Game has already started!", bad.Value);
    }

    // Tests that JoinLobby blocks users from joining a finished game.
    [Fact]
    public void JoinLobby_WhenFinished_ReturnsBadRequest()
    {
        var game = new ActiveGame
        {
            Id = 1,
            State = GameState.finished,
            UserIds = new List<string>(),
            UserTimestamps = new Dictionary<string, int>(),
            UserSpeeds = new Dictionary<string, double>()
        };

        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns(game);

        var dto = new JoinGameDto("user-1", 1);
        var result = CreateController().JoinLobby(dto);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Game has already finished!", bad.Value);
    }

    // Tests that JoinLobby prevents joining when the lobby is already full.
    [Fact]
    public void JoinLobby_WhenFull_ReturnsBadRequest()
    {
        var game = new ActiveGame
        {
            Id = 1,
            State = GameState.waiting,
            UserIds = new List<string> { "a", "b", "c", "d" },
            UserTimestamps = new Dictionary<string, int>(),
            UserSpeeds = new Dictionary<string, double>()
        };

        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns(game);

        var dto = new JoinGameDto("user-1", 1);
        var result = CreateController().JoinLobby(dto);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Game is full!", bad.Value);
    }

    // Tests that JoinLobby returns the existing game when the user already joined.
    [Fact]
    public void JoinLobby_WhenAlreadyJoined_ReturnsOk()
    {
        var game = new ActiveGame
        {
            Id = 1,
            State = GameState.waiting,
            UserIds = new List<string> { "user-1" },
            UserTimestamps = new Dictionary<string, int> { ["user-1"] = 0 },
            UserSpeeds = new Dictionary<string, double> { ["user-1"] = 1.0 }
        };

        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns(game);

        var dto = new JoinGameDto("user-1", 1);
        var result = CreateController().JoinLobby(dto);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Same(game, ok.Value);
    }

    // Tests that JoinLobby adds a new user and initializes their state correctly.
    [Fact]
    public void JoinLobby_WhenNewUserJoins_ReturnsCreatedAndMutatesGame()
    {
        var game = new ActiveGame
        {
            Id = 1,
            State = GameState.waiting,
            UserIds = new List<string>(),
            UserTimestamps = new Dictionary<string, int>(),
            UserSpeeds = new Dictionary<string, double>()
        };

        _gameRepositoryMock.Setup(r => r.GetGameById(1)).Returns(game);

        var dto = new JoinGameDto("user-1", 1);
        var result = CreateController().JoinLobby(dto);

        var created = Assert.IsType<CreatedResult>(result);
        Assert.Equal("/lobby/1", created.Location);
        Assert.Same(game, created.Value);
        Assert.Contains("user-1", game.UserIds);
        Assert.Equal(0, game.UserTimestamps["user-1"]);
        Assert.Equal(1.0, game.UserSpeeds["user-1"]);
    }

    // Tests that GetActiveGame returns null values when no active game exists.
    [Fact]
    public void GetActiveGame_WhenNone_ReturnsNulls()
    {
        _gameRepositoryMock.Setup(r => r.GetAllActiveGames()).Returns(new List<ActiveGame>());

        var result = CreateController().GetActiveGame();

        var ok = Assert.IsType<OkObjectResult>(result);
        var playbackId = ok.Value!.GetType().GetProperty("playbackId")!.GetValue(ok.Value);
        var gameId = ok.Value!.GetType().GetProperty("gameId")!.GetValue(ok.Value);

        Assert.Null(playbackId);
        Assert.Null(gameId);
    }

    // Tests that GetActiveGame returns playback and game information for a started game.
    [Fact]
    public void GetActiveGame_WhenStartedGameExists_ReturnsPlaybackIdAndGameId()
    {
        var game = new ActiveGame
        {
            Id = 7,
            VideoId = "video-1",
            State = GameState.started,
            UserIds = new List<string>(),
            UserTimestamps = new Dictionary<string, int>(),
            UserSpeeds = new Dictionary<string, double>()
        };

        var video = new VideoRoute
        {
            Id = "video-1",
            PlaybackId = "play-1"
        };

        _gameRepositoryMock.Setup(r => r.GetAllActiveGames()).Returns(new List<ActiveGame> { game });
        _persistenceMock.Setup(p => p.GetVideoById("video-1")).Returns(video);

        var result = CreateController().GetActiveGame();

        var ok = Assert.IsType<OkObjectResult>(result);
        var playbackId = ok.Value!.GetType().GetProperty("playbackId")!.GetValue(ok.Value);
        var gameId = ok.Value!.GetType().GetProperty("gameId")!.GetValue(ok.Value);

        Assert.Equal("play-1", playbackId);
        Assert.Equal(7, gameId);
    }

    // Tests that GetAllVideos returns all saved videos.
    [Fact]
    public void GetAllVideos_ReturnsOk()
    {
        var videos = new List<VideoRoute> { new VideoRoute { Id = "video-1" } };
        _persistenceMock.Setup(p => p.GetAllVideos()).Returns(videos);

        var result = CreateController().GetAllVideos();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Same(videos, ok.Value);
    }

    // Tests that CreateVideo returns Created when saving succeeds.
    [Fact]
    public void CreateVideo_WhenSaveSucceeds_ReturnsCreated()
    {
        var video = new VideoRoute { Id = "video-1" };
        _persistenceMock.Setup(p => p.SaveVideo(It.IsAny<CreateVideoDto>())).Returns(video);

        var dto = new CreateVideoDto("route", "name", "desc", 12.5, null);
        var result = CreateController().CreateVideo(dto);

        var created = Assert.IsType<CreatedResult>(result);
        Assert.Equal("/lobby/videos/video-1", created.Location);
        Assert.Same(video, created.Value);
    }

    // Tests that CreateVideo returns BadRequest when saving fails.
    [Fact]
    public void CreateVideo_WhenSaveFails_ReturnsBadRequest()
    {
        _persistenceMock.Setup(p => p.SaveVideo(It.IsAny<CreateVideoDto>())).Returns((VideoRoute?)null);

        var dto = new CreateVideoDto("route", "name", "desc", 12.5, null);
        var result = CreateController().CreateVideo(dto);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Saving Video Failed", bad.Value);
    }
    // Tests that StartLobby returns Ok when the lobby starts successfully.
    [Fact]
    public async Task StartLobby_WhenSuccess_ReturnsOk()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            new[] { new Claim("sub", "user-1") },
            "Bearer"));

        var response = new LobbyStartResponseDto(
            "game-1",
            3,
            "video-1",
            new List<string> { "user-1" },
            DateTime.UtcNow
        );

        _gameServiceMock
            .Setup(s => s.StartLobbySessionAsync(3, "user-1"))
            .ReturnsAsync(response);

        var result = await CreateController(user).StartLobby(3);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Same(response, ok.Value);
    }

    // Tests that StartLobby returns Unauthorized when the JWT has no sub claim.
    [Fact]
    public async Task StartLobby_WhenNoSubClaim_ReturnsUnauthorized()
    {
        var result = await CreateController().StartLobby(3);

        Assert.IsType<UnauthorizedResult>(result);
    }

    // Tests that StartLobby returns NotFound when the lobby does not exist.
    [Fact]
    public async Task StartLobby_WhenLobbyMissing_ReturnsNotFound()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            new[] { new Claim("sub", "user-1") },
            "Bearer"));

        _gameServiceMock.Setup(s => s.StartLobbySessionAsync(3, "user-1"))
            .ThrowsAsync(new KeyNotFoundException());

        var result = await CreateController(user).StartLobby(3);

        Assert.IsType<NotFoundResult>(result);
    }

    // Tests that StartLobby returns Forbid when the user is not allowed to start the lobby.
    [Fact]
    public async Task StartLobby_WhenForbidden_ReturnsForbid()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            new[] { new Claim("sub", "user-1") },
            "Bearer"));

        _gameServiceMock.Setup(s => s.StartLobbySessionAsync(3, "user-1"))
            .ThrowsAsync(new UnauthorizedAccessException());

        var result = await CreateController(user).StartLobby(3);

        Assert.IsType<ForbidResult>(result);
    }

    // Tests that StartLobby returns BadRequest when the lobby is in an invalid state.
    [Fact]
    public async Task StartLobby_WhenInvalidOperation_ReturnsBadRequest()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            new[] { new Claim("sub", "user-1") },
            "Bearer"));

        _gameServiceMock.Setup(s => s.StartLobbySessionAsync(3, "user-1"))
            .ThrowsAsync(new InvalidOperationException("Lobby already started"));

        var result = await CreateController(user).StartLobby(3);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.NotNull(bad.Value);
    }
}
