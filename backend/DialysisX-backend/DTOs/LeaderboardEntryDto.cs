// DTOs/LeaderboardEntryDto.cs
namespace DTOs;

public class LeaderboardEntryDto
{
    public string UserId { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public double TotalKilometers { get; set; }
    public int SessionsPlayed { get; set; }
}