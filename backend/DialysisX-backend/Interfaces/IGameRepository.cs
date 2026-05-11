using System;
using Models;

namespace Interfaces;

public interface IGameRepository
{
    ActiveGame? GetGameById(int id);
    List<ActiveGame> GetAllActiveGames();
    ActiveGame CreateGame(string videoId, string ownerUserId, double videoLength);
    void DeleteGame(int gameId);
}
