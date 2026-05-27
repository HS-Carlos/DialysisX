using System.Net;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace ApiGateway.Tests;

// ─────────────────────────────────────────────────────────────────────────────
// END-TO-END TESTS — API Gateway authorization layer
//
// What we test:
//   That YARP applies the correct authorization policy to each route.
//   We do NOT test backend business logic here — only whether the gateway
//   allows or blocks each request based on the presence of a valid JWT.
//
// Route policy map (from ApiGateway/appsettings.json):
//   PUBLIC  → /api/Auth/**            (except qr-authenticate)
//   PUBLIC  → /gamehub/**
//   PROTECTED → /api/Auth/qr-authenticate
//   PROTECTED → /api/**               (everything else)
//   PROTECTED → /lobby/**
//
// Requirements:
//   The full Docker stack must be running before executing these tests:
//     docker compose up --build
// ─────────────────────────────────────────────────────────────────────────────
public class GatewayAuthorizationTests : IAsyncLifetime
{
    // Each xUnit test class gets a fresh instance, so _client is isolated per test.
    private HttpClient _client = null!;

    private const string GatewayBaseUrl = "http://localhost:8080";

    // Dedicated test account — created once in InitializeAsync if it doesn't exist.
    // Using a fixed account avoids leaving random rows in the DB on every run.
    private const string TestUsername = "gw_testuser";
    private const string TestEmail    = "gw_testuser@dialysisx.test";
    private const string TestPassword = "GwTest1234!";
    private const string TestPhone    = "+34600000001";

    // ── SETUP / TEARDOWN ─────────────────────────────────────────────────────

    public async Task InitializeAsync()
    {
        _client = new HttpClient { BaseAddress = new Uri(GatewayBaseUrl) };

        // Create the test user if it doesn't exist yet.
        // 409 Conflict means it was already registered in a previous run — that's fine.
        await EnsureTestUserExistsAsync();
    }

    public Task DisposeAsync()
    {
        _client.Dispose();
        return Task.CompletedTask;
    }

    // ── HELPERS ──────────────────────────────────────────────────────────────

    // Serialize any object as JSON and wrap it in the correct Content-Type header.
    private static StringContent AsJson(object body) =>
        new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");

    private async Task EnsureTestUserExistsAsync()
    {
        var payload = AsJson(new
        {
            username    = TestUsername,
            email       = TestEmail,
            password    = TestPassword,
            phoneNumber = TestPhone
        });

        // We don't assert the response — 201/200 means created, 409 means already exists.
        await _client.PostAsync("/api/Auth/signup", payload);
    }

    // Logs in with the test account and returns the access token from the response.
    private async Task<string> GetValidJwtAsync()
    {
        var payload  = AsJson(new { username = TestUsername, password = TestPassword });
        var response = await _client.PostAsync("/api/Auth/login", payload);

        response.EnsureSuccessStatusCode();

        using var json = await JsonDocument.ParseAsync(
            await response.Content.ReadAsStreamAsync());

        return json.RootElement.GetProperty("accessToken").GetString()
            ?? throw new InvalidOperationException("accessToken missing from login response");
    }

    // ── PUBLIC ROUTES — gateway must NOT return 401 ───────────────────────────
    //
    // Strategy: we send an intentionally malformed or empty body so the backend
    // returns a validation error (400) or a business error (409), but never 401.
    // Getting anything other than 401 proves the gateway forwarded the request.

    [Fact]
    public async Task Signup_WithoutJwt_GatewayForwardsToBackend()
    {
        // Empty body → backend returns 400 (model validation fails).
        // If we got 401 it would mean the gateway is incorrectly blocking signup.
        var response = await _client.PostAsync("/api/Auth/signup", AsJson(new { }));

        Assert.NotEqual(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Login_WithoutJwt_GatewayForwardsToBackend()
    {
        // The login endpoint returns 401 for invalid credentials (backend behaviour),
        // which is indistinguishable by status code from a gateway-level 401.
        // We resolve the ambiguity by inspecting the response body:
        //   - Gateway 401 → empty body (ASP.NET Core challenge response)
        //   - Backend 401 → JSON {"message": "Invalid username or password."}
        // Either a non-401 status OR a 401 with the backend's own message confirms
        // the gateway forwarded the request.
        var response = await _client.PostAsync("/api/Auth/login", AsJson(new { }));
        var body     = await response.Content.ReadAsStringAsync();

        if (response.StatusCode == HttpStatusCode.Unauthorized)
        {
            Assert.Contains("Invalid username or password", body);
        }
    }

    [Fact]
    public async Task QrSession_WithoutJwt_GatewayForwardsToBackend()
    {
        // qr-session is explicitly public — the backend creates a new QR session
        // and returns 200 with a token, even without a JWT.
        var response = await _client.PostAsync("/api/Auth/qr-session", content: null);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task QrStatus_WithFakeToken_GatewayForwardsToBackend()
    {
        // qr-status is public — a non-existent token gets a 404 from the backend,
        // not a 401 from the gateway.
        var response = await _client.GetAsync("/api/Auth/qr-status/this-token-does-not-exist");

        Assert.NotEqual(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    // ── PROTECTED ROUTES — gateway must return 401 without JWT ────────────────
    //
    // For these routes the gateway validates the Authorization header BEFORE
    // proxying. An absent or invalid JWT results in an immediate 401 from the
    // gateway itself — the backend is never contacted.

    [Fact]
    public async Task QrAuthenticate_WithoutJwt_IsBlockedByGateway()
    {
        // Although /api/Auth/** is public by default, qr-authenticate has its own
        // more-specific route with AuthorizationPolicy = "default", so it overrides
        // the catch-all and requires a JWT.
        var response = await _client.PostAsync(
            "/api/Auth/qr-authenticate",
            AsJson(new { token = "any-token" }));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task WebSessionStatus_WithoutJwt_IsBlockedByGateway()
    {
        var response = await _client.GetAsync("/api/Auth/web-session-status");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task LobbyActive_WithoutJwt_IsBlockedByGateway()
    {
        // /lobby/** is fully protected — even a GET requires a valid JWT.
        var response = await _client.GetAsync("/lobby/active");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    // ── AUTHENTICATED REQUEST — valid JWT must be accepted by the gateway ─────

    [Fact]
    public async Task ProtectedRoute_WithValidJwt_GatewayForwardsToBackend()
    {
        // Obtain a real JWT by logging in with the test account.
        var jwt = await GetValidJwtAsync();

        // Attach the Bearer token — exactly as the web app and mobile app do.
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", jwt);

        var response = await _client.GetAsync("/api/Auth/web-session-status");

        // 401 here would mean the gateway rejected a valid JWT.
        // Any other status (200, 404, 500...) means the gateway accepted it
        // and forwarded the request to the backend.
        Assert.NotEqual(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
