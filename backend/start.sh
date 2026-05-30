#!/bin/sh

# Start the backend (game-engine) on port 7000
ASPNETCORE_URLS=http://+:7000 \
  ConnectionStrings__DefaultConnection="${POSTGRES_CONNECTION_STRING}" \
  JwtSettings__Key="${JWT_SECRET}" \
  ApplyMigrationsOnStartup="true" \
  dotnet /app/backend/DialysisX-backend.dll &

# Give the backend time to initialize and run migrations
sleep 5

# Start the ApiGateway on port 8080 in the foreground (becomes PID 1)
export ASPNETCORE_URLS=http://+:8080
exec dotnet /app/gateway/ApiGateway.dll
