using Game.Api.Models;
using Game.Api.Interfaces;
namespace Game.Api.Services;

public class GameRepository: IGameRepository
{
    private Dictionary<int, ActiveGame> _games = new Dictionary<int, ActiveGame>(); // we can modify the content of the dictionary, but not the reference to it, which is good for thread safety
    private int nextGameId = 1; // simple counter for generating unique game IDs
    public ActiveGame? GetGameById(int id)
    {
        return _games.TryGetValue(id, out var game) ? game : null;
    }
    public List<ActiveGame> GetAllActiveGames()
    {
        return _games.Values.ToList();
    }
    public ActiveGame CreateGame(int videoId, int ownerUserId, double videoLength)
    {
        var game = new ActiveGame
        {
            Id = nextGameId++,
            VideoId = videoId,
            VideoLength = videoLength,
            OwnerUserId = ownerUserId,
            UserIds = new List<int> { ownerUserId },
            State = GameState.waiting,
            UserTimestamps = new Dictionary<int, int> { { ownerUserId, 0 } },
            CreatedAt = DateTime.UtcNow
        };
        _games[game.Id] = game;
        return game;
    }
    public void DeleteGame(int gameId)
    {
        _games.Remove(gameId);
    }
}