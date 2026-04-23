using Models;
using System.Collections.Concurrent;
using Networking;

namespace Services;

public class GameStateService
{
    private readonly object _lock = new();
    private readonly UdpClientService _udp;

    // Dictionary<SessionId, Dictionary<UserId, PlayerState>>
    private readonly ConcurrentDictionary<string, ConcurrentDictionary<string, PlayerState>> _sessions = new();
    private readonly ConcurrentDictionary<string, DateTime> _lastUpdateTimes = new();

    public GameStateService(UdpClientService udp)
    {
        _udp = udp;
    }

    public void AddPlayerToSession(string sessionId, string userId)
    {
        var session = _sessions.GetOrAdd(sessionId, _ => new ConcurrentDictionary<string, PlayerState>());
        session.TryAdd(userId, new PlayerState(userId));
        _lastUpdateTimes[userId] = DateTime.UtcNow;
    }

    public void RemovePlayerFromSession(string sessionId, string userId)
    {
        if (_sessions.TryGetValue(sessionId, out var session))
        {
            session.TryRemove(userId, out _);
            _lastUpdateTimes.TryRemove(userId, out _);

            // Clean up empty sessions
            if (session.IsEmpty) _sessions.TryRemove(sessionId, out _);
        }
    }

    public IEnumerable<PlayerState> UpdatePlayer(string sessionId, string userId, float speed, DateTime timestamp)
    {
        lock (_lock)
        {
            if (!_sessions.TryGetValue(sessionId, out var session))
                throw new KeyNotFoundException("Session not found");

            if (!session.ContainsKey(userId))
            {
                session[userId] = new PlayerState(userId);
                _lastUpdateTimes[userId] = timestamp;
            }

            var player = session[userId];
            DateTime lastTimestamp = _lastUpdateTimes[userId];

            float deltaTime = (float)(timestamp - lastTimestamp).TotalMilliseconds;

            // Protection against jumps
            if (deltaTime > 3000.0f || deltaTime < 0.0f)
            {
                deltaTime = 0.0f;
            }

            player.Update(speed, deltaTime);
            _lastUpdateTimes[userId] = timestamp;

            try { _udp.SendState(session); }
            catch (Exception e) { Console.WriteLine("UDP Error: " + e); }

            return session.Values;
        }
    }
}