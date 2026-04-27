using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Services;
using Game.Api.Models;
using Hubs;
using Game.Api.Data;

namespace Controllers;

[ApiController]
[Route("api/[controller]")]
public class LeaderboardController : ControllerBase
{
    private readonly GameStateService _gameStateService;
    private readonly GameContext _db;
    private readonly IHubContext<GameHub> _hubContext;

    public LeaderboardController(GameStateService gameStateService, GameContext db, IHubContext<GameHub> hubContext)
    {
        _gameStateService = gameStateService;
        _db = db;
        _hubContext = hubContext;
    }

    [HttpPost("{sessionId}/finalize")]
    public async Task<IActionResult> Finalize(string sessionId)
    {
        var finalResult = _gameStateService.GenerateLeaderboard(sessionId);

        _db.LeaderboardResults.Add(finalResult);
        await _db.SaveChangesAsync();

        await _hubContext.Clients.Group(sessionId).SendAsync("ReceiveLeaderboard", finalResult);

        return Ok(finalResult);
    }
    [HttpGet("{sessionId}")]
    public async Task<IActionResult> Get(string sessionId)
    {
        var savedResult = await _db.LeaderboardResults
            .Include(l => l.Entries)
            .FirstOrDefaultAsync(l => l.SessionId == sessionId);

        if (savedResult != null) return Ok(savedResult);

        return Ok(_gameStateService.GenerateLeaderboard(sessionId));
    }
}