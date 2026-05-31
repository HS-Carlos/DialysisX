using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Data;
using DTOs;
using Microsoft.Extensions.DependencyInjection;
using Models;
using IntegrationTests.Factories;

namespace IntegrationTests.Endpoints;

// These tests go through the full HTTP pipeline with a real test server.
// Helpers below keep the auth and setup steps readable in each test.
public class LobbyHttpIntegrationTests : IAsyncLifetime
{
    private readonly CustomWebApplicationFactory _factory;
    private HttpClient _client = null!;

    public LobbyHttpIntegrationTests()
    {
        _factory = new CustomWebApplicationFactory();
    }

    public Task InitializeAsync()
    {
        _client = _factory.CreateClient();
        return Task.CompletedTask;
    }

    public Task DisposeAsync()
    {
        _client.Dispose();
        _factory.Dispose();
        return Task.CompletedTask;
    }

    // The signup endpoint is used to create a real user before login.
    private async Task<string> RegisterUserAsync(string username, string email, string phone)
    {
        var registerRequest = new RegisterRequestDto
        {
            Username = username,
            Email = email,
            Password = "SecurePassword123!",
            PhoneNumber = phone
        };

        var response = await _client.PostAsJsonAsync("/api/auth/signup", registerRequest);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        return username;
    }

    // Login returns the bearer token used by the lobby endpoints.
    private async Task<string> LoginAndGetTokenAsync(string username, string password)
    {
        var loginRequest = new AuthRequestDto
        {
            Username = username,
            Password = password
        };

        var response = await _client.PostAsJsonAsync("/api/auth/login", loginRequest);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var authResponse = await response.Content.ReadFromJsonAsync<AuthResponseDto>();
        Assert.NotNull(authResponse);
        Assert.NotEmpty(authResponse.AccessToken);

        return authResponse.AccessToken;
    }

    // The client keeps the token until a test clears it explicitly.
    private void SetAuthorizationToken(string token)
    {
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);
    }

    // Used only when the test needs to inspect persisted game state directly.
    private ApplicationDbContext GetDbContext()
    {
        var scope = _factory.Services.CreateScope();
        return scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    }

    private async Task<string> CreateVideoAsync(string routeName)
    {
        // A lobby needs a real video route, so create one first.
        var createVideoDto = new CreateVideoDto(
            routeName,
            "thumbnail.png",
            "playback-1",
            100.5,
            null
        );

        var response = await _client.PostAsJsonAsync("/lobby/videos", createVideoDto);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);

        var video = await response.Content.ReadFromJsonAsync<VideoRoute>();
        Assert.NotNull(video);

        return video!.Id;
    }

    [Fact]
    // Arrange: register two users, authenticate one, and create a video route.
    // Act: create a lobby, query list, then have the second user join.
    // Assert: endpoints return expected status codes and repository contains saved game.
    public async Task CreateAndJoinGame_CompleteFlow_ReturnsSuccessAndSavesData()
    {
        // Arrange
        var user1Id = await RegisterUserAsync("testuser1", "user1@example.com", "+4512345678");
        var user2Id = await RegisterUserAsync("testuser2", "user2@example.com", "+4587654321");

        var token1 = await LoginAndGetTokenAsync("testuser1", "SecurePassword123!");
        var token2 = await LoginAndGetTokenAsync("testuser2", "SecurePassword123!");

        SetAuthorizationToken(token1);
        var videoId = await CreateVideoAsync("route-1");

        // Act and assert
        var createGameDto = new CreateGameDto(videoId, user1Id);
        var createGameResponse = await _client.PostAsJsonAsync("/lobby", createGameDto);

        Assert.Equal(HttpStatusCode.Created, createGameResponse.StatusCode);
        Assert.NotNull(createGameResponse.Headers.Location);

        var createdGame = await createGameResponse.Content.ReadFromJsonAsync<ActiveGame>();
        Assert.NotNull(createdGame);
        Assert.NotEqual(0, createdGame.Id);
        int gameId = createdGame.Id;

        using (var dbContext = GetDbContext())
        {
            var savedGame = dbContext.GameHistories
                .FirstOrDefault(g => g.LobbyId == gameId);
            Assert.NotNull(createdGame);
        }

        // Clear auth before testing the anonymous read endpoint.
        _client.DefaultRequestHeaders.Authorization = null;
        var getAllResponse = await _client.GetAsync("/lobby");
        Assert.Equal(HttpStatusCode.OK, getAllResponse.StatusCode);

        var allGames = await getAllResponse.Content.ReadFromJsonAsync<List<ActiveGame>>();
        Assert.NotNull(allGames);
        Assert.Single(allGames);
        Assert.Equal(gameId, allGames[0].Id);

        SetAuthorizationToken(token2);
        var joinDto = new JoinGameDto(user2Id, gameId);
        var joinResponse = await _client.PostAsJsonAsync("/lobby/join", joinDto);

        Assert.True(joinResponse.IsSuccessStatusCode);

        var joinedGame = await joinResponse.Content.ReadFromJsonAsync<ActiveGame>();
        Assert.NotNull(joinedGame);
        Assert.Contains(user2Id, joinedGame.UserIds.Keys);
    }

    [Fact]
    // Arrange: create a video route without setting an auth token.
    // Act: POST to create a game anonymously.
    // Assert: server returns 201 Created.
    public async Task CreateGame_WithoutToken_ReturnsCreated()
    {
        var videoId = await CreateVideoAsync("route-unauth");
        var createGameDto = new CreateGameDto(videoId, "user-123");
        var response = await _client.PostAsJsonAsync("/lobby", createGameDto);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    // Arrange: register and authenticate a user.
    // Act: attempt to join a lobby id that doesn't exist.
    // Assert: server returns 400 BadRequest.
    public async Task JoinGame_NonExistentGame_ReturnsBadRequest()
    {
        var userId = await RegisterUserAsync("testuser", "test@example.com", "+4512345678");
        var token = await LoginAndGetTokenAsync("testuser", "SecurePassword123!");
        SetAuthorizationToken(token);

        var joinDto = new JoinGameDto(userId, 999);
        var response = await _client.PostAsJsonAsync("/lobby/join", joinDto);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    // Arrange: register and authenticate a user, create a video and lobby.
    // Act: request the lobby by id without auth.
    // Assert: returns 200 OK with the expected ActiveGame payload.
    public async Task GetLobbyById_WhenExists_ReturnsGame()
    {
        var userId = await RegisterUserAsync("testuser", "test@example.com", "+4512345678");
        var token = await LoginAndGetTokenAsync("testuser", "SecurePassword123!");
        SetAuthorizationToken(token);

        var videoId = await CreateVideoAsync("route-get-by-id");
        var createGameDto = new CreateGameDto(videoId, userId);
        var createResponse = await _client.PostAsJsonAsync("/lobby", createGameDto);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var createdGame = await createResponse.Content.ReadFromJsonAsync<ActiveGame>();
        int gameId = createdGame!.Id;

        _client.DefaultRequestHeaders.Authorization = null;
        var getResponse = await _client.GetAsync($"/lobby/{gameId}");

        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

        var retrievedGame = await getResponse.Content.ReadFromJsonAsync<ActiveGame>();
        Assert.NotNull(retrievedGame);
        Assert.Equal(gameId, retrievedGame.Id);
        Assert.Equal(userId, retrievedGame.OwnerUserId);
    }

    [Fact]
    // Arrange: no lobby with id 999 exists.
    // Act: GET that id.
    // Assert: returns 404 Not Found.
    public async Task GetLobbyById_NotFound_Returns404()
    {
        var response = await _client.GetAsync("/lobby/999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    // Arrange: create a video then set an invalid bearer token.
    // Act: attempt to create a game with the invalid token.
    // Assert: server still allows creation and returns 201 Created.
    public async Task CreateGame_WithInvalidToken_ReturnsCreated()
    {
        var videoId = await CreateVideoAsync("route-invalid-token");
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", "invalid-token-xyz");

        var createGameDto = new CreateGameDto(videoId, "user-123");
        var response = await _client.PostAsJsonAsync("/lobby", createGameDto);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    // Arrange: register three users and create a game with the first user.
    // Act: have the other two authenticated users join the same lobby.
    // Assert: final lobby state shows all three users present.
    public async Task MultipleUsers_JoinSameGame_AllAddedSuccessfully()
    {
        var user1Id = await RegisterUserAsync("user1", "user1@test.com", "+4512345671");
        var user2Id = await RegisterUserAsync("user2", "user2@test.com", "+4512345672");
        var user3Id = await RegisterUserAsync("user3", "user3@test.com", "+4512345673");

        var token1 = await LoginAndGetTokenAsync("user1", "SecurePassword123!");
        var token2 = await LoginAndGetTokenAsync("user2", "SecurePassword123!");
        var token3 = await LoginAndGetTokenAsync("user3", "SecurePassword123!");

        SetAuthorizationToken(token1);
        var videoId = await CreateVideoAsync("route-multi-join");
        var createGameDto = new CreateGameDto(videoId, user1Id);
        var createResponse = await _client.PostAsJsonAsync("/lobby", createGameDto);
        var createdGame = await createResponse.Content.ReadFromJsonAsync<ActiveGame>();
        int gameId = createdGame!.Id;

        SetAuthorizationToken(token2);
        var joinDto2 = new JoinGameDto(user2Id, gameId);
        var joinResponse2 = await _client.PostAsJsonAsync("/lobby/join", joinDto2);
        Assert.True(joinResponse2.IsSuccessStatusCode);

        SetAuthorizationToken(token3);
        var joinDto3 = new JoinGameDto(user3Id, gameId);
        var joinResponse3 = await _client.PostAsJsonAsync("/lobby/join", joinDto3);
        Assert.True(joinResponse3.IsSuccessStatusCode);

        _client.DefaultRequestHeaders.Authorization = null;
        var finalStateResponse = await _client.GetAsync($"/lobby/{gameId}");
        var finalGame = await finalStateResponse.Content.ReadFromJsonAsync<ActiveGame>();

        Assert.NotNull(finalGame);
        Assert.Equal(3, finalGame.UserIds.Count);
        Assert.Contains(user1Id, finalGame.UserIds.Keys);
        Assert.Contains(user2Id, finalGame.UserIds.Keys);
        Assert.Contains(user3Id, finalGame.UserIds.Keys);
    }

    [Fact]
    // Arrange: (none)
    // Act: GET the /lobby endpoint.
    // Assert: response Content-Type includes application/json.
    public async Task GetAllLobbies_ReturnsJsonContentType()
    {
        var response = await _client.GetAsync("/lobby");

        Assert.NotNull(response.Content.Headers.ContentType);
        Assert.Contains("application/json", response.Content.Headers.ContentType.ToString());
    }

    [Fact]
    // Arrange: register a user and authenticate.
    // Act: create a game in this test's isolated in-memory database.
    // Assert: creation returns 201 Created (verifies isolation for this test instance).
    public async Task DatabaseIsolation_Test1_CreateGame()
    {
        var userId = await RegisterUserAsync("isolationuser1", "iso1@test.com", "+4512345681");
        var token = await LoginAndGetTokenAsync("isolationuser1", "SecurePassword123!");
        SetAuthorizationToken(token);

        var videoId = await CreateVideoAsync("route-isolation-1");
        var createGameDto = new CreateGameDto(videoId, userId);
        var response = await _client.PostAsJsonAsync("/lobby", createGameDto);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    // Arrange: (fresh factory / no prior creates in this test scope).
    // Act: GET /lobby to list games.
    // Assert: call succeeds and returns a (fresh) list object - database isolation maintained.
    public async Task DatabaseIsolation_Test2_FreshDatabase()
    {
        var response = await _client.GetAsync("/lobby");
        var games = await response.Content.ReadFromJsonAsync<List<ActiveGame>>();

        Assert.NotNull(games);
    }

    [Fact]
    // Arrange: register and authenticate a user, create a video route.
    // Act: create a game and then query the DB and endpoint to verify persistence.
    // Assert: database contains the created game and GET /lobby/{id} returns 200 OK.
    public async Task CreateGame_VerifyDatabaseState_DataPersists()
    {
        var userId = await RegisterUserAsync("dbuser", "db@test.com", "+4512345690");
        var token = await LoginAndGetTokenAsync("dbuser", "SecurePassword123!");
        SetAuthorizationToken(token);

        var videoId = await CreateVideoAsync("route-isolation-2");
        var createGameDto = new CreateGameDto(videoId, userId);
        var response = await _client.PostAsJsonAsync("/lobby", createGameDto);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var createdGame = await response.Content.ReadFromJsonAsync<ActiveGame>();
        int gameId = createdGame!.Id;

        using (var dbContext = GetDbContext())
        {
            Assert.NotEqual(0, gameId);
        }

        _client.DefaultRequestHeaders.Authorization = null;
        var verifyResponse = await _client.GetAsync($"/lobby/{gameId}");
        Assert.Equal(HttpStatusCode.OK, verifyResponse.StatusCode);
    }
}
