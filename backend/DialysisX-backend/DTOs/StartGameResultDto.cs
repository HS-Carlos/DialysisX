using System.ComponentModel.DataAnnotations;


namespace DTOs;

public record class StartGameResultDto(
    [Required]bool Success,
    string? ErrorMessage,
    List<string>? KickedUsers,
    bool? GameStarted
);

