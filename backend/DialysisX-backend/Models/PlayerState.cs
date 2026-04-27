namespace Models;

public class PlayerState
{
    public string UserId { get; set; }
    public float Speed { get; private set; }
    public float Position { get; private set; }

    public bool HasFinished { get; set; } = false;
    public DateTime? FinishedAt { get; set; }
    public double TotalTime { get; set; } // (Seconds)
    public int Rank { get; set; }

    public PlayerState(string _userid)
    {
        UserId = _userid;
        Speed = 0;
        Position = 0;
    }

    public void Update(float speed, float deltaTime)
    {
        if (HasFinished) return;

        Speed = speed;
        // Since deltaTime is calculated in milliseconds, we divide
        // here by 1000 to get the speed in m/s.
        Position += speed * (deltaTime / 1000);
    }

}