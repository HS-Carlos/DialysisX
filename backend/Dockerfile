FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY ["ApiGateway/ApiGateway.csproj", "ApiGateway/"]
COPY ["DialysisX-backend/DialysisX-backend.csproj", "DialysisX-backend/"]
RUN dotnet restore "ApiGateway/ApiGateway.csproj"
RUN dotnet restore "DialysisX-backend/DialysisX-backend.csproj"

COPY . .
RUN dotnet publish "ApiGateway/ApiGateway.csproj" -c Release -o /app/gateway
RUN dotnet publish "DialysisX-backend/DialysisX-backend.csproj" -c Release -o /app/backend

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=build /app/gateway ./gateway/
COPY --from=build /app/backend ./backend/
COPY start.sh ./
RUN chmod +x ./start.sh
EXPOSE 8080
ENTRYPOINT ["./start.sh"]
