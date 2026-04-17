using System.ComponentModel.DataAnnotations;

namespace Game.Api.Dtos;

public record class UpdateTimestampResultDto(
    [Required] bool Success,
    string? Error,
    bool GameFinished,
    Dictionary<int, int>? Timestamps
);
