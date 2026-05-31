using Microsoft.EntityFrameworkCore;
using Data;

namespace IntegrationTests.Fixtures;

// Each test class gets its own in-memory database instance.
// ClearDatabase is used when a test needs a clean slate inside the same fixture.
public class DatabaseFixture : IDisposable
{
    public ApplicationDbContext Context { get; private set; }

    public DatabaseFixture()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        Context = new ApplicationDbContext(options);
    }

    // Clears all tracked data between tests.
    public void ClearDatabase()
    {
        Context.Users.RemoveRange(Context.Users);
        Context.VideoRoutes.RemoveRange(Context.VideoRoutes);
        Context.GameHistories.RemoveRange(Context.GameHistories);
        Context.SaveChanges();
    }

    public void Dispose()
    {
        Context?.Dispose();
    }
}
