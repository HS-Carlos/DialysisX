using System.Security.Claims;
using Controllers;
using DTOs;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;
using Models;
using Services;
using Xunit;

namespace Tests.Controllers;

public class AuthControllerTests
{
    private readonly Mock<IAuthService> _authServiceMock = new();
    private readonly Mock<IQrSessionService> _qrSessionServiceMock = new();

    private AuthController CreateController(ClaimsPrincipal? user = null, string? bearerToken = null)
    {
        var httpContext = new DefaultHttpContext
        {
            User = user ?? new ClaimsPrincipal(new ClaimsIdentity())
        };

        if (!string.IsNullOrEmpty(bearerToken))
            httpContext.Request.Headers.Authorization = $"Bearer {bearerToken}";

        return new AuthController(_authServiceMock.Object, _qrSessionServiceMock.Object)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = httpContext
            }
        };
    }

    // Tests that SignUp returns BadRequest when the request model is invalid.
    [Fact]
    public async Task SignUp_WhenModelInvalid_ReturnsBadRequest()
    {
        var controller = CreateController();
        controller.ModelState.AddModelError("Email", "Required");

        var result = await controller.SignUp(new RegisterRequestDto());

        Assert.IsType<BadRequestObjectResult>(result);
    }

    // Tests that SignUp returns Conflict when the service reports a registration error.
    [Fact]
    public async Task SignUp_WhenServiceReturnsError_ReturnsConflict()
    {
        var request = new RegisterRequestDto();

        _authServiceMock.Setup(s => s.SignUpAsync(request)).ReturnsAsync("email already exists");

        var result = await CreateController().SignUp(request);

        var conflict = Assert.IsType<ConflictObjectResult>(result);
        Assert.Equal("email already exists", GetMessage(conflict.Value));
    }

    // Tests that SignUp returns Ok when registration succeeds.
    [Fact]
    public async Task SignUp_WhenSuccess_ReturnsOk()
    {
        var request = new RegisterRequestDto();

        _authServiceMock.Setup(s => s.SignUpAsync(request)).ReturnsAsync((string?)null);

        var result = await CreateController().SignUp(request);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal("User registered successfully", GetMessage(ok.Value));
    }

    // Tests that Login returns Unauthorized when credentials are invalid.
    [Fact]
    public async Task Login_WhenInvalidCredentials_ReturnsUnauthorized()
    {
        var request = new AuthRequestDto();

        _authServiceMock.Setup(s => s.LoginAsync(request)).ReturnsAsync((AuthResponseDto?)null);

        var result = await CreateController().Login(request);

        var unauthorized = Assert.IsType<UnauthorizedObjectResult>(result);
        Assert.Equal("Invalid username or password.", GetMessage(unauthorized.Value));
    }

    // Tests that Login returns Ok with the authentication response when credentials are valid.
    [Fact]
    public async Task Login_WhenSuccess_ReturnsOk()
    {
        var request = new AuthRequestDto();
        var response = new AuthResponseDto();

        _authServiceMock.Setup(s => s.LoginAsync(request)).ReturnsAsync(response);

        var result = await CreateController().Login(request);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Same(response, ok.Value);
    }

    // Tests that CreateQrSession returns a QR session token and expiration date.
    [Fact]
    public void CreateQrSession_ReturnsOkWithTokenAndExpiresAt()
    {
        var session = new QrSession
        {
            Token = "qr-1",
            ExpiresAt = DateTime.UtcNow.AddMinutes(5)
        };

        _qrSessionServiceMock.Setup(s => s.CreateSession()).Returns(session);

        var result = CreateController().CreateQrSession();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal("qr-1", GetProperty(ok.Value, "token"));
        Assert.Equal(session.ExpiresAt, GetProperty(ok.Value, "expiresAt"));
    }

    // Tests that QrAuthenticate returns Unauthorized when the user identity is missing.
    [Fact]
    public void QrAuthenticate_WhenNoIdentityName_ReturnsUnauthorized()
    {
        var result = CreateController().QrAuthenticate(new QrAuthRequestDto());

        var unauthorized = Assert.IsType<UnauthorizedObjectResult>(result);
        Assert.Equal("Could not identify user from token.", GetMessage(unauthorized.Value));
    }

    // Tests that QrAuthenticate returns BadRequest when the QR session is invalid or expired.
    [Fact]
    public void QrAuthenticate_WhenSessionInvalid_ReturnsBadRequest()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            new[] { new Claim(ClaimTypes.Name, "john") },
            "Bearer"));

        _qrSessionServiceMock
            .Setup(s => s.AuthenticateSession("token-1", "john", "john", "jwt-1"))
            .Returns(false);

        var controller = CreateController(user, "jwt-1");

        var request = new QrAuthRequestDto
        {
            Token = "token-1"
        };

        var result = controller.QrAuthenticate(request);

        var bad = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("QR session is invalid or expired.", GetMessage(bad.Value));
    }

    // Tests that QrAuthenticate returns Ok when the QR session is authenticated successfully.
    [Fact]
    public void QrAuthenticate_WhenSuccess_ReturnsOk()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            new[] { new Claim(ClaimTypes.Name, "john") },
            "Bearer"));

        _qrSessionServiceMock
            .Setup(s => s.AuthenticateSession("token-1", "john", "john", "jwt-1"))
            .Returns(true);

        var controller = CreateController(user, "jwt-1");

        var request = new QrAuthRequestDto
        {
            Token = "token-1"
        };

        var result = controller.QrAuthenticate(request);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal("QR session authenticated successfully.", GetMessage(ok.Value));
    }

    // Tests that GetQrStatus returns NotFound when the QR session does not exist.
    [Fact]
    public void GetQrStatus_WhenMissing_ReturnsNotFound()
    {
        _qrSessionServiceMock.Setup(s => s.GetSession("token-1")).Returns((QrSession?)null);

        var result = CreateController().GetQrStatus("token-1");

        var notFound = Assert.IsType<NotFoundObjectResult>(result);
        Assert.Equal("QR session not found.", GetMessage(notFound.Value));
    }

    // Tests that GetQrStatus returns authenticated session details when the session is authenticated.
    [Fact]
    public void GetQrStatus_WhenAuthenticated_ReturnsTokenAndUsername()
    {
        var session = new QrSession
        {
            Status = QrSessionStatus.Authenticated,
            JwtToken = "jwt-1",
            Username = "john"
        };

        _qrSessionServiceMock.Setup(s => s.GetSession("token-1")).Returns(session);

        var result = CreateController().GetQrStatus("token-1");

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal("authenticated", GetProperty(ok.Value, "status"));
        Assert.Equal("jwt-1", GetProperty(ok.Value, "token"));
        Assert.Equal("john", GetProperty(ok.Value, "username"));
    }

    // Tests that GetQrStatus hides token and username when the session is still pending.
    [Fact]
    public void GetQrStatus_WhenPending_ReturnsNullTokenAndUsername()
    {
        var session = new QrSession
        {
            Status = QrSessionStatus.Pending
        };

        _qrSessionServiceMock.Setup(s => s.GetSession("token-1")).Returns(session);

        var result = CreateController().GetQrStatus("token-1");

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal("pending", GetProperty(ok.Value, "status"));
        Assert.Null(GetProperty(ok.Value, "token"));
        Assert.Null(GetProperty(ok.Value, "username"));
    }

    // Tests that GetWebSessionStatus returns Unauthorized when the user identity is missing.
    [Fact]
    public void GetWebSessionStatus_WhenNoIdentityName_ReturnsUnauthorized()
    {
        var result = CreateController(new ClaimsPrincipal(new ClaimsIdentity())).GetWebSessionStatus();

        var unauthorized = Assert.IsType<UnauthorizedObjectResult>(result);
        Assert.Equal("Could not identify user from token.", GetMessage(unauthorized.Value));
    }

    // Tests that GetWebSessionStatus returns authentication status for the current user.
    [Fact]
    public void GetWebSessionStatus_WhenAuthenticated_ReturnsOk()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            new[] { new Claim(ClaimTypes.Name, "john") },
            "Bearer"));

        _qrSessionServiceMock.Setup(s => s.HasAuthenticatedSession("john")).Returns(true);

        var result = CreateController(user).GetWebSessionStatus();

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(true, GetProperty(ok.Value, "isAuthenticated"));
    }

    // Tests that Refresh returns Unauthorized when the refresh token is invalid or expired.
    [Fact]
    public async Task Refresh_WhenInvalidToken_ReturnsUnauthorized()
    {
        var request = new RefreshTokenRequestDto();

        _authServiceMock.Setup(s => s.RefreshTokenAsync(request)).ReturnsAsync((AuthResponseDto?)null);

        var result = await CreateController().Refresh(request);

        var unauthorized = Assert.IsType<UnauthorizedObjectResult>(result);
        Assert.Equal("Invalid or expired refresh token.", GetMessage(unauthorized.Value));
    }

    // Tests that Refresh returns Ok with a new authentication response when refresh succeeds.
    [Fact]
    public async Task Refresh_WhenSuccess_ReturnsOk()
    {
        var request = new RefreshTokenRequestDto();
        var response = new AuthResponseDto();

        _authServiceMock.Setup(s => s.RefreshTokenAsync(request)).ReturnsAsync(response);

        var result = await CreateController().Refresh(request);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Same(response, ok.Value);
    }

    private static string? GetMessage(object? value) => GetProperty(value, "message")?.ToString();

    private static object? GetProperty(object? value, string name)
    {
        if (value == null) return null;
        return value.GetType().GetProperty(name)?.GetValue(value);
    }
}