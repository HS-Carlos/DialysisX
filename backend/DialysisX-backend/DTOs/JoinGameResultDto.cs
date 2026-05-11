using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record JoinGameResultDto(
[Required] bool Success,
    string? Error,
    string? OwnerUserId = null,
    List<string>? UserIds = null
);
