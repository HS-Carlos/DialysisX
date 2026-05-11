using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record class UpdateTimestampResultDto(
    [Required] bool Success,
    string? Error,
    bool GameFinished,
    Dictionary<string, int>? Timestamps
);
