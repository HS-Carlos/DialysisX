import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {LeaderboardEntry} from '../models/LeaderboardResult';
import {authenticatedApiClient} from './apiClient/apiClients';

export function getLeaderboard(): Promise<Result<LeaderboardEntry[], AppError>> {
    return authenticatedApiClient.getJson<LeaderboardEntry[]>('/leaderboard');
}
