using System.Collections.Concurrent;
using Interfaces;
using Models;

namespace Repositories;

// Temporary in-memory implementation for development/testing.
// Replace with a real MongoDB implementation once the DB layer is wired up.
public class InMemoryUserRepository : IUserRepository
{
    private readonly ConcurrentDictionary<string, User> _users = new();

    public Task<User?> GetUserByUsernameAsync(string username)
    {
        _users.TryGetValue(username.ToLower(), out var user);
        return Task.FromResult(user);
    }

    public Task CreateUserAsync(User user)
    {
        _users[user.Username.ToLower()] = user;
        return Task.CompletedTask;
    }

    public Task UpdateUserAsync(User user)
    {
        _users[user.Username.ToLower()] = user;
        return Task.CompletedTask;
    }
}
