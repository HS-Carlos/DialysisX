import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {LiveResults} from '../models/LeaderboardResult';
import {apiClient} from './apiClient/apiClients';

export function getLiveResults(sessionId: string): Promise<Result<LiveResults, AppError>> {
    return apiClient.getJson<LiveResults>(`/api/Leaderboard/${encodeURIComponent(sessionId)}`);
}

export function finalizeLiveResults(sessionId: string): Promise<Result<LiveResults, AppError>> {
    return apiClient.postNoBody<LiveResults>(`/api/Leaderboard/${encodeURIComponent(sessionId)}/finalize`);
}
