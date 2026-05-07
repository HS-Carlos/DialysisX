FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# IMPORTANT: Copy BOTH projects because of the reference
COPY ["DialysisX-backend/DialysisX-backend.csproj", "DialysisX-backend/"]
COPY ["GameCoordinator/Game.Api/Game.Api.csproj", "GameCoordinator/Game.Api/"]

RUN dotnet restore "DialysisX-backend/DialysisX-backend.csproj"

# Copy everything else
COPY . .
WORKDIR "/src/DialysisX-backend"
RUN dotnet publish "DialysisX-backend.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

# Internal HTTP and UDP ports
ENV ASPNETCORE_URLS=http://+:7000
EXPOSE 7000
EXPOSE 9000/udp

ENTRYPOINT ["dotnet", "DialysisX-backend.dll"]