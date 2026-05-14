export type NavigationParamList = {
    Login: undefined;
    Signup: undefined;
    Library: undefined;
    Profile: undefined;
    LiveResults: { sessionId?: string } | undefined;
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
