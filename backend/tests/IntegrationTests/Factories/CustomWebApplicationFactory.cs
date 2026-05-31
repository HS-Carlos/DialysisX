using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Data;
using Models;

namespace IntegrationTests.Factories;

// Replaces the app database with a fresh in-memory one for each test run.
// Also injects test JWT settings so auth endpoints can start in the test host.
public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["JwtSettings:Issuer"] = "IntegrationTests",
                ["JwtSettings:Audience"] = "IntegrationTests",
                ["JwtSettings:Key"] = "0123456789abcdef0123456789abcdef",
                ["JwtSettings:ExpirationMinutes"] = "60"
            });
        });

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<ApplicationDbContext>();
            services.RemoveAll<DbContextOptions<ApplicationDbContext>>();

            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;

            services.AddSingleton(new ApplicationDbContext(options));
        });

        builder.UseEnvironment("Testing");
    }
}
