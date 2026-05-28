using Microsoft.AspNetCore.SignalR;
using Interfaces;


namespace Hubs;

// This hub handles only SignalR messaging
public class GameHub : Hub, IGameHub
{
    private IGameService GameService;
    public GameHub(IGameService gameService)
    {
        GameService = gameService;
    }
    // Games are not created through the hub, but through a regular HTTP endpoint 
    // users join games through the hub after it has been created
    public async Task JoinGame(int gameId, string userId, string userName, string deviceType)  // device is either "browser" or "mobile"!!!!!
    {
        var result = GameService.JoinGame(gameId, userId, userName, deviceType, Context.ConnectionId);

        if (!result.Success)
        {
            // await Clients.Caller.SendAsync("Error", result.Error);
            return;
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, $"game-{gameId}"); // This creates the group if it doesn't exist, and adds the connection to it

        // Send a message to the caller with the current game state, so they can sync up their UI
        await Clients.Caller.SendAsync("JoinedGame", gameId, userId, userName, Context.ConnectionId);
        // Notify all clients in the game that a new user has joined, so they can update the lobby or the in-game UI
        await Clients.Group($"game-{gameId}").SendAsync("UserJoined", userId, userName);
    }
    // owners start games through the hub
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
        // Broadcast a message to all clients in the game that the game has started
        // Now the browsers are supposed to start streaming the videos, and mobiles start sending the speeds
        await Clients.Group($"game-{gameId}").SendAsync("GameStarted", gameId);
    }
    // Timestamps come from the browsers, frequency should be less than the speed updates from the mobiles
    public async Task UpdateVideoTimestamp(int gameId, string userId, int timestamp, string deviceType)
    {
        if(deviceType == "mobile")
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
        return;
    }
    // speeds come from the mobiles
    public async Task UpdatePlaybackSpeed(int gameId, string userId, double speed, string deviceType)
    {
        if(deviceType == "browser")
        {
            await Clients.Caller.SendAsync("Error", "Browser clients should not be sending playback speeds");
            return;
        }
        var result = GameService.UpdatePlaybackSpeed(gameId, userId, speed);
        if(!result.Success)
        {
            await Clients.Caller.SendAsync("Error", result.Error);
            return;
        }
        // All good? update the browser about the new speed
        if (!string.IsNullOrEmpty(result.BrowserConnectionId)) //This was just to get rid of a possibly null reference
        {
            await Clients.Client(result.BrowserConnectionId).SendAsync("UpdatePlaybackSpeed", speed);
        }
    }
    // leave game is called when a user wants to leave the game before or during the game, it removes them from the game and if they are the owner, it closes the game and kicks everyone else out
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
        return;
    }
}
