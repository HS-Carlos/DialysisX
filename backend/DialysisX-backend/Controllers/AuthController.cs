using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models;
using DTOs;

namespace Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuthService authService, IQrSessionService qrSessionService) : ControllerBase
{
    private readonly IAuthService _authService = authService;
    private readonly IQrSessionService _qrSessionService = qrSessionService;

    [HttpPost("signup")]
    [AllowAnonymous] // Importante para que cualquiera pueda registrarse
    public async Task<IActionResult> SignUp([FromBody] RegisterRequestDto request)
    {
        // Validate format (DataAnnotations from the DTO)
        if (!ModelState.IsValid) 
            return BadRequest(ModelState);

        // Try to register
        var errorMessage = await _authService.SignUpAsync(request);

        // Manage db collisions
        if (errorMessage != null)
            return Conflict(new { message = errorMessage });

        return Ok(new { message = "User registered successfully" });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] AuthRequestDto request)
    {
        var response = await _authService.LoginAsync(request);

        if (response == null)
            return Unauthorized(new { message = "Invalid username or password." });

        return Ok(response);
    }

    // --- QR Login endpoints ---

    // 1. Tablet calls this to get a new QR session token
    [HttpPost("qr-session")]
    public IActionResult CreateQrSession()
    {
        var session = _qrSessionService.CreateSession();
        return Ok(new { token = session.Token, expiresAt = session.ExpiresAt });
    }

    // 2. Mobile app calls this after scanning the QR code (requires a valid JWT)
    [Authorize]
    [HttpPost("qr-authenticate")]
    public IActionResult QrAuthenticate([FromBody] QrAuthRequestDto request)
    {
        var username = User.Identity?.Name;
        if (username is null)
            return Unauthorized(new { message = "Could not identify user from token." });

        var accessToken = Request.Headers.Authorization.ToString().Replace("Bearer ", "");

        var success = _qrSessionService.AuthenticateSession(
            request.Token,
            username,
            username,
            accessToken
        );

        if (!success)
            return BadRequest(new { message = "QR session is invalid or expired." });

        return Ok(new { message = "QR session authenticated successfully." });
    }

    // 3. Tablet polls this to check if the QR has been scanned and authenticated
    [HttpGet("qr-status/{token}")]
    public IActionResult GetQrStatus(string token)
    {
        var session = _qrSessionService.GetSession(token);

        if (session == null)
            return NotFound(new { message = "QR session not found." });

        return Ok(new
        {
            status = session.Status.ToString().ToLower(),
            token = session.Status == QrSessionStatus.Authenticated ? session.JwtToken : null,
            username = session.Status == QrSessionStatus.Authenticated ? session.Username : null
        });
    }

    [Authorize]
    [HttpGet("web-session-status")]
    public IActionResult GetWebSessionStatus()
    {
        var username = User.Identity?.Name;
        if (username is null)
            return Unauthorized(new { message = "Could not identify user from token." });

        return Ok(new { isAuthenticated = _qrSessionService.HasAuthenticatedSession(username) });
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequestDto request)
    {
        var response = await _authService.RefreshTokenAsync(request);

        if (response == null)
            return Unauthorized(new { message = "Invalid or expired refresh token." });

        return Ok(response);
    }
}
