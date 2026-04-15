using System;

namespace Game.Api.Models;

public class ActiveGame
{
    public int Id { get; set; }
    public int VideoId { get; set; }
    public double VideoLength { get; set; }
    public int OwnerUserId { get; set; }
    public List<int> UserIds { get; set; } = new List<int>();
    public GameState State { get; set; } = GameState.waiting;
    public Dictionary<int, int>? UserTimestamps { get; set; } = new Dictionary<int, int>();
    public Dictionary<int, double>? UserSpeeds { get; set; } = new Dictionary<int, double>();
    public Dictionary<int, int>? UserPositions { get; set; } = new Dictionary<int, int>(); // The leaderboard position of each user, updated in real time during the game
    public DateTime CreatedAt { get; set; }
    public DateTime? StartedAt { get; set; }

}


public enum GameState
{
    waiting,
    started,
    finished
}