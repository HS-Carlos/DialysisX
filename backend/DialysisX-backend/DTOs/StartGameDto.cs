using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record StartGameDto(
    [Required] string UserId,
    [Required] int GameId
);
