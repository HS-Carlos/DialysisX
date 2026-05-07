using System.Collections.Concurrent;
using Models;

public interface IQrSessionService
{
    QrSession CreateSession();
    QrSession? GetSession(string token);
    bool AuthenticateSession(string token, string userId, string username, string jwtToken);
    bool HasAuthenticatedSession(string username);
}

public class QrSessionService : IQrSessionService
{
    private readonly ConcurrentDictionary<string, QrSession> _sessions = new();
    private static readonly TimeSpan SessionDuration = TimeSpan.FromMinutes(5);

    public QrSession CreateSession()
    {
        // Clean up expired sessions to avoid unbounded growth
        foreach (var key in _sessions.Where(kv => kv.Value.ExpiresAt < DateTime.UtcNow).Select(kv => kv.Key).ToList())
            _sessions.TryRemove(key, out _);

        var session = new QrSession
        {
            Token = Guid.NewGuid().ToString("N"),
            Status = QrSessionStatus.Pending,
            ExpiresAt = DateTime.UtcNow.Add(SessionDuration)
        };
        _sessions[session.Token] = session;
        return session;
    }

    public QrSession? GetSession(string token)
    {
        if (!_sessions.TryGetValue(token, out var session))
            return null;

        if (session.ExpiresAt < DateTime.UtcNow)
            session.Status = QrSessionStatus.Expired;

        return session;
    }

    public bool AuthenticateSession(string token, string userId, string username, string jwtToken)
    {
        if (!_sessions.TryGetValue(token, out var session))
            return false;

        if (session.ExpiresAt < DateTime.UtcNow || session.Status != QrSessionStatus.Pending)
            return false;

        session.Status = QrSessionStatus.Authenticated;
        session.UserId = userId;
        session.Username = username;
        session.JwtToken = jwtToken;
        return true;
    }

    public bool HasAuthenticatedSession(string username)
    {
        return _sessions.Values.Any(session =>
            session.Username == username &&
            session.Status == QrSessionStatus.Authenticated &&
            session.ExpiresAt >= DateTime.UtcNow);
    }
}
