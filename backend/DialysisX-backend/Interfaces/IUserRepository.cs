using Models;

namespace Interfaces;

// The one working on DB should implement this interface.
// The AuthService will call these methods to interact with the DB.
public interface IUserRepository
{
    // Fetches a user by their username. Returns null if they don't exist.
    Task<User?> GetUserByUsernameAsync(string username);
    
    // Saves a new user to the database.
    Task CreateUserAsync(User user);
    //Updates user to db
    Task UpdateUserAsync(User user);
}