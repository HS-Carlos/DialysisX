using System.ComponentModel.DataAnnotations;
namespace Game.Api.Dtos;

public record class StartGameResultDto(
    [Required]bool Success,
    string? ErrorMessage,
    List<int>? KickedUsers,
    bool? GameStarted
);

