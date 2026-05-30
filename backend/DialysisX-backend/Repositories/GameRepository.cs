using Models;
using Interfaces;
namespace Repositories;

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
    public ActiveGame CreateGame(string videoId, string ownerUserId, double videoLength, double videoDistance)
    {
        var game = new ActiveGame
        {
            Id = nextGameId++,
            VideoId = videoId,
            VideoLength = videoLength,
            OwnerUserId = ownerUserId,
            State = GameState.waiting,
            CreatedAt = DateTime.UtcNow,
            AverageSpeed = videoDistance > 0 ? videoDistance / (videoLength / 3600.0) : 15.0 // Calculate average speed in km/h, default to 20 if distance is not provided
        };

        game.UserIds.TryAdd(ownerUserId, true);
        game.UserTimestamps.TryAdd(ownerUserId, 0);
        game.UserSpeeds.TryAdd(ownerUserId, 1.0);
        game.UserPositions.TryAdd(ownerUserId, 0);

        _games[game.Id] = game;
        return game;
    }
    public void DeleteGame(int gameId)
    {
        _games.Remove(gameId);
    }
}