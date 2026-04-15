using System.ComponentModel.DataAnnotations;
namespace Game.Api.Dtos;

public record EndGameDto(
    [Required] int UserId,
    [Required] int GameId,
    [Required] Dictionary<int, int> Endpositions
);
