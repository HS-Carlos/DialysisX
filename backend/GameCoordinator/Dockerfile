FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy csproj and restore
COPY ["GameCoordinator/Game.Api/Game.Api.csproj", "GameCoordinator/Game.Api/"]
RUN dotnet restore "GameCoordinator/Game.Api/Game.Api.csproj"

# Copy source and publish
COPY . .
WORKDIR "/src/GameCoordinator/Game.Api"
RUN dotnet publish "Game.Api.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
# Ensure directory for SQLite exists
RUN mkdir -p /app/data
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:5000
EXPOSE 5000
ENTRYPOINT ["dotnet", "Game.Api.dll"]