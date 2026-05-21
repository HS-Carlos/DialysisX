using System;
using DTOs;

namespace Interfaces;

public interface IGameService
{
    JoinGameResultDto JoinGame(int gameId, string userId, string userName, string device, string connectionId);
    StartGameResultDto StartGame(int gameId, string userId);
    UpdateTimestampResultDto UpdateTimestamp(int gameId, string userId, int timestamp);
    UpdatePlaybackSpeedResultDto UpdatePlaybackSpeed(int gameId, string userId, double speed);
    Task<LobbyStartResponseDto> StartLobbySessionAsync(int lobbyId, string currentUserId);
    Task<bool> LeaveGame(int gameId, string userId);
    Task<bool> CloseGame(int gameId);
}
