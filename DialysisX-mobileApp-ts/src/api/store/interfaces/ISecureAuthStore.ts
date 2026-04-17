export interface ISecureAuthStore {
    getRefreshTokenAsync(): Promise<string | null>;
    setRefreshTokenAsync(refreshToken: string): Promise<void>;
    clearRefreshTokenAsync(): Promise<void>;
    getUsernameAsync(): Promise<string | null>;
    setUsernameAsync(username: string): Promise<void>;
    clearUsernameAsync(): Promise<void>;
}