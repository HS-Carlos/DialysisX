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
    private readonly ConcurrentDictionary<string, float> _sessionFinishLines = new();
    private readonly ConcurrentDictionary<string, DateTime> _sessionStartTimes = new();

    public GameStateService(UdpClientService udp)
    {
        _udp = udp;
    }

    public void AddPlayerToSession(string sessionId, string userId, float maxDistance = 5000.0f)
    {
        var session = _sessions.GetOrAdd(sessionId, _ =>
        {
            _sessionStartTimes[sessionId] = DateTime.UtcNow;
            _sessionFinishLines[sessionId] = maxDistance;
            return new ConcurrentDictionary<string, PlayerState>();
        });
        session.TryAdd(userId, new PlayerState(userId));
        _lastUpdateTimes[userId] = DateTime.UtcNow;
    }

    public void UpdatePlayerProgress(string SessionId, string userId, float speed, float deltaTime)
    {
        // Ensure session, player and finish line all exist before updating
        if (_sessions.TryGetValue(SessionId, out var session) &&
            session.TryGetValue(userId, out var player) &&
            _sessionFinishLines.TryGetValue(SessionId, out var finishline))
        {
            player.Update(speed, deltaTime);

            if (!player.HasFinished && player.Position >= finishline)
            {
                player.HasFinished = true;
                player.FinishedAt = DateTime.UtcNow;
                player.TotalTime = (player.FinishedAt.Value - _sessionStartTimes[SessionId]).TotalSeconds;
            }
        }
    }

    public LeaderboardResult GenerateLeaderboard(string sessionId)
    {
        if (!_sessions.TryGetValue(sessionId, out var session))
            return new LeaderboardResult { SessionId = sessionId };

        var sortedEntries = session.Values
        .OrderByDescending(p => p.HasFinished)
        .ThenBy(p => p.HasFinished ? p.TotalTime : double.MaxValue)
        .ThenByDescending(p => p.Position)
        .Select((playerState, index) => new LeaderboardEntry
        {
            UserId = playerState.UserId,
            Position = playerState.Position,
            Speed = playerState.Speed,
            HasFinished = playerState.HasFinished,
            TotalTime = playerState.TotalTime,
            Rank = index + 1
        }).ToList();

        return new LeaderboardResult
        {
            SessionId = sessionId,
            Entries = sortedEntries,
            CreatedAt = DateTime.UtcNow
        };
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

            try { _udp.SendState(new Dictionary<string, PlayerState>(session)); }
            catch (Exception e) { Console.WriteLine("UDP Error: " + e); }

            return session.Values;
        }
    }
}