using System.ComponentModel.DataAnnotations;

namespace DTOs;

public class UpdateProfileDto
{
    [EmailAddress]
    public string? Email { get; set; }

    [Phone]
    public string? PhoneNumber { get; set; }
}