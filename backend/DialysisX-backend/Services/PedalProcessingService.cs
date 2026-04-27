using Models;

namespace Services;

public class PedalProcessingService
{
    private readonly GameStateService _gameState;

    //DI of the other service
    public PedalProcessingService(GameStateService gameState)
    {
        _gameState = gameState;
    }

    public void ProcessInput(PedalInput input)
    {
        //TODO: Enhance the input to speed logic this is just a provisional one
        float speed = input.Cadence * 0.5f;
        _gameState.UpdatePlayer(input.SessionId, input.UserId, speed, input.Timestamp);
    }
}