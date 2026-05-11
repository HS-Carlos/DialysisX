import {updateSpeed} from '../../api/gameCoordinatorApi';
import {sendPedalInput} from '../../api/pedalApi';
import {PedalInput} from '../../models/PedalInput';
import {SpeedUpdateRequest} from '../../models/SpeedUpdateRequest';

export async function sendPedalInputUseCase(input: PedalInput) {
    return await sendPedalInput(input);
}

export async function updateSpeedUseCase(request: SpeedUpdateRequest) {
    return await updateSpeed(request);
}
