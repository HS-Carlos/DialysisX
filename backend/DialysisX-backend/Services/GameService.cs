using Models;
using DTOs;
using Interfaces;
using Data;
using Microsoft.EntityFrameworkCore;
using Npgsql; 

namespace Services;

public class GameService : IGameService
{
    private readonly ApplicationDbContext _context;
    private readonly IUserConnectionManager _connectionManager;
    private readonly IGameRepository _gameRepository;
    private readonly IGamePersistence _persistence;

    public GameService(IGameRepository gm, IGamePersistence p, IUserConnectionManager userConnectionManager, ApplicationDbContext context)
    {
        _connectionManager = userConnectionManager;
        _gameRepository = gm;
        _persistence = p;
        _context = context;
    }

    public JoinGameResultDto JoinGame(int gameId, string userId, string userName, string device, string connectionId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game is null) return new JoinGameResultDto(false, "Game Not Found!");
        
        // Allow users to join/reconnect if the game is waiting OR already started
        if (game.State == GameState.finished) return new JoinGameResultDto(false, "Game has already finished");
        if (!game.UserIds.ContainsKey(userId)) return new JoinGameResultDto(false, "User is not part of the game");

        _connectionManager.RegisterConnection(userId, connectionId, device, userName);
        
        return new JoinGameResultDto(true, null, game.OwnerUserId, game.UserIds.Keys.ToList());
    }

    public StartGameResultDto StartGame(int gameId, string userId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game is null) return new StartGameResultDto(false, "Game Not Found!", null, null);
        if (game.State != GameState.started) return new StartGameResultDto(false, "Game hasn't started yet", null, null);
        if (game.OwnerUserId != userId) return new StartGameResultDto(false, "Only the owner can start the game", null, null);

        return new StartGameResultDto(true, null, null, true);
    }

    public UpdateTimestampResultDto UpdateTimestamp(int gameId, string userId, int timestamp)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game is null) return new UpdateTimestampResultDto(false, "Game Not Found!", false, null);
        if (game.State != GameState.started) return new UpdateTimestampResultDto(false, "Game hasn't started yet", false, null);

        game.UserTimestamps[userId] = timestamp;

        bool finish = timestamp >= game.VideoLength; 
        
        return new UpdateTimestampResultDto(true, null, finish, game.UserTimestamps);
    }

    public UpdatePlaybackSpeedResultDto UpdatePlaybackSpeed(int gameId, string userId, double speed)
    {
        var game = _gameRepository.GetGameById(gameId);
        
        if (game is null) return new UpdatePlaybackSpeedResultDto(false, "Game Not Found!", false, null, 0);
        if(game.State != GameState.started) return new UpdatePlaybackSpeedResultDto(false, "Game hasn't started yet", false, null, 0);

        double rawPlayrate = speed / game.AverageSpeed;
        
        double normalisedSpeed = Math.Clamp(rawPlayrate, 0.5, 2.5);
        normalisedSpeed = Math.Round(normalisedSpeed, 5);
        
        game.UserSpeeds[userId] = normalisedSpeed;
        string? browserConnectionId = _connectionManager.GetBrowserConnectionId(userId);

        return new UpdatePlaybackSpeedResultDto(true, null, false, browserConnectionId, normalisedSpeed);
        }

        public async Task<bool> LeaveGame(int gameId, string userId) 
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game is null) return false;

        bool shouldClose = false;

        lock (game)
        {
            if (!game.UserIds.ContainsKey(userId)) return false;

            game.UserIds.TryRemove(userId, out _);
            game.UserTimestamps.TryRemove(userId, out _);
            game.UserSpeeds.TryRemove(userId, out _);
            game.UserPositions.TryRemove(userId, out _);

            if (game.UserIds.Count == 0)
            {
                shouldClose = true;
            }
            else if (game.OwnerUserId == userId)
            {
                game.OwnerUserId = game.UserIds.Keys.First();
            }
        }

        _connectionManager.RemoveConnections(new List<string> { userId });

        if (shouldClose)
        {
            await CloseGame(gameId);
        }

        return true;
    }

    public async Task<bool> CloseGame(int gameId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game is null) return false;

        List<string> participantIds;

        lock (game)
        {
            game.State = GameState.finished;
            participantIds = game.UserIds.Keys.ToList();
        }

        await _persistence.SaveGame(game);
        _connectionManager.RemoveConnections(participantIds);
        _gameRepository.DeleteGame(gameId);

        return true;
    }

    public async Task<LobbyStartResponseDto> StartLobbySessionAsync(int lobbyId, string currentUserId)
    {
        var game = _gameRepository.GetGameById(lobbyId);
        if (game is null) throw new KeyNotFoundException("Lobby not found.");

        // Validate and capture necessary in-memory state under lock, but do NOT await inside the lock.
        List<string> participantIds;
        string? videoId;
        DateTime startedAt;
        int id;

        lock (game)
        {
            if (game.OwnerUserId != currentUserId) throw new UnauthorizedAccessException("User is not the lobby owner.");
            if (game.State != GameState.waiting) throw new InvalidOperationException("Lobby is not in a waiting state.");
            if (game.UserIds.IsEmpty) throw new InvalidOperationException("Lobby has no players.");
            if (string.IsNullOrEmpty(game.VideoId)) throw new InvalidOperationException("Lobby has no selected video/route.");

            startedAt = DateTime.UtcNow;
            id = game.Id;
            videoId = game.VideoId;
            participantIds = game.UserIds.Keys.ToList();

            // Mark the in-memory game as started immediately to prevent concurrent starts.
            game.State = GameState.started;
            game.StartedAt = startedAt;
        }

        // Persist history in the database using async EF Core APIs outside the lock.
        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var history = new GameHistory
            {
                LobbyId = id,
                VideoRouteId = videoId,
                StartTime = startedAt
            };

            _context.GameHistories.Add(history);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return new LobbyStartResponseDto(history.Id, id, videoId, participantIds, startedAt);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException pgEx && pgEx.SqlState == "23505")
        {
            await transaction.RollbackAsync();
            throw new InvalidOperationException("Lobby has already been started.");
        }
    }
}