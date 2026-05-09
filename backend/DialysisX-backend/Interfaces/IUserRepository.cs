using Models;

namespace Interfaces;

// The one working on DB should implement this interface.
// The AuthService will call these methods to interact with the DB.
 
public interface IUserRepository
{
    Task<bool> UserExistsAsync(string email, string username, string phoneNumber);
    Task CreateUserAsync(User user);
    Task<User?> GetUserByUsernameAsync(string username);
    Task<User?> GetUserByIdAsync(string id);
    Task<bool> IsEmailOrPhoneTakenByAnotherUserAsync(string excludeUserId, string? email, string? phoneNumber);
    Task UpdateUserAsync(User user);
}