using Interfaces;
using Repositories;
using Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Models;
using Hubs;
using Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics; // Make sure to add this using statement

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

//PostgreSql Config:
builder.Services.AddDbContext<ApplicationDbContext>(options => 
    options.UseInMemoryDatabase("MockDialysisDb")
           .ConfigureWarnings(x => x.Ignore(InMemoryEventId.TransactionIgnoredWarning)));
builder.Services.AddSignalR();

// CORS: allow the React dev server to call the API
var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy("DevPolicy", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});
// Auth
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IProfileService, ProfileService>();

//Real repositories now
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IGameHistoryRepository, GameHistoryRepository>();

// QR session (in-memory, singleton so all requests share the same store)
builder.Services.AddSingleton<IQrSessionService, QrSessionService>();

//New services merged from GameCoordinator
builder.Services.AddSingleton<IUserConnectionManager, UserConnectionManager>();
builder.Services.AddSingleton<IGameRepository, GameRepository>();
builder.Services.AddScoped<IGamePersistence, GamePersistence>();
builder.Services.AddScoped<IGameService, GameService>();

// Link the JwtSettings from appsettings.json to the class JwtSettings
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("JwtSettings"));
var jwtSettings = builder.Configuration.GetSection("JwtSettings").Get<JwtSettings>();
if (jwtSettings is null ||
    string.IsNullOrWhiteSpace(jwtSettings.Issuer) ||
    string.IsNullOrWhiteSpace(jwtSettings.Audience) ||
    string.IsNullOrWhiteSpace(jwtSettings.Key))
{
    if (builder.Environment.IsEnvironment("Testing"))
    {
        jwtSettings = new JwtSettings
        {
            Issuer = "IntegrationTests",
            Audience = "IntegrationTests",
            Key = "0123456789abcdef0123456789abcdef",
            ExpirationMinutes = 60
        };
    }
    else
    {
        throw new InvalidOperationException("JWT settings are missing.");
    }
}

if (jwtSettings.Key.Length < 32)
{
    throw new InvalidOperationException("JWT signing key must be at least 32 characters.");
}

// JWT config
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.MapInboundClaims = false;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings!.Issuer,
        ValidAudience = jwtSettings.Audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Key))
    };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/gamehub"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});


builder.Services.AddAuthorization();

var app = builder.Build();

// --- ADD THIS BLOCK TO MOCK YOUR DATA ON STARTUP ---
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    context.Database.EnsureCreated(); 

    if (!context.Users.Any())
    {
        context.Users.Add(new User 
        { 
            Id = "016458db-761d-448d-a6cc-bed1fa0a31c9", 
            Username = "matus", 
            Email = "matus@matus.dk", 
            PhoneNumber = "+4599999999", 
            PasswordHash = "$2a$11$OQlU64WJQ2eWRPflTMlt/eSjRocpI3oTSNUepMKvuhtVKiLvt3Mxy", 
            RefreshToken = "D2AgTtKCLx7NruIkoBW+OeNUceEFwc0dbG91xKX3R40=", 
            RefreshTokenExpiryTime = DateTime.Parse("2026-06-04 10:14:01.456281+00").ToUniversalTime(), 
            TotalKilometers = 41.1 
        });

        context.Users.Add(new User 
        { 
            Id = "35526507-b69a-4e16-9907-aba6014fd769", 
            Username = "hugo", 
            Email = "hugo@hugo.dk", 
            PhoneNumber = "+4599999999", 
            PasswordHash = "$2a$11$j5HDVAb6YlJ1ko0jAJKsj.FlJRona9TRKv77sgSqCOGfeOIj1ESpy", 
            RefreshToken = "GCxWXwGBdjPkqYOQ230nAzPqFPiAfGfrmMDcE9BmkE4=", 
            RefreshTokenExpiryTime = DateTime.Parse("2026-06-07 10:39:22.602518+00").ToUniversalTime(), 
            TotalKilometers = 51.7
        });

        context.VideoRoutes.Add(new VideoRoute 
        { 
            Id = "5d3b8a04-d7d0-4a14-9bf4-cbf7878006de", 
            RouteName = "Paris", 
            City = "Paris", 
            PlaybackId = "1MyHd72p9yPcT01owxf01eg00O1LjPMTHrrolQ005zCRQhQ", 
            Thumbnail = "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Ftse2.mm.bing.net%2Fth%2Fid%2FOIP.NEjswC75uYKCvY26hvt7GQHaFj%3Fpid%3DApi&f=1&ipt=1c00bdc7580aee8a3c5560a21fca0b76d2998552bf4b3f0579e2f4a5e5001b98&ipo=images", 
            Duration = 3790, 
            Distance = 16 
        });

        context.VideoRoutes.Add(new VideoRoute 
        { 
            Id = "rR8P8mSaKDzz02TsftugTUdI00cQPJX00oy", 
            RouteName = "Test", 
            City = "Testington", 
            PlaybackId = "rR8P8mSaKDzz02TsftugTUdI00cQPJX00oy", 
            Thumbnail = "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Ftse2.mm.bing.net%2Fth%2Fid%2FOIP.NEjswC75uYKCvY26hvt7GQHaFj%3Fpid%3DApi&f=1&ipt=1c00bdc7580aee8a3c5560a21fca0b76d2998552bf4b3f0579e2f4a5e5001b98&ipo=images",
            Duration = 11, 
            Distance = 0.05
        });

        context.GameHistories.Add(new GameHistory 
        { 
            Id = "0605dbb5-0ea5-4188-ad08-1bde62176c65", 
            VideoRouteId = "5d3b8a04-d7d0-4a14-9bf4-cbf7878006de", 
            StartTime = DateTime.Parse("2026-05-24 09:50:05.768544+00").ToUniversalTime(), 
            EndTime = DateTime.MinValue, 
            Kilometers = 0, 
            Duration = 0, 
            LobbyId = 4 
        });

        context.GameResults.Add(new GameResult 
        { 
            Id = "175b4683-c40d-45dc-afd1-146b7edfa2db", 
            GameHistoryId = "0605dbb5-0ea5-4188-ad08-1bde62176c65", 
            UserId = "016458db-761d-448d-a6cc-bed1fa0a31c9",        
            Position = 1, 
            Time = 2774 
        });

        context.SaveChanges();
    }
}
// --- END OF MOCK DATA BLOCK ---

// (Keep you existing app setup below)
// if (app.Environment.IsDevelopment()) ... etc.

/*
if (builder.Configuration.GetValue<bool>("ApplyMigrationsOnStartup"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
} */

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// app.UseHttpsRedirection(); // disabled in dev — breaks CORS preflight from HTTP origins
app.UseCors("DevPolicy");
app.UseAuthentication(); // JWT Middleware
app.UseAuthorization();  // Permission Middleware
app.MapControllers();
app.MapHub<GameHub>("/gamehub");

app.MapGet("/api/health", () => Results.Ok("Game engine healthy"));
// test db temporal endpoint
app.MapGet("/api/test-db", async (ApplicationDbContext context) =>
{
    try
    {
        bool isConnected = await context.Database.CanConnectAsync();
        if (isConnected) return Results.Ok("Succesful db connection!");
        return Results.Problem("Error: Unable to connect to db.");
    }
    catch (Exception ex)
    {
        return Results.Problem($"Something exploded: {ex.Message}");
    }
});

app.MapGet("/health", () => Results.Ok("Healthy"));

app.Run();

public partial class Program { }
