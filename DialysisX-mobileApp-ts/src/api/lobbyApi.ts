import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {authenticatedGameApiClient, memoryStore} from './apiClient/apiClients';
import {CreateLobbyRequest} from '../models/CreateLobbyRequest';
import {CreateLobbyVideoRequest, GameVideo} from '../models/GameVideo';
import {JoinLobbyRequest, LobbyGame, LobbyStartResponse} from '../models/LobbyGame';

function getUserIdFromToken(): string {
    const token = memoryStore.getAccessToken();
    if (!token) return '';
    try {
        const tokenPayload = token.split('.')[1];
        if (!tokenPayload) return '';

        const base64 = tokenPayload.replace(/-/g, '+').replace(/_/g, '/');
        const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
        const payload = JSON.parse(atob(base64 + pad));
        return payload.sub ?? '';
    } catch {
        return '';
    }
}

export function getLobbyVideos(): Promise<Result<GameVideo[], AppError>> {
    return authenticatedGameApiClient.getJson<GameVideo[]>('/lobby/videos');
}

export function getLobbies(): Promise<Result<LobbyGame[], AppError>> {
    return authenticatedGameApiClient.getJson<LobbyGame[]>('/lobby');
}

export function createLobby(videoId: string): Promise<Result<LobbyGame, AppError>> {
    const request: CreateLobbyRequest = {
        videoId,
        ownerUserId: getUserIdFromToken(),
    };

    return createLobbyWithOwner(request);
}

export function createLobbyWithOwner(request: CreateLobbyRequest): Promise<Result<LobbyGame, AppError>> {
    return authenticatedGameApiClient.postJson<CreateLobbyRequest, LobbyGame>('/lobby', request);
}

export function getLobbyById(lobbyId: number): Promise<Result<LobbyGame, AppError>> {
    return authenticatedGameApiClient.getJson<LobbyGame>(`/lobby/${lobbyId}`);
}

export function joinLobby(request: JoinLobbyRequest): Promise<Result<LobbyGame, AppError>> {
    return authenticatedGameApiClient.postJson<JoinLobbyRequest, LobbyGame>('/lobby/join', {
        ...request,
        userId: getUserIdFromToken(),
    });
}

export function createLobbyVideo(request: CreateLobbyVideoRequest): Promise<Result<GameVideo, AppError>> {
    return authenticatedGameApiClient.postJson<CreateLobbyVideoRequest, GameVideo>('/lobby/videos', request);
}

export function startLobby(lobbyId: number): Promise<Result<LobbyStartResponse, AppError>> {
    return authenticatedGameApiClient.postNoBody<LobbyStartResponse>(`/lobby/${lobbyId}/start`);
}

export function leaveLobby(lobbyId: number): Promise<Result<void, AppError>> {
    return authenticatedGameApiClient.postNoBody<void>(`/lobby/${lobbyId}/leave`);
}
