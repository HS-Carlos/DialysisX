import {finalizeLiveResults, getLiveResults} from '../../api/leaderboardApi';

export async function getLiveResultsUseCase(sessionId: string) {
    return await getLiveResults(sessionId);
}

export async function finalizeLiveResultsUseCase(sessionId: string) {
    return await finalizeLiveResults(sessionId);
}
