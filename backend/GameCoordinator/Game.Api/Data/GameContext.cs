using Microsoft.EntityFrameworkCore;
using Game.Api.Models;
using System.Dynamic;
namespace Game.Api.Data;

public class GameContext(DbContextOptions<GameContext> options) : DbContext(options)
{
    public DbSet<GameHistory> GameHistories => Set<GameHistory>();
    public DbSet<Video> Videos => Set<Video>();
    public DbSet<LeaderboardEntry> LeaderboardEntries => Set<LeaderboardEntry>();
    public DbSet<LeaderboardResult> LeaderboardResults => Set<LeaderboardResult>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ENFORCE DATABASE-LEVEL DOUBLE-START PROTECTION
        modelBuilder.Entity<GameHistory>()
            .HasIndex(g => g.LobbyId)
            .IsUnique();
    }
}

