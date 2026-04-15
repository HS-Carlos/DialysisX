using System;
namespace Game.Api.Models;

public class GameHistory
{
    public int Id { get; set; }
    public int VideoId { get; set; }
    public List<int> UserIds { get; set; } = new();
    public List<LeaderboardEntry>? Leaderboard { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime EndedAt { get; set; }
}

public class LeaderboardEntry
{
    public int Id { get; set; }
    public int GameId { get; set; }
    public int UserId { get; set; }
    public int Position { get; set; }
    public double DistanceCovered { get; set; } 
}