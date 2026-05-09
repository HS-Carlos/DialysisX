export type LobbyState = 0 | 1 | 2 | 'waiting' | 'started' | 'finished';

export type LobbyGame = {
    id: number;
    videoId: number;
    videoLength: number;
    ownerUserId: number;
    userIds: number[];
    state: LobbyState;
    userTimestamps?: Record<string, number>;
    userSpeeds?: Record<string, number>;
    userPositions?: Record<string, number>;
    createdAt: string;
    startedAt?: string | null;
};

export type JoinLobbyRequest = {
    gameId: number;
    userId: number;
};

export type LobbyStartResponse = {
    gameHistoryId: number;
    lobbyId: number;
    videoId: number;
    playerIds: number[];
    startedAt: string;
};
