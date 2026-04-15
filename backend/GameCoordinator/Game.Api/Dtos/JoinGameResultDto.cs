using System.ComponentModel.DataAnnotations;
namespace Game.Api.Dtos;

public record JoinGameResultDto(
    [Required]bool Success,
    string? Error
);
