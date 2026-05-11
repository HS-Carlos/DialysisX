using System;

namespace Interfaces;

public interface IGameHub
{
    Task JoinGame(int gameId, string userId, string userName, string deviceType);
    Task StartGame(int gameId, string ownerId);
    Task UpdateVideoTimestamp(int gameId, string userId, int timestamp, string deviceType);
    Task UpdatePlaybackSpeed(int gameId, string userId, double speed, string deviceType);
}
