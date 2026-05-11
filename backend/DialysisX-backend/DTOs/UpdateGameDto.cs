using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record UpdateGameDto(
    [StringLength(200)] 
    [RegularExpression("^(started|finished|waiting)$", 
    ErrorMessage = "GameState must be 'started', 'finished', or 'waiting'.")]
    string? GameState, // "started" or "finished" or "waiting"
    List<string>? UserIds,
    Dictionary<string, int>? EndResult, // userId -> Position
    DateTime? StartedAt,
    DateTime? EndedAt
);