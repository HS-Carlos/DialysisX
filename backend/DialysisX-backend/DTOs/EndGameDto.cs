using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record EndGameDto(
    [Required] string UserId,
    [Required] int GameId,
    [Required] Dictionary<string, int> Endpositions
);
