FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY ["DialysisX-backend/DialysisX-backend.csproj", "DialysisX-backend/"]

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