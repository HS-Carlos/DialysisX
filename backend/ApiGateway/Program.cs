using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

var jwtSettings = builder.Configuration.GetSection("JwtSettings");

// Key is read from config first, then from the JWT_SECRET environment variable.
// In production (Fly.io) it is set via: fly secrets set JWT_SECRET="..."
var jwtKey = jwtSettings["Key"] is { Length: > 0 } k
    ? k
    : Environment.GetEnvironmentVariable("JWT_SECRET")
      ?? throw new InvalidOperationException("JWT key is not configured. Set JwtSettings:Key or JWT_SECRET.");

var key = Encoding.UTF8.GetBytes(jwtKey);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(key)
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

builder.Services.AddCors(options =>
{
    options.AddPolicy("GatewayPolicy", policy =>
    {
        policy.WithOrigins(
                  "http://localhost:5173",
                  "http://localhost:8081",
                  "https://dialysisx-web.fly.dev")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

app.UseCors("GatewayPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapReverseProxy();

app.MapGet("/health", () => Results.Ok("Healthy"));

app.Run();
