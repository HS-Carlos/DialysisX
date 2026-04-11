using Microsoft.EntityFrameworkCore;
using Game.Api.Models;
namespace Game.Api.Data;

public class GameContext(DbContextOptions<GameContext> options): DbContext(options)
{
    public DbSet<GameHistory> GameHistories => Set<GameHistory>();
    public DbSet<Video> Videos => Set<Video>();
    public DbSet<LeaderboardEntry> LeaderboardEntries => Set<LeaderboardEntry>();
}

