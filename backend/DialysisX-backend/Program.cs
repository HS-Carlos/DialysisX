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
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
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

// (Keep you existing app setup below)
// if (app.Environment.IsDevelopment()) ... etc.

if (builder.Configuration.GetValue<bool>("ApplyMigrationsOnStartup"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
}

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
