using System;
using System.Data.Common;
using Game.Api.Dtos;
using Game.Api.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Game.Api.Data;
using Microsoft.EntityFrameworkCore;
using Game.Api.Services;
using Game.Api.Interfaces;
using System.Security.Claims;

namespace Game.Api.Endpoints;

public static class LobbyEndpoints
{
    const int MaxPlayersPerGame = 4;
    public static void MapLobbyEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/lobby");
        // GET /lobby
        group.MapGet("/", async (IGameRepository gameRepository) =>
        {
            return Results.Ok(gameRepository.GetAllActiveGames());
        });

        // GET /lobby/{id}
        group.MapGet("/{id}", async (int id, IGameRepository gameRepository) =>
        {
            var game = gameRepository.GetGameById(id);
            if (game == null)
            {
                return Results.NotFound();
            }
            return Results.Ok(game);
        });

        // POST /lobby : Create a new game in the lobby stage
        group.MapPost("/", async (CreateGameDto newGame, IGameRepository gameRepository, IGamePersistence persistence) =>
        {
            // check if the video exists in the database, if not return bad request
            var video = persistence.GetVideoById(newGame.VideoId);
            if (video == null)
            {
                return Results.BadRequest("Video not found.");
            }
            ActiveGame game = gameRepository.CreateGame(newGame.VideoId, newGame.OwnerUserId, video.Length);
            return Results.Created($"/games/{game.Id}", game);
        });
        // POST /games/join : Join an existing game in the lobby stage
        group.MapPost("/join", async (JoinGameDto join, IGameRepository gameRepository) =>
        {
            // int index = games.FindIndex(x => x.GameId == join.GameId);
            ActiveGame game = gameRepository.GetGameById(join.GameId);
            if (game == null)
            {
                return Results.BadRequest("Game not Found!");
            }
            else if (game.State == GameState.started)
            {
                return Results.BadRequest("Game has already started!");
            }
            else if (game.State == GameState.finished)
            {
                return Results.BadRequest("Game has already finished!");
            }
            else if (game.UserIds.Count >= MaxPlayersPerGame)
            {
                return Results.BadRequest("Game is full!");
            }
            // TO DO!!!! Check if user exists or not!!!!
            if (game.UserIds.Contains(join.UserId))
            {
                return Results.BadRequest("User already in the game!");
            }
            game.UserIds.Add(join.UserId);
            game.UserTimestamps.Add(join.UserId, 0);
            return Results.Created($"/lobby/{game.Id}", game);
        });
        // GET /lobby/videos
        group.MapGet("/videos", async (IGamePersistence persistence) =>
        {
            var videos = persistence.GetAllVideos();
            return Results.Ok(videos);
        });
        // POST /lobby/videos
        group.MapPost("/videos", async (CreateVideoDto dto, IGamePersistence persistence) =>
        {
            Video video = persistence.SaveVideo(dto);
            if (video == null)
            {
                return Results.BadRequest("Saving Video Failed");
            }
            return Results.Created($"/game/videos/{video.Id}", video);
        });
        group.MapPost("/{lobbyId}/start", async (int lobbyId, IGameService gameService, ClaimsPrincipal user) =>
        {
            // Identifies the user from the JWT token using standard project claims
            var userIdClaim = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int currentUserId))
            {
                return Results.Unauthorized();
            }

            try
            {
                var result = await gameService.StartLobbySessionAsync(lobbyId, currentUserId);
                return Results.Ok(result);
            }
            catch (KeyNotFoundException) { return Results.NotFound(); }
            catch (UnauthorizedAccessException) { return Results.Forbid(); }
            catch (InvalidOperationException ex) { return Results.BadRequest(ex.Message); }
        }).RequireAuthorization();
    }
}
