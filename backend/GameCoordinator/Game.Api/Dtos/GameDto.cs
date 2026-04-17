using Microsoft.VisualBasic;
using System.ComponentModel.DataAnnotations;
namespace Game.Api.Dtos;


// a dto is a contract between client and server since it represents
// a shared agreement on how a certain data is to be transferred and used

// This record will store the data of a certain game

public record GameDto(
    [Required][Range(1, int.MaxValue)] int GameId,
    [Required] string GameState, // "started" or "finished" or "waiting"
    [Required][Range(1, int.MaxValue)] int VideoId,
    [Required][Range(1, int.MaxValue)] int OwnerUserId,
    [Required] List<int> UserIds,
    [Required] Dictionary<int, int> EndResult, // userId -> Position
    [Required] DateTime? CreatedAt,
    DateTime? StartedAt,
    DateTime? EndedAt
);
