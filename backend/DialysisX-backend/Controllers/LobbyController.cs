using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Interfaces;
using DTOs;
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

    public LobbyController(IGameRepository gameRepository, IGamePersistence persistence, IGameService gameService)
    {
        _gameRepository = gameRepository;
        _persistence = persistence;
        _gameService = gameService;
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
        var game = _gameRepository.CreateGame(newGame.VideoId, newGame.OwnerUserId, video.Duration);
        
        return Created($"/lobby/{game.Id}", game);
    }

    [HttpPost("join")]
    public IActionResult JoinLobby([FromBody] JoinGameDto join)
    {
        var game = _gameRepository.GetGameById(join.GameId);
        if (game == null) return BadRequest("Game not Found!");
        if (game.State.ToString() == "started") return BadRequest("Game has already started!");
        if (game.State.ToString() == "finished") return BadRequest("Game has already finished!");
        if (game.UserIds.Count >= MaxPlayersPerGame) return BadRequest("Game is full!");
        if (game.UserIds.Contains(join.UserId)) return BadRequest("User already in the game!");

        game.UserIds.Add(join.UserId);
        game.UserTimestamps[join.UserId] = 0;
        
        // Es buena práctica inicializar la velocidad por defecto también
        game.UserSpeeds[join.UserId] = 1.0; 
        
        return Created($"/lobby/{game.Id}", game);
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

    [Authorize] // Solo usuarios con un Token JWT pueden dar a "Start"
    [HttpPost("{lobbyId}/start")]
    public async Task<IActionResult> StartLobby(int lobbyId)
    {
        // Extraemos el ID del Claim "sub" como string (igual que en el ProfileController)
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
}