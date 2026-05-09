using Interfaces;
using Models;

namespace Services;

public interface IProfileService //Small interface for DI in the controller
{
    Task<ProfileDto?> GetProfileStatsAsync(string username);
    Task<string?> UpdateProfileAsync(string userId, UpdateProfileDto request);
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

        // Some math to get the amount of games and total kms
        var stats = await _gameHistoryRepository.GetUserStatsAsync(user.Id);

        // We prepare the package for the phone app
        return new ProfileDto
        {
            Username = user.Username,
            Email = user.Email,
            PhoneNumber = user.PhoneNumber ?? "", // If null, send empty string
            SessionsPlayed = stats.SessionsPlayed,
            TotalKilometers = stats.TotalKilometers
        };
    }

    public async Task<string?> UpdateProfileAsync(string userId, UpdateProfileDto request)
    {
        var user = await _userRepository.GetUserByIdAsync(userId);
        if (user == null) return "User not found";

        //  DB collision verification
        bool taken = await _userRepository.IsEmailOrPhoneTakenByAnotherUserAsync(userId, request.Email, request.PhoneNumber);
        if (taken) return "The email or phone number is already in use";

        // Conditional update
        if (!string.IsNullOrEmpty(request.Email)) user.Email = request.Email;
        if (!string.IsNullOrEmpty(request.PhoneNumber)) user.PhoneNumber = request.PhoneNumber;

        await _userRepository.UpdateUserAsync(user);
        return null; // null means success
    }
}