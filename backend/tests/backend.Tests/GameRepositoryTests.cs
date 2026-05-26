using Microsoft.AspNetCore.Http.HttpResults;
using System.Runtime.Serialization;
using Repositories;
using Models;

namespace backend.Tests;

public class GameRepositoryTests
{
    [Fact]
    public void GameCreatesSuccessfully()
    {
        var gm = new GameRepository();
        // Arrange & Act
        ActiveGame createdGame = gm.CreateGame("1", "2", 1200.5);

        // Assert
        Assert.NotNull(createdGame);
        Assert.Equal("1", createdGame.VideoId);
        Assert.Equal(1200.5, createdGame.VideoLength);
        Assert.Equal("2", createdGame.OwnerUserId);
        Assert.Single(createdGame.UserIds);
        Assert.Contains("2", createdGame.UserIds);
        Assert.Equal(GameState.waiting, createdGame.State);

        // Make sure the game is retrievable
        ActiveGame? fetchedGame = gm.GetGameById(createdGame.Id);
        Assert.NotNull(fetchedGame);
        Assert.Equal(createdGame.Id, fetchedGame!.Id);
    }

    [Fact]
    public void GetAllActiveGamesReturnsCorrectList()
    {
        var gm = new GameRepository();

        // Arrange
        gm.CreateGame("1", "10", 100);
        gm.CreateGame("2", "11", 200);

        // Act
        List<ActiveGame> allGames = gm.GetAllActiveGames();

        // Assert
        Assert.Equal(2, allGames.Count);
        Assert.Contains(allGames, g => g.VideoId == "1" && g.OwnerUserId == "10");
        Assert.Contains(allGames, g => g.VideoId == "2" && g.OwnerUserId == "11");
    }

    [Fact]
    public void DeleteGameRemovesGame()
    {
        var gm = new GameRepository();

        // Arrange
        ActiveGame game = gm.CreateGame("1", "20", 500);

        // Act
        gm.DeleteGame(game.Id);
        ActiveGame? fetched = gm.GetGameById(game.Id);

        // Assert
        Assert.Null(fetched);
        Assert.DoesNotContain(gm.GetAllActiveGames(), g => g.Id == game.Id);
    }

    [Fact]
    public void GetActiveGameReturnsNullForUnknownId()
    {
        var gm = new GameRepository();

        // Act
        ActiveGame? game = gm.GetGameById(9999);

        // Assert
        Assert.Null(game);
    }

    [Fact]
    public void NextGameIdIncrementsCorrectly()
    {
        var gm = new GameRepository();

        // Arrange
        var game1 = gm.CreateGame("1", "1", 100);
        var game2 = gm.CreateGame("2", "2", 200);

        // Assert
        Assert.True(game2.Id > game1.Id);
    }

    [Fact]
    public void CreatingGameInitializesTimestampsCorrectly()
    {
        var gm = new GameRepository();

        // Act
        ActiveGame game = gm.CreateGame("5", "50", 1000);

        // Assert
        Assert.Single(game.UserTimestamps);
        Assert.Equal(0, game.UserTimestamps["50"]);
    }
}
