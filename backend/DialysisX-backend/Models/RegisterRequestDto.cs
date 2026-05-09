// Models/RegisterRequestDto.cs
using System.ComponentModel.DataAnnotations;

namespace Models;

public class RegisterRequestDto
{
    [Required, MinLength(3), MaxLength(20)]
    public string Username { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(8)]
    public string Password { get; set; } = string.Empty;

    [Required, Phone]
    public string PhoneNumber { get; set; } = string.Empty;
}