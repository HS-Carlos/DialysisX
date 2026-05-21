using System.ComponentModel.DataAnnotations;

namespace Models;

public class VideoRoute
{
    [Key] // Tells the db that this is the Primary Key
    public string Id { get; set; } = Guid.NewGuid().ToString(); // Can no longer be null

    public string? RouteName { get; set; }
    public string? City { get; set; }
    public string? PlaybackId { get; set; }
    public string? Thumbnail { get; set; }
    public int Duration { get; set; }
    public double Distance { get; set; }

    // Tells the db that a video can be played in many games (1-M relationship)
    public ICollection<GameHistory> GameHistories { get; set; } = new List<GameHistory>();
}