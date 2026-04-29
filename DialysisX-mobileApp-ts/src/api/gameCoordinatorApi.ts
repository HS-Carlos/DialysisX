import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {SpeedUpdateRequest} from '../models/SpeedUpdateRequest';
import {authenticatedApiClient} from './apiClient/apiClients';

export function updateSpeed(request: SpeedUpdateRequest): Promise<Result<void, AppError>> {
    return authenticatedApiClient.postEmpty<SpeedUpdateRequest>('/api/GameCoordinator/update-speed', request);
}
