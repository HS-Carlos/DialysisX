using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Services;

namespace Controllers;

[ApiController]
[Route("api/routes")]
[Authorize]
public class RoutesController : ControllerBase
{
    //Reference to the service that accesses mongodb
    private readonly VideoRouteService _service;

    // Inject dependencies in the constructor, ASP.NET creates the service automatically and injects it here
    public RoutesController(VideoRouteService service)
    {
        _service = service;
    }

    //Route to get all the videos' metadata in db
    [HttpGet]
    public async Task<IActionResult> GetRoutes()
    {
        var routes = await _service.GetAllAsync();
        return Ok(routes);
    }

    //Route to get a specific video using its id in the route, for example GET api/routes/12
    [HttpGet("{id}")]
    public async Task<IActionResult> GetRoute(string id)
    {
        var route = await _service.GetByIdAsync(id);

        if (route == null)
            return NotFound();

        return Ok(route);
    }
}