using System;
using System.Collections.Concurrent;

namespace Models;

public class ActiveGame
{
    public int Id { get; set; }
    public string VideoId { get; set; } = string.Empty;
    public double VideoLength { get; set; }
    public string OwnerUserId { get; set; } = string.Empty;
    public GameState State { get; set; } = GameState.waiting;
    public ConcurrentDictionary<string, int> UserTimestamps { get; set; } = new();
    public ConcurrentDictionary<string, double> UserSpeeds { get; set; } = new();
    public ConcurrentDictionary<string, int> UserPositions { get; set; } = new();
    public ConcurrentDictionary<string, bool> UserIds { get; set; } = new();
    public ConcurrentDictionary<string, string> UserNames { get; set; } = new();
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