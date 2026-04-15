import { apiConfig } from '../config/apiConfig';
import { AppError } from '../models/result/AppError';
import { Result } from '../models/result/Result';
import { PedalInput } from '../models/game/PedalInput';
import { postEmpty } from './apiClient/apiClient';

export function sendPedalInput(input: PedalInput): Promise<Result<void, AppError>> {
    return postEmpty<PedalInput>(`${apiConfig.dialysisApiBaseUrl}/api/pedals`, input);
}