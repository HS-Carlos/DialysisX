using Interfaces;
using Models;

namespace Services;

public interface IProfileService //Small interface for DI in the controller
{
    Task<ProfileDto?> GetProfileStatsAsync(string username);
}

public class ProfileService : IProfileService
{
    private readonly IUserRepository _userRepository;
    private readonly IGameHistoryRepository _gameHistoryRepository;

    public ProfileService(IUserRepository userRepository, IGameHistoryRepository gameHistoryRepository)
    {
        _userRepository = userRepository;
        _gameHistoryRepository = gameHistoryRepository;
    }

    //This method is used in the controller to return the ProfileDto with all the stuff needed
    //in the profile page in the phone app
    public async Task<ProfileDto?> GetProfileStatsAsync(string username)
    {
        // First username, email and phone number directly from User table
        var user = await _userRepository.GetUserByUsernameAsync(username);
        if (user == null) return null;

        // 2. Sacamos las matemáticas de la base de datos (las tuplas que hicimos antes)
        var stats = await _gameHistoryRepository.GetUserStatsAsync(user.Id);

        // 3. Montamos el paquete para el móvil
        return new ProfileDto
        {
            Username = user.Username,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber ?? "", // Si es null, mandamos string vacío
            SessionsPlayed = stats.SessionsPlayed,
            TotalKilometers = stats.TotalKilometers
        };
    }
}