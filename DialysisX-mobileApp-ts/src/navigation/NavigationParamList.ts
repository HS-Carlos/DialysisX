export type NavigationParamList = {
    Login: undefined;
    Library: { username?: string; accessToken?: string } | undefined;
    Profile: undefined;
    Leaderboard: undefined;
    Camera: { username?: string; password?: string } | undefined;
    GameControl: { gameId?: number; userId?: number } | undefined;
};
