using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Security.Cryptography;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Interfaces;
using Models;
using DTOs;

public interface IAuthService
{
    Task<string?> SignUpAsync(RegisterRequestDto request);
    Task<AuthResponseDto?> LoginAsync(AuthRequestDto request);
    Task<AuthResponseDto?> RefreshTokenAsync(RefreshTokenRequestDto request);
}

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly JwtSettings _jwtSettings;

    public AuthService(IUserRepository userRepository, IOptions<JwtSettings> jwtSettings)
    {
        _userRepository = userRepository;
        _jwtSettings = jwtSettings.Value;
    }

    public async Task<string?> SignUpAsync(RegisterRequestDto request)
    {
        // Use the repository to check everything we need (username, email and phone)
        bool exists = await _userRepository.UserExistsAsync(request.Email, request.Username, request.PhoneNumber);
        if (exists)
        {
            return "Email, Phone or Username already in use";
        }

        // Create user mapping all fields
        var newUser = new User 
        {
            Username = request.Username,
            Email = request.Email,
            PhoneNumber = request.PhoneNumber,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)
        };

        // Persist in DB
        await _userRepository.CreateUserAsync(newUser);
        
        return null; // Null means no errors
    }

    public async Task<AuthResponseDto?> LoginAsync(AuthRequestDto request)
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

        //If there is no problems, we generate the real tokens
        var accessToken = GenerateJwtToken(user);
        var refreshToken = GenerateRefreshToken();

        // We store the refresh token in the db for this user
        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7); // The refresh token lasts 7 days


        await _userRepository.UpdateUserAsync(user);

        // Real jwt token as a response now
        return new AuthResponseDto
        {
            AccessToken = accessToken,
            RefreshToken = refreshToken
        };
    }

    private string GenerateJwtToken(User user)
    {
        // Usamos la clave secreta que pusimos en el appsettings.json
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSettings.Key));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        // Los "Claims" son la información pública que viaja dentro del token
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()), // El ID del usuario
            new Claim(ClaimTypes.Name, user.Username),       // El nombre de usuario
            new Claim(ClaimTypes.Role, "Patient")            // El rol (asumimos paciente por ahora)
        };

        // Construimos el token
        var token = new JwtSecurityToken(
            issuer: _jwtSettings.Issuer,
            audience: _jwtSettings.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_jwtSettings.ExpirationMinutes), // Caduca en 15-120 min
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private string GenerateRefreshToken()
    {
        var randomNumber = new byte[32];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }

    public async Task<AuthResponseDto?> RefreshTokenAsync(RefreshTokenRequestDto request)
    {
        var user = await _userRepository.GetUserByUsernameAsync(request.Username);

        // Validamos que el usuario exista, que el token coincida y que no esté caducado
        if (user == null || user.RefreshToken != request.RefreshToken || user.RefreshTokenExpiryTime <= DateTime.UtcNow)
        {
            return null; // Token inválido o expirado
        }

        // Generamos un nuevo par de tokens
        var newAccessToken = GenerateJwtToken(user);
        var newRefreshToken = GenerateRefreshToken();

        // Actualizamos el usuario en la BD con el nuevo Refresh Token
        user.RefreshToken = newRefreshToken;
        // Extendemos la vida del nuevo refresh token por otros 7 días
        user.RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7); 
        
        await _userRepository.UpdateUserAsync(user);

        return new AuthResponseDto
        {
            AccessToken = newAccessToken,
            RefreshToken = newRefreshToken
        };
    }
}