using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("signup")]
    public async Task<IActionResult> SignUp([FromBody] AuthRequestDto request)
    {
        // The service handles checking if the user exists and hashing the password
        var success = await _authService.SignUpAsync(request);
        
        if (!success) 
        {
            return BadRequest(new { message = "Username already exists." });
        }
        
        return Ok(new { message = "User registered successfully." });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] AuthRequestDto request)
    {
        // The service verifies the password hash and returns a token if successful
        var token = await _authService.LoginAsync(request);
        
        if (token == null) 
        {
            return Unauthorized(new { message = "Invalid username or password." });
        }
        
        return Ok(new { token = token });
    }
}