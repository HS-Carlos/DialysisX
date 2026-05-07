using Models;

namespace Interfaces;

public interface IGameHistoryRepository
{
    // Return the full list of a player's games
    Task<List<GameHistory>> GetHistoryByUserIdAsync(string userId);

    // Return Postgre calculations (tuple)
    Task<(int SessionsPlayed, float TotalKilometers)> GetUserStatsAsync(string userId);
}