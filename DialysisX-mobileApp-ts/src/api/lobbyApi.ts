import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {authenticatedGameApiClient, gameApiClient} from './apiClient/apiClients';
import {CreateLobbyRequest} from '../models/CreateLobbyRequest';
import {CreateLobbyVideoRequest, GameVideo} from '../models/GameVideo';
import {JoinLobbyRequest, LobbyGame, LobbyStartResponse} from '../models/LobbyGame';

const currentOwnerUserId = 1;

export function getLobbyVideos(): Promise<Result<GameVideo[], AppError>> {
    return gameApiClient.getJson<GameVideo[]>('/lobby/videos');
}

export function getLobbies(): Promise<Result<LobbyGame[], AppError>> {
    return gameApiClient.getJson<LobbyGame[]>('/lobby');
}

export function createLobby(videoId: number): Promise<Result<LobbyGame, AppError>> {
    const request: CreateLobbyRequest = {
        videoId,
        ownerUserId: currentOwnerUserId,
    };

    return createLobbyWithOwner(request);
}

export function createLobbyWithOwner(request: CreateLobbyRequest): Promise<Result<LobbyGame, AppError>> {
    return gameApiClient.postJson<CreateLobbyRequest, LobbyGame>('/lobby', request);
}

export function getLobbyById(lobbyId: number): Promise<Result<LobbyGame, AppError>> {
    return gameApiClient.getJson<LobbyGame>(`/lobby/${lobbyId}`);
}

export function joinLobby(request: JoinLobbyRequest): Promise<Result<LobbyGame, AppError>> {
    return gameApiClient.postJson<JoinLobbyRequest, LobbyGame>('/lobby/join', request);
}

export function createLobbyVideo(request: CreateLobbyVideoRequest): Promise<Result<GameVideo, AppError>> {
    return gameApiClient.postJson<CreateLobbyVideoRequest, GameVideo>('/lobby/videos', request);
}

export function startLobby(lobbyId: number): Promise<Result<LobbyStartResponse, AppError>> {
    return authenticatedGameApiClient.postNoBody<LobbyStartResponse>(`/lobby/${lobbyId}/start`);
}
