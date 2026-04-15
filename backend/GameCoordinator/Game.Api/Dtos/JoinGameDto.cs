namespace Game.Api.Dtos;
using System.ComponentModel.DataAnnotations;

public record JoinGameDto(
    [Required] int UserId,
    [Required][Range(1, int.MaxValue)] int GameId
);
