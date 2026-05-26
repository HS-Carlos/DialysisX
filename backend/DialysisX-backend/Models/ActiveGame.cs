using System;
using System.Collections.Concurrent;

namespace Models;

public class ActiveGame
{
    public int Id { get; set; }
    public string VideoId { get; set; } = string.Empty;
    public double VideoLength { get; set; }
    public string OwnerUserId { get; set; } = string.Empty; 
    public ConcurrentDictionary<string, bool> UserIds { get; set; } = new();
    public GameState State { get; set; } = GameState.waiting;
    public ConcurrentDictionary<string, int> UserTimestamps { get; set; } = new();
    public ConcurrentDictionary<string, double> UserSpeeds { get; set; } = new();
    public ConcurrentDictionary<string, int> UserPositions { get; set; } = new(); // The leaderboard position of each user, updated in real time during the game
    public DateTime CreatedAt { get; set; }
    public DateTime? StartedAt { get; set; }
    public double AverageSpeed { get; set; }
}


public enum GameState
{
    waiting,
    started,
    finished
}