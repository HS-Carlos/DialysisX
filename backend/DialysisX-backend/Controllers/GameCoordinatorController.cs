using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using Hubs;
using Services;
using Models;

namespace Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class GameCoordinatorController : ControllerBase
{
    private readonly GameStateService _stateService;
    private readonly IHubContext<GameHub> _hubContext;

    public GameCoordinatorController(GameStateService stateService, IHubContext<GameHub> hubContext)
    {
        _stateService = stateService;
        _hubContext = hubContext;
    }

    [HttpPost("update-speed")]
    public async Task<IActionResult> PostSpeed([FromBody] SpeedUpdateRequest request)
    {
        var userId = User.Identity?.Name ?? "UnknownPlayer";

        try
        {
            var updatedState = _stateService.UpdatePlayer(request.SessionId, userId, request.Speed, request.Timestamp);

            // Broadcast the full state to everyone in the group
            await _hubContext.Clients.Group(request.SessionId).SendAsync("ReceiveSessionState", updatedState);

            return Ok();
        }
        catch (KeyNotFoundException) { return NotFound("Session not active"); }
    }
}
