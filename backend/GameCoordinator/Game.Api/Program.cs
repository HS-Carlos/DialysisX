using Game.Api.Dtos;
using Game.Api.Endpoints;
using Game.Api.Data;
using Game.Api.Services;
using Game.Api.Interfaces;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// gamemanager should be a singleton, because it holds the state of the active games in memory
// and we want to make sure that all requests and the hub use the same instance of the gamemanager

var connString = builder.Configuration.GetConnectionString("DefaultConnection")
                 ?? (builder.Environment.IsDevelopment()
                     ? "Data Source=Data/Game.db"
                     : "Data Source=/app/data/Game.db");
// Services:


builder.Services.AddDbContext<GameContext>(options =>
{
    options.UseSqlite(connString);
}, ServiceLifetime.Scoped);
builder.Services.AddSignalR();
builder.Services.AddSingleton<IUserConnectionManager, UserConnectionManager>();
builder.Services.AddSingleton<IGameRepository, GameRepository>();
builder.Services.AddScoped<IGamePersistence, GamePersistence>();
builder.Services.AddScoped<IGameService, GameService>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "http://localhost:8080"
            )
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});



var app = builder.Build();

// allow the script on the frontend to use the hub and apis
app.UseCors("AllowFrontend");

// Serve static files (wwwroot)
app.UseStaticFiles();

app.MapLobbyEndpoints();
app.MapHub<GameHub>("/gameHub");
app.MigrateDb();

app.MapGet("/health", () => Results.Ok("Healthy"));

app.Run();