using System;

namespace Game.Api.Interfaces;

public interface IGameHub
{
    Task JoinGame(int gameId, int userId, string userName, string deviceType);
    Task StartGame(int gameId, int ownerId);
    Task UpdateVideoTimestamp(int gameId, int userId, int timestamp, string deviceType);
    Task UpdatePlaybackSpeed(int gameId, int userId, double speed, string deviceType);
}
