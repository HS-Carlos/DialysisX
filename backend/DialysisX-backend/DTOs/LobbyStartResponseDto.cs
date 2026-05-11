namespace DTOs;

public record LobbyStartResponseDto(
    string GameHistoryId,
    int LobbyId,
    string VideoId,
    List<string> PlayerIds,
    DateTime StartedAt
);