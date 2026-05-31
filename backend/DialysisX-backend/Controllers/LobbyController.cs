using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using Interfaces;
using DTOs;
using Hubs;
using Models;

namespace Controllers;

[ApiController]
[Route("lobby")]
public class LobbyController : ControllerBase
{
    private const int MaxPlayersPerGame = 4;
    
    private readonly IGameRepository _gameRepository;
    private readonly IGamePersistence _persistence;
    private readonly IGameService _gameService;
    private readonly IHubContext<GameHub> _hubContext;

    public LobbyController(IGameRepository gameRepository, IGamePersistence persistence, IGameService gameService, IHubContext<GameHub> hubContext)
    {
        _gameRepository = gameRepository;
        _persistence = persistence;
        _gameService = gameService;
        _hubContext = hubContext;

    }

    [HttpGet("")]
    public IActionResult GetAllLobbies()
    {
        return Ok(_gameRepository.GetAllActiveGames());
    }

    [HttpGet("{id}")]
    public IActionResult GetLobbyById(int id)
    {
        var game = _gameRepository.GetGameById(id);
        if (game == null) return NotFound();
        
        return Ok(game);
    }

    [HttpPost("")]
    public IActionResult CreateLobby([FromBody] CreateGameDto newGame)
    {
        // Verify if the video is in the DB
        var video = _persistence.GetVideoById(newGame.VideoId);
        if (video == null) return BadRequest("Video not found!");

        // Send video duration
        var game = _gameRepository.CreateGame(newGame.VideoId, newGame.OwnerUserId, video.Duration, video.Distance);
        
        return Created($"/lobby/{game.Id}", game);
    }

    [HttpPost("join")]
    public IActionResult JoinLobby([FromBody] JoinGameDto join)
    {
        var game = _gameRepository.GetGameById(join.GameId);
        if (game == null) return BadRequest("Game not Found!");
        lock (game)
        {
            if (game.State == GameState.started) return BadRequest("Game has already started!");
            if (game.State == GameState.finished) return BadRequest("Game has already finished!");
            if (game.UserIds.Count >= MaxPlayersPerGame) return BadRequest("Game is full!");
            if (game.UserIds.ContainsKey(join.UserId)) return BadRequest("User already in the game!");

            game.UserIds.TryAdd(join.UserId, true);
            game.UserTimestamps[join.UserId] = 0;
            game.UserSpeeds[join.UserId] = 1.0;
            game.UserPositions[join.UserId] = 0;
        }
        
        return Created($"/lobby/{game.Id}", game);
    }
    [Authorize] // 1. Secure the endpoint
    [HttpGet("active")]
    public IActionResult GetActiveGame()
    {
        // 2. Extract the user Id from their JWT Token
        var userIdClaim = User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value;
        if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();

        // 3. Only look for games where this specific user is part of the UserIds tracking
        var activeGame = _gameRepository.GetAllActiveGames()
            .FirstOrDefault(g => g.State == GameState.started && g.UserIds.ContainsKey(userIdClaim));

        if (activeGame == null)
            return Ok(new { playbackId = (string?)null, gameId = (int?)null });

        var video = _persistence.GetVideoById(activeGame.VideoId);
        
        return Ok(new { 
            playbackId = video?.PlaybackId, 
            gameId = activeGame.Id,
            duration = video?.Duration, 
            distance = video?.Distance  
        });
    }

    [HttpGet("videos")]
    public IActionResult GetAllVideos()
    {
        return Ok(_persistence.GetAllVideos());
    }

    [HttpPost("videos")]
    public IActionResult CreateVideo([FromBody] CreateVideoDto dto)
    {
        var video = _persistence.SaveVideo(dto);
        if (video == null) return BadRequest("Saving Video Failed");
        
        return Created($"/lobby/videos/{video.Id}", video);
    }

    [Authorize] // Only users authorized with a valid JWT can access
    [HttpPost("{lobbyId}/start")]
    public async Task<IActionResult> StartLobby(int lobbyId)
    {
        // Extract the ID from JWT claim as string
        var userIdClaim = User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value;
        
        if (string.IsNullOrEmpty(userIdClaim)) 
            return Unauthorized();

        try
        {
            var result = await _gameService.StartLobbySessionAsync(lobbyId, userIdClaim);
            return Ok(result);
        }
        catch (KeyNotFoundException) { return NotFound(); }
        catch (UnauthorizedAccessException) { return Forbid(); }
        catch (InvalidOperationException ex) { return BadRequest(new { message = ex.Message }); }
    }

    [Authorize]
    [HttpPost("{lobbyId}/leave")]
    public async Task<IActionResult> LeaveLobby(int lobbyId)
    {
        var userIdClaim = User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value;
        
        if (string.IsNullOrEmpty(userIdClaim)) 
            return Unauthorized();

        var success = await _gameService.LeaveGame(lobbyId, userIdClaim);
        if (!success) return BadRequest("Cannot leave game. Game not found or user not in lobby.");

        var game = _gameRepository.GetGameById(lobbyId);

        // Notify through SignalR to remaining users if lobby still exists
        if (game != null)
        {
            // Send the UserID that left and the new lobby owner id (if it changed)
            await _hubContext.Clients.Group($"game-{lobbyId}").SendAsync("UserLeft", userIdClaim, game.OwnerUserId);
        }

        return Ok(new { message = "Successfully left the lobby." });
    }
}