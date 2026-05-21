using System.ComponentModel.DataAnnotations;
using System.Collections.Concurrent;

namespace DTOs;

public record class UpdateTimestampResultDto(
    [Required] bool Success,
    string? Error,
    bool GameFinished,
    ConcurrentDictionary<string, int>? Timestamps
);
