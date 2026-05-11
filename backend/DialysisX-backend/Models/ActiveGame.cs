using System;

namespace Models;

public class ActiveGame
{
    public int Id { get; set; }
    public string VideoId { get; set; } = string.Empty;
    public double VideoLength { get; set; }
    public string OwnerUserId { get; set; } = string.Empty; 
    public List<string> UserIds { get; set; } = new();
    public GameState State { get; set; } = GameState.waiting;
    public Dictionary<string, int> UserTimestamps { get; set; } = new Dictionary<string, int>();
    public Dictionary<string, double> UserSpeeds { get; set; } = new Dictionary<string, double>();
    public Dictionary<string, int> UserPositions { get; set; } = new Dictionary<string, int>(); // The leaderboard position of each user, updated in real time during the game
    public DateTime CreatedAt { get; set; }
    public DateTime? StartedAt { get; set; }

}


public enum GameState
{
    waiting,
    started,
    finished
}