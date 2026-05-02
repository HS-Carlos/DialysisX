namespace Models;
public class GameHistory
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string VideoId { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public List<GameResult> Results { get; set; } = [];
    public double Kilometers { get; set; }
    public int Duration { get; set; }

    // public DateTime PlayedAt; (This is in the DB, but isn't it the same as StartTime?)

}

public class GameResult 
{
    public string Id { get; set; } = Guid.NewGuid().ToString(); // PK
    
    // Foreign Key pointing at the game
    public string GameHistoryId { get; set; } = string.Empty;
    public GameHistory? GameHistory { get; set; } // Navigation Property to get kms of routes easier
    
    // UserId that played
    public string UserId { get; set; } = string.Empty;
    public int Position { get; set; }
    public int Time { get; set; }
}