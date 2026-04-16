import {ISecureAuthStore} from "./interfaces/ISecureAuthStore";
import * as SecureStore from 'expo-secure-store'

export class SecureAuthStore implements ISecureAuthStore {
    public static readonly REFRESH_TOKEN_KEY: string = 'auth.refreshToken';
    public static readonly USERNAME_KEY: string = 'auth.username';

    public async getRefreshTokenAsync(): Promise<string | null> {
        const token = await SecureStore.getItemAsync(SecureAuthStore.REFRESH_TOKEN_KEY);
        return token;
    }
    public async setRefreshTokenAsync(refreshToken: string): Promise<void> {
        await SecureStore.setItemAsync(SecureAuthStore.REFRESH_TOKEN_KEY, refreshToken);
    }
    public async clearRefreshTokenAsync(): Promise<void> {
        await SecureStore.deleteItemAsync(SecureAuthStore.REFRESH_TOKEN_KEY);
    }
    public async getUsernameAsync(): Promise<string | null> {
        const username = await SecureStore.getItemAsync(SecureAuthStore.USERNAME_KEY);
        return username;
    }
    public async setUsernameAsync(username: string): Promise<void> {
        await SecureStore.setItemAsync(SecureAuthStore.USERNAME_KEY, username);
    }
    public async clearUsernameAsync(): Promise<void> {
        await SecureStore.deleteItemAsync(SecureAuthStore.USERNAME_KEY);
    }
}