using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Services;

namespace Controllers;

[ApiController]
[Route("api/routes")]
[Authorize]
public class RoutesController : ControllerBase
{
    private readonly VideoRouteService _videoRouteService;
    private readonly SelectedVideoService _selectedVideoService;
    private readonly GameStateService _gameStateService;

    public RoutesController(VideoRouteService videoRouteService, SelectedVideoService selectedVideoService, GameStateService gameStateService)
    {
        _videoRouteService = videoRouteService;
        _selectedVideoService = selectedVideoService;
        _gameStateService = gameStateService;
    }

    [HttpGet]
    public async Task<IActionResult> GetRoutes()
    {
        var routes = await _videoRouteService.GetAllAsync();
        return Ok(routes);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetRoute(string id)
    {
        var route = await _videoRouteService.GetByIdAsync(id);

        if (route == null)
            return NotFound();

        return Ok(route);
    }

    [HttpPost("select/{videoId}")]
    public IActionResult SelectVideo(string videoId)
    {
        var username = User.Identity?.Name ?? "UnknownPlayer";
        _selectedVideoService.SetSelectedVideo(videoId);
        _gameStateService.AddPlayerToSession(videoId, username);
        return Ok(new { message = "Video selected successfully." });
    }

    [HttpGet("selected")]
    public IActionResult GetSelectedVideo()
    {
        var videoId = _selectedVideoService.SelectedVideoId;
        if (string.IsNullOrEmpty(videoId))
        {
            return Ok(new { videoId = (string?)null });
        }
        
        // Optionally clear the selection after retrieving it
        // _selectedVideoService.ClearSelectedVideo();
        
        return Ok(new { videoId });
    }
}
