using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Services;
using Models;

namespace Controllers;

[ApiController]
[Route("api/pedals")]
[Authorize]
public class PedalController : ControllerBase
{
    //Reference to the service that processes the pedal input (coming from the phone app)
    private readonly PedalProcessingService _service;

    // Inject dependencies in the constructor, ASP.NET creates the service automatically and injects it here
    public PedalController(PedalProcessingService service)
    {
        _service = service;
    }

    //Recieves the input as JSON and deserializes it as a PedalInput object returns HTTP 200 or 400
    [HttpPost]
    public IActionResult ReceiveInput([FromBody] PedalInput input)
    {
        if (input != null && !string.IsNullOrEmpty(input.UserId))
        {
            try
            {
                _service.ProcessInput(input);
                return Ok();
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Session not active." });
            }
        }
        return BadRequest();
    }
}
