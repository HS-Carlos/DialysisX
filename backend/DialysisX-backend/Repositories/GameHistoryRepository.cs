using Microsoft.EntityFrameworkCore;
using Interfaces;
using Models;
using Data;
using DTOs;

namespace Repositories;

public class GameHistoryRepository : IGameHistoryRepository
{
    private readonly ApplicationDbContext _context;

    public GameHistoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    // Get the full list of games played by a user
    public async Task<List<GameHistory>> GetHistoryByUserIdAsync(string userId)
    {
        // Get the GameHistories and JOIN the Results table
        return await _context.GameHistories
            .Include(g => g.Results) 
            .Where(g => g.Results.Any(r => r.UserId == userId))
            .ToListAsync();
    }

    // Return only the stats we really need for the profile api
    public async Task<(int SessionsPlayed, float TotalKilometers)> GetUserStatsAsync(string userId)
    {
        // Filter all the games where the userid is inside the result of the game
        var userGamesQuery = _context.GameHistories
            .Where(g => g.Results.Any(r => r.UserId == userId));

        // Ask Postgre to count the ammount of games
        int sessions = await userGamesQuery.CountAsync();

        // Ask postgre to sum the distances, if no games return 0 instead of weird errors
        float kilometers = await userGamesQuery.SumAsync(g => (float?)g.Kilometers) ?? 0f;

        // Return a tuple with the count of all games and the count of all kilometers
        return (sessions, kilometers);
    }

    public async Task<List<LeaderboardEntryDto>> GetGlobalLeaderboardAsync(int limit = 10)
    {
        return await (
                from result in _context.GameResults
                join user in _context.Users on result.UserId equals user.Id
                join history in _context.GameHistories on result.GameHistoryId equals history.Id
                group history by new { user.Id, user.Username }
                into playerGames
                select new LeaderboardEntryDto
                {
                    UserId = playerGames.Key.Id,
                    Username = playerGames.Key.Username,
                    SessionsPlayed = playerGames.Count(),
                    TotalKilometers = playerGames.Sum(history => history.Kilometers)
                }
            )
            .Where(player => player.TotalKilometers > 0)
            .OrderByDescending(player => player.TotalKilometers)
            .Take(limit)
            .ToListAsync();
    }
}
