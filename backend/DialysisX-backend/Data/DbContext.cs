using Microsoft.EntityFrameworkCore;
using Models; 

namespace Data;

public class ApplicationDbContext : DbContext
{
    // Constructor to get the connection with Program.cs
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    // Tables in the DB:
    public DbSet<User> Users { get; set; }
    public DbSet<GameHistory> GameHistories { get; set; }
    public DbSet<GameResult> GameResults { get; set; }

    // Here we explain the relations between tables:
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1 game (GameHistory) has N results (GameResults)
        modelBuilder.Entity<GameHistory>()
            .HasMany(g => g.Results)
            .WithOne(r => r.GameHistory) // 1 result belongs to a single game
            .HasForeignKey(r => r.GameHistoryId) // Foreign Key
            .OnDelete(DeleteBehavior.Cascade); // If you delete the game, you also delete its results
    }
}