using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Interfaces;
using Models;
using Services;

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
}