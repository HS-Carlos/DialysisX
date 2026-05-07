export type NavigationParamList = {
    Login: undefined;
    Library: { username?: string } | undefined;
    Profile: undefined;
    LiveResults: undefined;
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
    } | undefined;
};
