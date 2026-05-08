namespace Game.Api.Models;

public class GameResult
{
    public int Id { get; set; }

    public int GameHistoryId { get; set; }

    public string UserId { get; set; } = string.Empty;

    public int Position { get; set; }

    public int Time { get; set; }
}