namespace Models;

public class PedalInput
{
    public string UserId { get; set; } = string.Empty;

    public float Cadence { get; set; }

    public DateTime Timestamp { get; set; }
    public string SessionId { get; set; } = string.Empty;

}