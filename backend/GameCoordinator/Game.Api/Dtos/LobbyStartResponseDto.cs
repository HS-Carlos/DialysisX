namespace Game.Api.Dtos;

public record LobbyStartResponseDto(
    int GameHistoryId,
    int LobbyId,
    int VideoId,
    List<int> PlayerIds,
    DateTime StartedAt
);