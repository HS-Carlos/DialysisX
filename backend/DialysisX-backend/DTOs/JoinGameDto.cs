using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record JoinGameDto(
    [Required] string UserId,
    [Required][Range(1, int.MaxValue)] int GameId
);
