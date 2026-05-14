export type LobbyState = 0 | 1 | 2 | 'waiting' | 'started' | 'finished';

export type LobbyGame = {
    id: number;
    videoId: string;
    videoLength: number;
    ownerUserId: string;
    userIds: string[];
    state: LobbyState;
    userTimestamps?: Record<string, number>;
    userSpeeds?: Record<string, number>;
    userPositions?: Record<string, number>;
    createdAt: string;
    startedAt?: string | null;
};

export type JoinLobbyRequest = {
    gameId: number;
    userId: string;
};

export type LobbyStartResponse = {
    gameHistoryId: string;
    lobbyId: number;
    videoId: string;
    playerIds: string[];
    startedAt: string;
};
