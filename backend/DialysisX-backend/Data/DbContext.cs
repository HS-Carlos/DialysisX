using Microsoft.EntityFrameworkCore;
using Models; 

namespace Data;

public class ApplicationDbContext : DbContext
{
    // Constructor to get the connection with Program.cs
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    // Tables in the DB:
    public DbSet<User> Users { get; set; }
    public DbSet<VideoRoute> VideoRoutes { get; set; } 
    public DbSet<GameHistory> GameHistories { get; set; }
    public DbSet<GameResult> GameResults { get; set; }

    // Relations between tables:
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // UNIQUE CONSTRAINTS (No repeated emails, usernames or phones)
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
        modelBuilder.Entity<User>().HasIndex(u => u.Username).IsUnique();
        modelBuilder.Entity<User>().HasIndex(u => u.PhoneNumber).IsUnique();

        // Brought from GameCoordinator: ENFORCE DATABASE-LEVEL DOUBLE-START PROTECTION
        modelBuilder.Entity<GameHistory>()
            .HasIndex(g => g.LobbyId)
            .IsUnique();

        // RELATIONS
        // 1 game (GameHistory) has N results (GameResults)
        modelBuilder.Entity<GameHistory>()
            .HasMany(g => g.Results)
            .WithOne(r => r.GameHistory) 
            .HasForeignKey(r => r.GameHistoryId) 
            .OnDelete(DeleteBehavior.Cascade); 

        // 1 user (User) has N results (GameResults)
        modelBuilder.Entity<User>()
            .HasMany(u => u.GameResults)
            .WithOne(r => r.User)
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Cascade); 
            // If you delete the user, you also delete its results
    }
}