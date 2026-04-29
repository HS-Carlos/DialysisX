export type NavigationParamList = {
    Login: undefined;
    Library: { username?: string } | undefined;
    Profile: undefined;
    Leaderboard: undefined;
    Camera: undefined;
    GameControl: {
        sessionId?: string;
        routeTitle?: string;
    } | undefined;
};
