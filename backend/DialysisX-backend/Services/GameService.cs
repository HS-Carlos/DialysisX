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
        if (game is null) return new UpdatePlaybackSpeedResultDto(false, "Game Not Found!", false, null);
        if(game.State != GameState.started) return new UpdatePlaybackSpeedResultDto(false, "Game hasn't started yet", false, null);

        double normalisedSpeed = (speed / game.AverageSpeed);
        // it has to be 0.5, 0.75, 1, 1.25, or 1.5, 2 to avoid extreme speeds that could break the game
        switch(normalisedSpeed)
        {
            case < 0.625:
                normalisedSpeed = 0.5;
                break;
            case < 0.875:
                normalisedSpeed = 0.75;
                break;
            case < 1.125:
                normalisedSpeed = 1.0;
                break;
            case < 1.375:
                normalisedSpeed = 1.25;
                break;
            case < 1.75:
                normalisedSpeed = 1.5;
                break;
            default:
                normalisedSpeed = 2.0;
                break;
        }
        game.UserSpeeds[userId] = normalisedSpeed;
        string? browserConnectionId = _connectionManager.GetBrowserConnectionId(userId);

        return new UpdatePlaybackSpeedResultDto(true, null, false, browserConnectionId);
    }

    //This service is to leave the game before or during the game (securely)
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
        lock (game)
        {
            if (game.OwnerUserId != currentUserId) throw new UnauthorizedAccessException("User is not the lobby owner.");
            if (game.State != GameState.waiting) throw new InvalidOperationException("Lobby is not in a waiting state.");
            if (game.UserIds.IsEmpty) throw new InvalidOperationException("Lobby has no players.");
            if (string.IsNullOrEmpty(game.VideoId)) throw new InvalidOperationException("Lobby has no selected video/route.");

            using var transaction = _context.Database.BeginTransaction();
            try
            {
                var startedAt = DateTime.UtcNow;

                var history = new GameHistory
                {
                    LobbyId = game.Id,
                    VideoRouteId = game.VideoId,
                    StartTime = startedAt
                };

                _context.GameHistories.Add(history);
                _context.SaveChanges();
                transaction.Commit();

                game.State = GameState.started;
                game.StartedAt = startedAt;

                return new LobbyStartResponseDto(history.Id, game.Id, game.VideoId, game.UserIds.Keys.ToList(), startedAt);
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException pgEx && pgEx.SqlState == "23505")
            {
                transaction.Rollback();
                throw new InvalidOperationException("Lobby has already been started.");
            }
        }
    }
}