using System;
using Game.Api.Dtos;
namespace Game.Api.Interfaces;

public interface IGameService
{
    JoinGameResultDto JoinGame(int gameId, int userId, string userName, string device, string connectionId);
    StartGameResultDto StartGame(int gameId, int UserId);
    UpdateTimestampResultDto UpdateTimestamp(int gameId, int userId, int timestamp);
    UpdatePlaybackSpeedResultDto UpdatePlaybackSpeed(int gameId, int userId, double speed);
    Task<LobbyStartResponseDto> StartLobbySessionAsync(int lobbyId, int currentUserId);
    bool CloseGame(int gameId);
}
