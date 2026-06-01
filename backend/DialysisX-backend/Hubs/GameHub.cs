using Microsoft.AspNetCore.SignalR;
using Interfaces;

namespace Hubs;

// SignalR hub for lobby and game events.
public class GameHub : Hub, IGameHub
{
    private readonly IGameService GameService;
    private readonly IGameRepository _gameRepository;

    public GameHub(IGameService gameService, IGameRepository gameRepository)
    {
        GameService = gameService;
        _gameRepository = gameRepository;
    }

    // Users join an already created game.
    public async Task JoinGame(int gameId, string userId, string userName, string deviceType)
    {
        var game = GameService.JoinGame(gameId, userId, userName, deviceType, Context.ConnectionId);

        if (!game.Success)
        {
            return;
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, $"game-{gameId}");

        var activeGame = _gameRepository.GetGameById(gameId);
        if (activeGame != null) {
            activeGame.UserNames.TryAdd(userId, userName);
        }

        await Clients.Caller.SendAsync("JoinedGame", gameId, userId, userName, Context.ConnectionId, activeGame?.UserNames);
        await Clients.OthersInGroup($"game-{gameId}").SendAsync("UserJoined", userId, userName);
    }

    // Owners start games through the hub.
    public async Task StartGame(int gameId, string ownerId)
    {
        var result = GameService.StartGame(gameId, ownerId);
        if(!result.Success)
        {
            await Clients.Caller.SendAsync("Error", result.ErrorMessage);
            return;
        }
        if (result.KickedUsers != null && result.KickedUsers.Any())
        {
            foreach(var uid in result.KickedUsers)
            {
                await Clients.Group($"game-{gameId}").SendAsync("UserKicked", uid);
            }
        }
        await Clients.Group($"game-{gameId}").SendAsync("GameStarted", gameId);
    }

    // Browsers send timestamps.
    public async Task UpdateVideoTimestamp(int gameId, string userId, int timestamp, string deviceType)
    {
        if (deviceType == "mobile")
        {
            await Clients.Caller.SendAsync("Error", "Mobile clients should not be sending timestamps");
            return;
        }
        var result = GameService.UpdateTimestamp(gameId, userId, timestamp);
        if (!result.Success)
        {
            await Clients.Caller.SendAsync("Error", result.Error);
            return;
        }

        if (result.GameFinished)
        {
            await Clients.Group($"game-{gameId}")
                .SendAsync("GameFinished", gameId);
            await GameService.CloseGame(gameId);
            return;
        }

        await Clients.Group($"game-{gameId}")
            .SendAsync("UpdateTimestamps", result.Timestamps);
    }

    // Mobiles send playback speeds.
    public async Task UpdatePlaybackSpeed(int gameId, string userId, double speed, string deviceType)
    {
        if (deviceType == "browser")
        {
            await Clients.Caller.SendAsync("Error", "Browser clients should not be sending playback speeds");
            return;
        }

        var result = GameService.UpdatePlaybackSpeed(gameId, userId, speed);

        if (!result.Success)
        {
            await Clients.Caller.SendAsync("Error", result.Error);
            return;
        }

        if (!string.IsNullOrEmpty(result.BrowserConnectionId))
        {
            await Clients.Client(result.BrowserConnectionId).SendAsync("UpdatePlaybackSpeed", result.Playrate);
        }
    }

    // Users can leave the game before or during play.
    public async Task LeaveGame(int gameId, string userId)
    {
        var result = await GameService.LeaveGame(gameId, userId);
        if (!result)
        {
            await Clients.Caller.SendAsync("Error", "Failed to leave the game");
            return;
        }

        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"game-{gameId}");
        await Clients.Group($"game-{gameId}").SendAsync("UserLeft", userId);
    }
}
