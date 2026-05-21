import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {LiveResults} from '../models/LeaderboardResult';
import {authenticatedApiClient} from './apiClient/apiClients';

export function getLiveResults(sessionId: string): Promise<Result<LiveResults, AppError>> {
    return authenticatedApiClient.getJson<LiveResults>(`/api/Leaderboard/${encodeURIComponent(sessionId)}`);
}

export function finalizeLiveResults(sessionId: string): Promise<Result<LiveResults, AppError>> {
    return authenticatedApiClient.postNoBody<LiveResults>(`/api/Leaderboard/${encodeURIComponent(sessionId)}/finalize`);
}
