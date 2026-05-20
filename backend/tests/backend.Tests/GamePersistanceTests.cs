using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Xunit;
using Services;
using Models;
using Data;
using DTOs;

namespace backend.Tests;

public class GamePersistenceTests
{
    private ApplicationDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new ApplicationDbContext(options);
    }

    [Fact]
    public async Task SaveGame_NullGame_DoesNothing()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        await service.SaveGame(null);

        Assert.Empty(db.GameHistories);
    }

    [Fact]
    public async Task SaveGame_SavesHistory()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        var game = new ActiveGame
        {
            Id = 1,              
            VideoId = "video-10",
            UserIds = new System.Collections.Generic.List<string> { "1", "2", "3" },
            CreatedAt = DateTime.UtcNow.AddMinutes(-10),
            StartedAt = DateTime.UtcNow.AddMinutes(-5)
        };

        await service.SaveGame(game);

        Assert.Single(db.GameHistories);
    }

    [Fact]
    public void SaveVideo_SavesAndReturnsVideo()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        var dto = new CreateVideoDto(
            "Test Video",
            "thumb.jpg",
            "video.mp4",
            120,
            "Copenhagen"
        );

        var result = service.SaveVideo(dto);

        Assert.NotNull(result);
        Assert.Equal("Test Video", result.RouteName);
        Assert.Single(db.VideoRoutes);
    }

    [Fact]
    public void GetAllVideos_ReturnsAll()
    {
        var db = CreateDbContext();

        db.VideoRoutes.Add(new VideoRoute
        {
            Id = Guid.NewGuid().ToString(),
            RouteName = "A",
            Thumbnail = "a.jpg",
            PlaybackId = "a.mp4",
            Duration = 100,
            City = "Copenhagen"
        });

        db.VideoRoutes.Add(new VideoRoute
        {
            Id = Guid.NewGuid().ToString(),
            RouteName = "B",
            Thumbnail = "b.jpg",
            PlaybackId = "b.mp4",
            Duration = 200,
            City = "Odense"
        });

        db.SaveChanges();

        var service = new GamePersistence(db);

        var result = service.GetAllVideos();

        Assert.Equal(2, result.Count);
    }

    [Fact]
    public void GetVideoById_Found_ReturnsVideo()
    {
        var db = CreateDbContext();

        var video = new VideoRoute
        {
            Id = Guid.NewGuid().ToString(),
            RouteName = "Find Me",
            Thumbnail = "thumb.jpg",
            PlaybackId = "video.mp4",
            Duration = 120,
            City = "Aarhus"
        };

        db.VideoRoutes.Add(video);
        db.SaveChanges();

        var service = new GamePersistence(db);

        var result = service.GetVideoById(video.Id);

        Assert.NotNull(result);
        Assert.Equal("Find Me", result!.RouteName);
    }

    [Fact]
    public void GetVideoById_NotFound_ReturnsNull()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        var result = service.GetVideoById("non-existent");

        Assert.Null(result);
    }
}