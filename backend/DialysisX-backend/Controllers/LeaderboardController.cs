using Microsoft.AspNetCore.Mvc;
using Interfaces;

namespace Controllers;

[ApiController]
[Route("leaderboard")]
public class LeaderboardController : ControllerBase
{
    private readonly IGameHistoryRepository _historyRepository;

    public LeaderboardController(IGameHistoryRepository historyRepository)
    {
        _historyRepository = historyRepository;
    }

    [HttpGet]
    public async Task<IActionResult> GetGlobalLeaderboard()
    {
        // Get directly the top 10
        var topPlayers = await _historyRepository.GetGlobalLeaderboardAsync(10);
        return Ok(topPlayers);
    }
}