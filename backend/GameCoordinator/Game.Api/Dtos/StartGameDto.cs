using System.ComponentModel.DataAnnotations;
namespace Game.Api.Dtos;


public record StartGameDto(
    [Required] int UserId,
    [Required] int GameId
);
