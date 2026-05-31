import {
    createLobby,
    createLobbyVideo,
    createLobbyWithOwner,
    getLobbies,
    getLobbyById,
    getLobbyVideos,
    joinLobby,
    startLobby,
    leaveLobby
} from '../../api/lobbyApi';
import {CreateLobbyRequest} from '../../models/CreateLobbyRequest';
import {CreateLobbyVideoRequest} from '../../models/GameVideo';
import {JoinLobbyRequest} from '../../models/LobbyGame';

export async function getLobbiesUseCase() {
    return await getLobbies();
}

export async function getLobbyByIdUseCase(lobbyId: number) {
    return await getLobbyById(lobbyId);
}

export async function createLobbyUseCase(videoId: string) {
    return await createLobby(videoId);
}

export async function createLobbyWithOwnerUseCase(request: CreateLobbyRequest) {
    return await createLobbyWithOwner(request);
}

export async function joinLobbyUseCase(request: JoinLobbyRequest) {
    return await joinLobby(request);
}

export async function getLobbyVideosUseCase() {
    return await getLobbyVideos();
}

export async function createLobbyVideoUseCase(request: CreateLobbyVideoRequest) {
    return await createLobbyVideo(request);
}

export async function startLobbyUseCase(lobbyId: number) {
    return await startLobby(lobbyId);
}

export async function leaveLobbyUseCase(lobbyId: number) {
    return await leaveLobby(lobbyId);
}
