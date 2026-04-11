using System.ComponentModel.DataAnnotations;

namespace Game.Api.Dtos;

public record CreateGameDto(
    [Required][Range(1, int.MaxValue)]int VideoId,
    [Required][Range(1, int.MaxValue)]int OwnerUserId
);
