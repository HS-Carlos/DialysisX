namespace Models;

//This model is the c# object for the metada of the routes
public class VideoRoute
{
    public string? Id { get; set; }

    public string? RouteName { get; set; }

    public string? City { get; set; }

    public string? PlaybackId { get; set; }

    public string? Thumbnail { get; set; }

    public int Duration { get; set; }
}

