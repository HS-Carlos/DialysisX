namespace Models;
public class User
{
    public string Id { get; set; } = string.Empty; 
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    //New stuff below is for JWT Refesh Tokens 
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryTime { get; set; } 
}
