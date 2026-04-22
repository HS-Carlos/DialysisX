using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Xunit;
using Game.Api.Services;
using Game.Api.Models;
using Game.Api.Data;
using Game.Api.Dtos;


namespace Game.Api.Tests;

public class GamePersistanceTests
{
    private GameContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<GameContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new GameContext(options);
    }

    [Fact]
    public async Task SaveGame_NullGame_DoesNothing()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        await service.SaveGame(null);

        Assert.Empty(db.GameHistories);
        Assert.Empty(db.LeaderboardEntries);
    }
    [Fact]
    public async Task SaveGame_SavesHistoryAndLeaderboard()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        var game = new ActiveGame
        {
            Id = 1,
            VideoId = 10,
            UserIds = new System.Collections.Generic.List<int> { 1, 2, 3 },
            CreatedAt = DateTime.UtcNow.AddMinutes(-10),
            StartedAt = DateTime.UtcNow.AddMinutes(-5)
        };

        await service.SaveGame(game);

        Assert.Single(db.GameHistories);
        Assert.Equal(3, db.LeaderboardEntries.Count());

        var history = db.GameHistories.First();

        Assert.Equal(10, history.VideoId);
        Assert.Equal(3, history.UserIds.Count);
    }
    [Fact]
    public void SaveVideo_SavesAndReturnsVideo()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        var dto = new CreateVideoDto( "Test Video", "thumb.jpg", "video.mp4", 120, 5);

        var result = service.SaveVideo(dto);

        Assert.NotNull(result);
        Assert.Equal("Test Video", result.Title);
        Assert.Single(db.Videos);
    }
    [Fact]
    public void SaveVideo_ShouldPersistData()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        var dto = new CreateVideoDto("Async Bug Video", "t.jpg", "v.mp4", 100, 2);


        service.SaveVideo(dto);

        // May fail intermittently depending on EF timing
        Assert.Single(db.Videos);
    }
    [Fact]
    public void GetAllVideos_ReturnsAll()
    {
        var db = CreateDbContext();

        db.Videos.Add(new Video
        {
            Title = "A",
            ThumbnailUrl = "a.jpg",
            Url = "a.mp4",
            Length = 100,
            Distance = 1
        });

        db.Videos.Add(new Video
        {
            Title = "B",
            ThumbnailUrl = "b.jpg",
            Url = "b.mp4",
            Length = 200,
            Distance = 2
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

        var video = new Video
        {
            Title = "Find Me",
            ThumbnailUrl = "thumb.jpg",
            Url = "video.mp4",
            Length = 120,
            Distance = 5
        };

        db.Videos.Add(video);
        db.SaveChanges();

        var service = new GamePersistence(db);

        var result = service.GetVideoById(video.Id);

        Assert.NotNull(result);
        Assert.Equal("Find Me", result!.Title);
    }
    [Fact]
    public void GetVideoById_NotFound_ReturnsNull()
    {
        var db = CreateDbContext();
        var service = new GamePersistence(db);

        var result = service.GetVideoById(999);

        Assert.Null(result);
    }

}