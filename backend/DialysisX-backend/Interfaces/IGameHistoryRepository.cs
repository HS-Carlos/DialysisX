using Models;
using DTOs;

namespace Interfaces;

public interface IGameHistoryRepository
{
    // Return the full list of a player's games
    Task<List<GameHistory>> GetHistoryByUserIdAsync(string userId);

    // Return Postgre calculations (tuple)
    Task<(int SessionsPlayed, float TotalKilometers)> GetUserStatsAsync(string userId);
    Task<List<LeaderboardEntryDto>> GetGlobalLeaderboardAsync(int limit = 10);
}