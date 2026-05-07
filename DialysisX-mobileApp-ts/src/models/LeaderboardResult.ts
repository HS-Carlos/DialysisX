export type LiveResultEntry = {
    id?: string;
    leaderboardResultId?: string;
    userId: string;
    displayName?: string;
    position: number;
    speed: number;
    hasFinished: boolean;
    totalTime: number;
    rank: number;
};

export type LiveResults = {
    id?: string;
    sessionId: string;
    createdAt?: string;
    entries: LiveResultEntry[];
};
