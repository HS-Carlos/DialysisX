import {getLeaderboard} from '../../api/leaderboardApi';

export async function getLeaderboardUseCase() {
    return await getLeaderboard();
}
