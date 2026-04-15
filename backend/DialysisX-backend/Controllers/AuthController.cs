using Microsoft.AspNetCore.Mvc;
using Models;
using System.Threading.Tasks;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IQrSessionService _qrSessionService;

    public AuthController(IAuthService authService, IQrSessionService qrSessionService)
    {
        _authService = authService;
        _qrSessionService = qrSessionService;
    }

    [HttpPost("signup")]
    public async Task<IActionResult> SignUp([FromBody] AuthRequestDto request)
    {
        var success = await _authService.SignUpAsync(request);

        if (!success)
            return BadRequest(new { message = "Username already exists." });

        return Ok(new { message = "User registered successfully." });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] AuthRequestDto request)
    {
        var token = await _authService.LoginAsync(request);

        if (token == null)
            return Unauthorized(new { message = "Invalid username or password." });

        return Ok(new { token = token });
    }

    // --- QR Login endpoints ---

    // 1. Tablet calls this to get a new QR session token
    [HttpPost("qr-session")]
    public IActionResult CreateQrSession()
    {
        var session = _qrSessionService.CreateSession();
        return Ok(new { token = session.Token, expiresAt = session.ExpiresAt });
    }

    // 2. Mobile app calls this after scanning the QR and the user logs in
    [HttpPost("qr-authenticate")]
    public async Task<IActionResult> QrAuthenticate([FromBody] QrAuthRequestDto request)
    {
        // Verify user credentials first
        var jwtToken = await _authService.LoginAsync(new AuthRequestDto
        {
            Username = request.Username,
            Password = request.Password
        });

        if (jwtToken == null)
            return Unauthorized(new { message = "Invalid username or password." });

        // Mark the QR session as authenticated
        var success = _qrSessionService.AuthenticateSession(request.Token, request.Username, request.Username, jwtToken);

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
}
