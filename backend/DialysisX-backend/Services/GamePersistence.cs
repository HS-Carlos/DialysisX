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
        var video = await _db.VideoRoutes.FirstOrDefaultAsync(v => v.Id == game.VideoId);
        var kilometers = video?.Distance ?? history?.Kilometers ?? 0d;
        var finishedAt = DateTime.UtcNow;
        var duration = game.StartedAt.HasValue
            ? (int)Math.Max(0, (finishedAt - game.StartedAt.Value).TotalSeconds)
            : history?.Duration ?? 0;

        if (history != null)
        {
            history.EndTime = finishedAt;
            history.Kilometers = kilometers;
            history.Duration = duration;
        }
        else 
        {
            var newHistory = new GameHistory
            {
                LobbyId = game.Id,
                VideoRouteId = game.VideoId.ToString(),
                StartTime = game.StartedAt ?? DateTime.UtcNow,
                EndTime = finishedAt,
                Kilometers = kilometers,
                Duration = duration
            };
            _db.GameHistories.Add(newHistory);
        }

        if (kilometers > 0)
        {
            var participantIds = game.UserIds.Keys.ToList();
            var users = await _db.Users
                .Where(u => participantIds.Contains(u.Id))
                .ToListAsync();

            foreach (var user in users)
            {
                user.TotalKilometers += kilometers;
            }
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