using MongoDB.Driver;
using Models;

namespace Services;

public class VideoRouteService
{
    private readonly IMongoCollection<VideoRoute>? _videoRoutes;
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

    public VideoRouteService()
    {
    }

    public VideoRouteService(IMongoDatabase database)
    {
        // Receives a connection to the db, obtains the collection "VideoRoutes" and stores all the documents in _videoRoutes
        _videoRoutes = database.GetCollection<VideoRoute>("VideoRoutes");
    }

    //This method returns all the metadata of the Routes (documents) in the db
    public async Task<List<VideoRoute>> GetAllAsync()
    {
        if (_videoRoutes == null)
            return _seedRoutes;

        return await _videoRoutes.Find(_ => true).ToListAsync();
    }

    //This method return a single Route's metadata by specifying the Route's id
    public async Task<VideoRoute?> GetByIdAsync(string id)
    {
        if (_videoRoutes == null)
            return _seedRoutes.FirstOrDefault(v => v.Id == id);

        return await _videoRoutes.Find(v => v.Id == id).FirstOrDefaultAsync();
    }
}
