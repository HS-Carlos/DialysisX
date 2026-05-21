export type NavigationParamList = {
    Login: undefined;
    Signup: undefined;
    Library: undefined;
    Profile: undefined;
    Leaderboard: undefined;
    Camera: undefined;
    Lobby: {
        lobbyId?: number;
        sessionId?: string;
        title?: string;
        mode: 'created' | 'joined';
    };
    GameControl: {
        sessionId?: string;
        routeTitle?: string;
        gameId?: number;
    } | undefined;
};
