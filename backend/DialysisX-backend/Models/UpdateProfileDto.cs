using System.ComponentModel.DataAnnotations;

namespace Models;

public class UpdateProfileDto
{
    [EmailAddress]
    public string? Email { get; set; }

    [Phone]
    public string? PhoneNumber { get; set; }
}