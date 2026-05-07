import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {gameApiClient} from './apiClient/apiClients';
import {CreateLobbyRequest} from '../models/CreateLobbyRequest';
import {GameVideo} from '../models/GameVideo';
import {LobbyGame} from '../models/LobbyGame';

const currentOwnerUserId = 1;

export function getLobbyVideos(): Promise<Result<GameVideo[], AppError>> {
    return gameApiClient.getJson<GameVideo[]>('/lobby/videos');
}

export function createLobby(videoId: number): Promise<Result<LobbyGame, AppError>> {
    const request: CreateLobbyRequest = {
        videoId,
        ownerUserId: currentOwnerUserId,
    };

    return gameApiClient.postJson<CreateLobbyRequest, LobbyGame>('/lobby', request);
}

export function getLobbyById(lobbyId: number): Promise<Result<LobbyGame, AppError>> {
    return gameApiClient.getJson<LobbyGame>(`/lobby/${lobbyId}`);
}
