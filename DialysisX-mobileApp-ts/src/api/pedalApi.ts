import { AppError } from './models/AppError';
import { Result } from './models/Result';
import { PedalInput } from '../models/PedalInput';
import {authenticatedApiClient} from "./apiClient/apiClients";

export function sendPedalInput(input: PedalInput): Promise<Result<void, AppError>> {
    return authenticatedApiClient.postEmpty<PedalInput>('/api/pedals', input);
}
