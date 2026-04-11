using System;
using Game.Api.Models;
namespace Game.Api.Interfaces;

public interface IGameRepository
{
    ActiveGame? GetGameById(int id);
    List<ActiveGame> GetAllActiveGames();
    ActiveGame CreateGame(int videoId, int ownerUserId, double videoLength);
    void DeleteGame(int gameId);
}
