using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Interfaces;
using Models;
using Services;
using Repositories;

namespace Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly IProfileService _profileService;

    public ProfileController(IProfileService profileService)
    {
        _profileService = profileService;
    }

    [HttpGet] 
    public async Task<IActionResult> GetProfile()
    {
        // The username its extracted from JWT Token automatically
        var username = User.FindFirstValue(ClaimTypes.Name);
        
        if (string.IsNullOrEmpty(username))
            return Unauthorized();

        var profile = await _profileService.GetProfileStatsAsync(username);

        if (profile == null)
            return NotFound("User not found");

        return Ok(profile);
    }

    [HttpPatch("update")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto request)
    {
        // Format validation
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userIdClaim = User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value
            ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userIdClaim)) 
            return Unauthorized(new { message = "Invalid token" });

        // Run the service
        var errorMessage = await _profileService.UpdateProfileAsync(userIdClaim, request);

        // Error handling
        if (errorMessage != null) 
        {
            if (errorMessage.Contains("found")) 
                return NotFound(new { message = errorMessage });
                
            return Conflict(new { message = errorMessage });
        }

        return Ok(new { message = "Profile updated successfully" });
    }
}
