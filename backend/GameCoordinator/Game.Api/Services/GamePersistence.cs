using Game.Api.Models;
using Game.Api.Data;
using Game.Api.Interfaces;
using Microsoft.EntityFrameworkCore;
using Game.Api.Dtos;
namespace Game.Api.Services;

public class GamePersistence : IGamePersistence
{
    private readonly GameContext db;

    public GamePersistence(GameContext db)
    {
        this.db = db;
    }
    // gets a finished game and saves it to the database, including the leaderboard and the game history    
    public async Task SaveGame(ActiveGame game)
    {
        if (game == null){ return; }
        // Save game history to the database
        var leaderboard = game.UserIds.Select((userId, index) => new LeaderboardEntry
        {
            GameId = game.Id,
            UserId = userId,
            Position = index + 1
        }).ToList();
        var history = new GameHistory
        {
            VideoId = game.VideoId,
            UserIds = game.UserIds,
            Leaderboard = leaderboard,
            CreatedAt = game.CreatedAt,
            StartedAt = game.StartedAt ?? DateTime.UtcNow,
            EndedAt = DateTime.UtcNow
        };
        foreach (var entry in leaderboard)
        {
            db.LeaderboardEntries.Add(entry);
        }
        db.GameHistories.Add(history);
        await db.SaveChangesAsync();
    }
    public Video? SaveVideo(CreateVideoDto dto)
    {
        Video video = new Video
        {
            Title = dto.Title,
            ThumbnailUrl = dto.ThumbnailUrl,
            Url = dto.Url,
            Length = dto.Length,
            Distance = dto.Distance
        };
        db.Videos.Add(video);
        db.SaveChangesAsync();
        return video;
    }
    public List<Video> GetAllVideos()
    {
        return db.Videos.ToList<Video>();
    }
    public Video? GetVideoById(int id)
    {
        var video = db.Videos.FirstOrDefault(video => video.Id == id);
        return video;
    }
}
