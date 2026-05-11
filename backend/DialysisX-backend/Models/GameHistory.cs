using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Models;

public class GameHistory
{
    [Key] // PK
    public string Id { get; set; } = Guid.NewGuid().ToString();

    // FK pointing to VideoRoute
    public string VideoRouteId { get; set; } = string.Empty; // Changed from VideoId to VideoRouteId to be more precise

    [ForeignKey("VideoRouteId")]
    public VideoRoute? VideoRoute { get; set; } // Navigation Property
    public int LobbyId { get; set; }
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public double Kilometers { get; set; }
    public int Duration { get; set; }

    // 2. Relationship with the results
    public ICollection<GameResult> Results { get; set; } = new List<GameResult>();
}

public class GameResult
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString(); // Primary Key

    // FK pointing to the game (GameHistory)
    public string GameHistoryId { get; set; } = string.Empty;

    [ForeignKey("GameHistoryId")]
    public GameHistory? GameHistory { get; set; } // Navigation Property

    // FK pointing to the player (User)
    public string UserId { get; set; } = string.Empty;

    [ForeignKey("UserId")]
    public User? User { get; set; } // Navigation property

    public int Position { get; set; }
    public int Time { get; set; }
}