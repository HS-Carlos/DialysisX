using System;

namespace Game.Api.Models;

public class Video
{
    public int Id { get; set; }
    public required string Title { get; set; } = null!;
    public required string ThumbnailUrl { get; set; } = null!;
    public required string Url { get; set; } = null!;
    public double Length { get; set; } // in seconds
    public double Distance { get; set; } // an estimate of the distance, to calculate how much users have cycled
}
