using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Game.Api.Models;

public class LeaderboardResult
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();
    public string SessionId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<LeaderboardEntry> Entries { get; set; } = new();
}

public class LeaderboardEntry
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [ForeignKey("LeaderboardResult")]
    public Guid LeaderboardResultId { get; set; }

    public string UserId { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public float Position { get; set; }
    public float Speed { get; set; }
    public bool HasFinished { get; set; }
    public double TotalTime { get; set; }
    public int Rank { get; set; }
}