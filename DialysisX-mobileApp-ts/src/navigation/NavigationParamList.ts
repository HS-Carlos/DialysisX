export type NavigationParamList = {
    Login: undefined;
    Library: { username?: string; accessToken?: string } | undefined;
    Profile: undefined;
    Leaderboard: undefined;
    Camera: undefined;
    GameControl: { gameId?: number; userId?: number } | undefined;
};
