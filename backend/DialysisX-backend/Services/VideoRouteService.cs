using Data;
using Models;
using Microsoft.EntityFrameworkCore;

namespace Services;

public class VideoRouteService
{
    private readonly ApplicationDbContext _context;
    private readonly List<VideoRoute> _seedRoutes =
    [
        new VideoRoute
        {
            Id = "aarhus-route",
            RouteName = "Aarhus Ride",
            City = "Aarhus",
            PlaybackId = "aarhus-route",
            Thumbnail = null,
            Duration = 18
        },
        new VideoRoute
        {
            Id = "copenhagen-route",
            RouteName = "Copenhagen Ride",
            City = "Copenhagen",
            PlaybackId = "copenhagen-route",
            Thumbnail = null,
            Duration = 24
        },
        new VideoRoute
        {
            Id = "odense-route",
            RouteName = "Odense Ride",
            City = "Odense",
            PlaybackId = "odense-route",
            Thumbnail = null,
            Duration = 16
        }
    ];

    public VideoRouteService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<VideoRoute>> GetAllAsync()
    {
        var routes = await _context.VideoRoutes.AsNoTracking().ToListAsync();

        if (routes.Count > 0)
            return routes;

        _context.VideoRoutes.AddRange(_seedRoutes);
        await _context.SaveChangesAsync();

        return _seedRoutes;
    }

    public async Task<VideoRoute?> GetByIdAsync(string id)
    {
        var route = await _context.VideoRoutes.AsNoTracking().FirstOrDefaultAsync(v => v.Id == id);
        if (route != null)
            return route;

        return _seedRoutes.FirstOrDefault(v => v.Id == id);
    }
}
