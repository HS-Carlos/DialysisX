using Interfaces;
using Repositories;
using Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Models;
using Hubs;
using Networking;
using Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Service to get the videos' metadata. Falls back to seeded in-memory routes until MongoDB is configured.
builder.Services.AddSingleton<VideoRouteService>();
//PostgreSql Config:
builder.Services.AddDbContext<ApplicationDbContext>(options => options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// Service to get the videos' metadata
// builder.Services.AddSingleton<VideoRouteService>(); // needs MongoDB — disabled until wired up
builder.Services.AddSingleton<SelectedVideoService>();
builder.Services.AddSignalR();
builder.Services.AddSingleton<UdpClientService>();
builder.Services.AddSingleton<GameStateService>();

// CORS: allow the React dev server to call the API
builder.Services.AddCors(options =>
{
    options.AddPolicy("DevPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:8081")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Auth
// TODO: replace InMemoryUserRepository with the real MongoDB implementation
builder.Services.AddSingleton<IUserRepository, InMemoryUserRepository>();
builder.Services.AddScoped<IAuthService, AuthService>();

//This is the real repos, not MongoDB but Postgres, I'm still not deleting the InMemory repos
// yet bc it may break some stuff, but I will do
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IGameHistoryRepository, GameHistoryRepository>();

// QR session (in-memory, singleton so all requests share the same store)
builder.Services.AddSingleton<IQrSessionService, QrSessionService>();

// Link the JwtSettings from appsettings.json to the class JwtSettings
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("JwtSettings"));
var jwtSettings = builder.Configuration.GetSection("JwtSettings").Get<JwtSettings>();

// JWT config
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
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
});

builder.Services.AddAuthorization();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// app.UseHttpsRedirection(); // disabled in dev — breaks CORS preflight from HTTP origins
app.UseCors("DevPolicy");
app.UseAuthentication(); // <- JWT Middleware
app.UseAuthorization();  // <- Permission Middleware
app.MapControllers();
app.MapHub<GameHub>("/gamehub");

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
