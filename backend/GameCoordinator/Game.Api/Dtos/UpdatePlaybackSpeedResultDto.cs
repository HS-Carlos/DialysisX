using System.ComponentModel.DataAnnotations;
namespace Game.Api.Dtos;

public record UpdatePlaybackSpeedResultDto(
    [Required] bool Success,
    string? Error,
    bool GameFinished,
    string? BrowserConnectionId
);
