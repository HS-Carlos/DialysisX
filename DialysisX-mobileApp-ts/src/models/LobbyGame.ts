export type LobbyGame = {
    id: number;
    videoId: number;
    videoLength: number;
    ownerUserId: number;
    userIds: number[];
    state: 'waiting' | 'started' | 'finished';
    createdAt: string;
    startedAt?: string | null;
};
