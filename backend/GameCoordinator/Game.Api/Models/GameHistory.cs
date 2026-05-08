using System;

namespace Game.Api.Models;

public class GameHistory
{
    public int Id { get; set; }
    public int VideoId { get; set; }
    public int LobbyId { get; set; }
    public List<int> UserIds { get; set; } = new();
    public List<LeaderboardEntry>? Leaderboard { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime EndedAt { get; set; }
    public ICollection<GameResult> Results { get; set; } = new List<GameResult>();
}
