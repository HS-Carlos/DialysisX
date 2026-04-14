using Interfaces;
using Repositories;
using Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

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

// QR session (in-memory, singleton so all requests share the same store)
builder.Services.AddSingleton<IQrSessionService, QrSessionService>();

// Video routes (needs IMongoDatabase — comment out until MongoDB is wired up)
// builder.Services.AddSingleton<VideoRouteService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// app.UseHttpsRedirection(); // disabled in dev — breaks CORS preflight from HTTP origins
app.UseCors("DevPolicy");
app.MapControllers();

app.Run();
