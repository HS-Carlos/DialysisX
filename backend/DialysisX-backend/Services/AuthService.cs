using Interfaces;
using Models;

public interface IAuthService
{
    Task<bool> SignUpAsync(AuthRequestDto request);
    Task<string> LoginAsync(AuthRequestDto request);
}

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;

    public AuthService(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<bool> SignUpAsync(AuthRequestDto request)
    {
        // 1. Ask the DB if the user already exists
        var existingUser = await _userRepository.GetUserByUsernameAsync(request.Username);
        if (existingUser != null)
        {
            return false; // User already exists
        }

        // 2. Hash the password
        string passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        // 3. Pass the new user to the DB to save
        var newUser = new User 
        {
            Username = request.Username,
            PasswordHash = passwordHash
        };

        await _userRepository.CreateUserAsync(newUser);
        return true;
    }

    public async Task<string> LoginAsync(AuthRequestDto request)
    {
        // 1. Get the user from the DB
        var user = await _userRepository.GetUserByUsernameAsync(request.Username);
        if (user == null)
        {
            return null; // User not found
        }

        // 2. Verify the password provided matches the hash in the DB
        bool isPasswordValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);
        if (!isPasswordValid)
        {
            return null; // Incorrect password
        }

        // 3. Success! Return a dummy token for now. 
        // Later, this should generate a real JWT.
        return "placeholder_jwt_token";
    }
}