namespace Models;

public enum QrSessionStatus { Pending, Authenticated, Expired }

public class QrSession
{
    public string Token { get; set; } = string.Empty;
    public QrSessionStatus Status { get; set; } = QrSessionStatus.Pending;
    public string? UserId { get; set; }
    public string? Username { get; set; }
    public string? JwtToken { get; set; }
    public DateTime ExpiresAt { get; set; }
}
