import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {LeaderboardResult} from '../models/LeaderboardResult';
import {apiClient} from './apiClient/apiClients';

export function getLeaderboard(sessionId: string): Promise<Result<LeaderboardResult, AppError>> {
    return apiClient.getJson<LeaderboardResult>(`/api/Leaderboard/${encodeURIComponent(sessionId)}`);
}
