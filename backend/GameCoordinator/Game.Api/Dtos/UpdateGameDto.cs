namespace Game.Api.Dtos;
using System.ComponentModel.DataAnnotations;
public record UpdateGameDto(
    [StringLength(200)] 
    [RegularExpression("^(started|finished|waiting)$", 
    ErrorMessage = "GameState must be 'started', 'finished', or 'waiting'.")]
    string? GameState, // "started" or "finished" or "waiting"
    List<int>? UserIds,
    Dictionary<int, int>? EndResult, // userId -> Position
    DateTime? StartedAt,
    DateTime? EndedAt
);