using MongoDB.Driver;
using Models;

namespace Services;

public class VideoRouteService
{
    private readonly IMongoCollection<VideoRoute> _videoRoutes;

    public VideoRouteService(IMongoDatabase database)
    {
        // Receives a connection to the db, obtains the collection "VideoRoutes" and stores all the documents in _videoRoutes
        _videoRoutes = database.GetCollection<VideoRoute>("VideoRoutes");
    }

    //This method returns all the metadata of the Routes (documents) in the db
    public async Task<List<VideoRoute>> GetAllAsync()
    {
        return await _videoRoutes.Find(_ => true).ToListAsync();
    }

    //This method return a single Route's metadata by specifying the Route's id
    public async Task<VideoRoute> GetByIdAsync(string id)
    {
        return await _videoRoutes.Find(v => v.Id == id).FirstOrDefaultAsync();
    }
}