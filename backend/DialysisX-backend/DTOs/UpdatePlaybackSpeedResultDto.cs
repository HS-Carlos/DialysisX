using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record UpdatePlaybackSpeedResultDto(
    [Required] bool Success,
    string? Error,
    bool GameFinished,
    string? BrowserConnectionId,
    double Playrate
);
