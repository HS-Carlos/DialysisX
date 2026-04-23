namespace Models;

public class SpeedUpdateRequest
{
    public string SessionId { get; set; } = string.Empty;
    public float Speed { get; set; }
    public DateTime Timestamp { get; set; }
}