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
        if (game == null) return new JoinGameResultDto(false, "Game Not Found!");
        if (game.State != GameState.waiting) return new JoinGameResultDto(false, "Game has already started");
        if (!game.UserIds.Contains(userId)) return new JoinGameResultDto(false, "User is not part of the game");

        _connectionManager.RegisterConnection(userId, connectionId, device, userName);
        
        return new JoinGameResultDto(true, null, game.OwnerUserId, game.UserIds);
    }

    public StartGameResultDto StartGame(int gameId, string userId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null) return new StartGameResultDto(false, "Game Not Found!", null, null);
        if (game.State != GameState.started) return new StartGameResultDto(false, "Game hasn't started yet", null, null);
        if (game.OwnerUserId != userId) return new StartGameResultDto(false, "Only the owner can start the game", null, null);

        return new StartGameResultDto(true, null, null, true);
    }

    public UpdateTimestampResultDto UpdateTimestamp(int gameId, string userId, int timestamp)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null) return new UpdateTimestampResultDto(false, "Game Not Found!", false, null);
        if (game.State != GameState.started) return new UpdateTimestampResultDto(false, "Game hasn't started yet", false, null);

        game.UserTimestamps[userId] = timestamp;

        bool finish = timestamp >= game.VideoLength; 
        
        return new UpdateTimestampResultDto(true, null, finish, game.UserTimestamps);
    }

    public UpdatePlaybackSpeedResultDto UpdatePlaybackSpeed(int gameId, string userId, double speed)
    {
        var game = _gameRepository.GetGameById(gameId);
        if(game == null) return new UpdatePlaybackSpeedResultDto(false, "Game Not Found!", false, null);
        if(game.State != GameState.started) return new UpdatePlaybackSpeedResultDto(false, "Game hasn't started yet", false, null);

        game.UserSpeeds[userId] = speed;
        string? browserConnectionId = _connectionManager.GetBrowserConnectionId(userId);

        return new UpdatePlaybackSpeedResultDto(true, null, false, browserConnectionId);
    }

    public bool CloseGame(int gameId)
    {
        var game = _gameRepository.GetGameById(gameId);
        if (game == null) return false;

        game.State = GameState.finished;
        _persistence.SaveGame(game); 
        _connectionManager.RemoveConnections(game.UserIds);
        _gameRepository.DeleteGame(gameId);

        return true;
    }

    public async Task<LobbyStartResponseDto> StartLobbySessionAsync(int lobbyId, string currentUserId)
    {
        var game = _gameRepository.GetGameById(lobbyId);
        if (game == null) throw new KeyNotFoundException("Lobby not found.");
        if (game.OwnerUserId != currentUserId) throw new UnauthorizedAccessException("User is not the lobby owner.");
        if (game.State != GameState.waiting) throw new InvalidOperationException("Lobby is not in a waiting state.");
        if (game.UserIds.Count == 0) throw new InvalidOperationException("Lobby has no players.");
        if (game.VideoId == null || game.VideoId == string.Empty) throw new InvalidOperationException("Lobby has no selected video/route.");

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var startedAt = DateTime.UtcNow;

            var history = new GameHistory
            {
                VideoRouteId = game.VideoId.ToString(), 
                StartTime = startedAt
                // Nota: Tu modelo actual de BD no tiene 'LobbyId', por eso lo he omitido aquí para que no de error.
            };

            _context.GameHistories.Add(history);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            game.State = GameState.started;
            game.StartedAt = startedAt;

            return new LobbyStartResponseDto(history.Id, game.Id, game.VideoId, game.UserIds, startedAt);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException pgEx && pgEx.SqlState == "23505")
        {
            await transaction.RollbackAsync();
            throw new InvalidOperationException("Lobby has already been started.");
        }
    }
}