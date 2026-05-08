using Game.Api.Models;
using Game.Api.Dtos;
using Game.Api.Interfaces;
using Microsoft.EntityFrameworkCore;
using Game.Api.Data;
using Microsoft.EntityFrameworkCore;
namespace Game.Api.Services;


// this class only handles game rules, logic, and state transitions
public class GameService : IGameService
{
    private readonly GameContext _context;
    private readonly IUserConnectionManager _connectionManager;
    private readonly IGameRepository _gameRepository;
    private readonly IGamePersistence _persistence;

    public GameService(IGameRepository gm, IGamePersistence p, IUserConnectionManager userConnectionManager, GameContext context)
    {
        _connectionManager = userConnectionManager;
        _gameRepository = gm;
        _persistence = p;
        _context = context;
    }
    public JoinGameResultDto JoinGame(int gameId, int userId, string userName, string device, string connectionId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null)
        {
            return new JoinGameResultDto(false, "Game Not Found!");
        }
        if (game.State != GameState.waiting)
        {
            return new JoinGameResultDto(false, "Game has already started");
        }
        if (!game.UserIds.Contains(userId))
        {
            return new JoinGameResultDto(false, "User is not part of the game");
        }
        _connectionManager.RegisterConnection(userId, connectionId, device, userName);
        return new JoinGameResultDto(true, null);
    }

    public StartGameResultDto StartGame(int gameId, int UserId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null)
        {
            return new StartGameResultDto(false, "Game not found", null, null);
        }
        if (game.OwnerUserId != UserId)
        {
            return new StartGameResultDto(false, "User is not the owner, therefore cannot start Game", null, null);
        }
        if (game.State != GameState.waiting)
        {
            return new StartGameResultDto(false, "Game has already started", null, null);
        }
        var result = new StartGameResultDto(true, null, new List<int>(), false);
        // Kicking out the users who are not connected from both browser and mobile for now.
        var toRemove = game.UserIds.Where(uid => !_connectionManager.IsFullyConnected(uid)).ToList();
        foreach (var uid in toRemove)
        {
            game.UserIds.Remove(uid);
            game.UserTimestamps.Remove(uid);
            game.UserSpeeds.Remove(uid);
            game.UserPositions.Remove(uid);
            result.KickedUsers.Add(uid);
        }
        game.StartedAt = DateTime.UtcNow;
        game.State = GameState.started;
        // Broadcast a message to all clients in the game that the game has started
        // Now the browsers are supposed to start streaming the videos, and mobiles start sending the speeds
        return result;
    }

    public UpdateTimestampResultDto UpdateTimestamp(int gameId, int userId, int timestamp)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null)
        {
            return new UpdateTimestampResultDto(false, "Game not found", false, null);
        }
        if (game.State != GameState.started)
        {
            return new UpdateTimestampResultDto(false, "Game has not started yet", false, null);
        }
        if (!game.UserIds.Contains(userId))
        {
            return new UpdateTimestampResultDto(false, "User is not part of the game", false, null);
        }
        game.UserTimestamps[userId] = timestamp;
        if (timestamp >= game.VideoLength) // user finished the video
        {
            game.UserPositions[userId] = game.UserPositions.Count + 1; // add them to the positions
            game.UserTimestamps[userId] = (int)game.VideoLength; // to avoid timestamps bigger than video Length
        }
        if (game.UserPositions.Count == game.UserIds.Count) // all users finished the video
        {
            game.State = GameState.finished;
            return new UpdateTimestampResultDto(true, null, true, game.UserTimestamps);
        }
        return new UpdateTimestampResultDto(true, null, false, game.UserTimestamps);
    }

    public UpdatePlaybackSpeedResultDto UpdatePlaybackSpeed(int gameId, int userId, double speed)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null)
        {
            return new UpdatePlaybackSpeedResultDto(false, "Game Not Found!", false, null);
        }
        if (game.State == GameState.waiting)
        {
            return new UpdatePlaybackSpeedResultDto(false, "Game has not started yet", false, null);
        }
        if (game.State == GameState.finished)
        {
            return new UpdatePlaybackSpeedResultDto(false, "Game is finished", true, null);
        }
        if (!game.UserIds.Contains(userId))
        {
            return new UpdatePlaybackSpeedResultDto(false, "User is not part of the game", false, null);
        }
        game.UserSpeeds[userId] = speed;
        // update the user's browser to udjust the playback speed accordingly
        return new UpdatePlaybackSpeedResultDto(true, "", false, _connectionManager.GetBrowserConnectionId(userId));
    }
    public bool CloseGame(int gameId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null) { return false; }
        _persistence.SaveGame(game);
        _connectionManager.RemoveConnections(game.UserIds);
        _gameRepository.DeleteGame(gameId);
        return true;
    }
    public async Task<LobbyStartResponseDto> StartLobbySessionAsync(int lobbyId, int currentUserId)
    {
        var game = _gameRepository.GetGameById(lobbyId);
        if (game == null) throw new KeyNotFoundException("Lobby not found.");

        // Validation
        if (game.OwnerUserId != currentUserId)
            throw new UnauthorizedAccessException("User is not the lobby owner.");

        if (game.State != GameState.waiting)
            throw new InvalidOperationException("Lobby is not in a waiting state.");

        if (game.UserIds.Count == 0)
            throw new InvalidOperationException("Lobby has no players.");

        if (game.VideoId <= 0)
            throw new InvalidOperationException("Lobby has no selected video/route.");

        // ATOMIC DATABASE GUARD
        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var startedAt = DateTime.UtcNow;

            var history = new GameHistory
            {
                LobbyId = lobbyId,
                VideoId = game.VideoId,
                StartedAt = startedAt,
                Results = game.UserIds.Select(uid => new GameResult
                {
                    UserId = uid.ToString()
                }).ToList()
            };

            _context.GameHistories.Add(history);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            game.State = GameState.started;
            game.StartedAt = startedAt;


            return new LobbyStartResponseDto(
                history.Id,
                game.Id,
                game.VideoId,
                game.UserIds,
                startedAt
            );
        }
        catch (DbUpdateException ex) when (
            ex.InnerException is Microsoft.Data.Sqlite.SqliteException sqliteEx &&
            sqliteEx.SqliteErrorCode == 19)
        {
            await transaction.RollbackAsync();
            throw new InvalidOperationException("Lobby has already been started.");
        }
    }
}