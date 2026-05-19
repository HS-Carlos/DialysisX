using Models;
using Interfaces;
using Data;
using DTOs;
using Microsoft.EntityFrameworkCore;

namespace Services;

public class GamePersistence : IGamePersistence
{
    private readonly ApplicationDbContext _db;

    public GamePersistence(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task SaveGame(ActiveGame game)
    {
        if (game == null) return;

        var history = await _db.GameHistories.FirstOrDefaultAsync(h => h.LobbyId == game.Id);

        if (history != null)
        {
            history.EndTime = DateTime.UtcNow;
            _db.GameHistories.Update(history);
        }
        else 
        {
            var newHistory = new GameHistory
            {
                LobbyId = game.Id,
                VideoRouteId = game.VideoId.ToString(),
                StartTime = game.StartedAt ?? DateTime.UtcNow,
                EndTime = DateTime.UtcNow
            };
            _db.GameHistories.Add(newHistory);
        }

        await _db.SaveChangesAsync();
    }

    public VideoRoute? SaveVideo(CreateVideoDto dto)
    {
        var video = new VideoRoute
        {
            Id = Guid.NewGuid().ToString(),
            RouteName = dto.RouteName,
            Thumbnail = dto.Thumbnail,
            PlaybackId = dto.PlaybackId,
            Duration = (int)dto.Duration,
            City = dto.City
        };

        _db.VideoRoutes.Add(video);
        _db.SaveChanges(); // Sync save to mantain the original interface
        return video;
    }

    public List<VideoRoute> GetAllVideos()
    {
        return _db.VideoRoutes.ToList();
    }

    public VideoRoute? GetVideoById(string id)
    {
        return _db.VideoRoutes.FirstOrDefault(v => v.Id == id);
    }
}