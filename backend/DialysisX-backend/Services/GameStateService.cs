using Models;

namespace Services;

public class GameStateService
{
    //A dictionary that stores a UserId(Key) linked to 
    //the value PlayerState that holds its speed and position
    private readonly Dictionary<string, PlayerState> _players = new();
    //A dictionary that stores a UserId(key) linked to 
    //the lasttUpdateTime of the PedalInput of the player
    private readonly Dictionary<string, DateTime> _lastUpdateTimes = new();
    private readonly object _lock = new();
    private readonly UdpClientService _udp;

    public GameStateService(UdpClientService udp)
    {
        _udp = udp;
    }

    public void UpdatePlayer(string userId, float speed, DateTime timestamp)
    {
        lock (_lock)
        {
            if (!_players.ContainsKey(userId))
            {
                _players[userId] = new PlayerState(userId);
                //If player doesn't exist in dictionary, start its clock
                _lastUpdateTimes[userId] = timestamp;
            }

            var player = _players[userId];

            // Get the user last update timestammp
            DateTime lastTimestamp = _lastUpdateTimes[userId];
            // Calculates the deltaTime in milliseconds
            // DeltaTime is the amount of time between the user's current update of
            // speed and position and the last one
            float deltaTime = (float)(timestamp - lastTimestamp).TotalMilliseconds;

            // Limit deltatime so if it is more than 3 seconds or negtive seconds,
            // we asume its a pause/bug and do not add the extra time, this prevents
            // crazy jumps (Position = speed * deltatime) if the player stops or if
            // there are conection issues with the internet or the pedals.
            if (deltaTime > 3000.0f || deltaTime < 0.0f)
            {
                deltaTime = 0.0f;
            }

            player.Update(speed, deltaTime);

            //TODO: The hash map is being sent every input, which is not ideal, maybe every 50ms? 
            //      we'll disscuss this.
            try
            {
                _udp.SendState(_players);
            }
            catch (Exception e)
            {
                Console.WriteLine("Error sending the udp package: " + e);
            }

        }
    }

    public IReadOnlyDictionary<string, PlayerState> GetState()
    {
        return _players;
    }
}