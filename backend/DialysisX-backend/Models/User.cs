using System.ComponentModel.DataAnnotations;

namespace Models;

public class User
{
    [Key] // PK
    public string Id { get; set; } = Guid.NewGuid().ToString(); 
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public double TotalKilometers { get; set; } = 0.0;
    
    public ICollection<GameResult> GameResults { get; set; } = new List<GameResult>();
    
    // JWT Refresh Tokens 
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryTime { get; set; } 
}