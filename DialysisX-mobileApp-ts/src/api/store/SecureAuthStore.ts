import {ISecureAuthStore} from "./interfaces/ISecureAuthStore";
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// expo-secure-store is native-only — fall back to localStorage on web
async function getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return localStorage.getItem(key);
    return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') { localStorage.setItem(key, value); return; }
    await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
    if (Platform.OS === 'web') { localStorage.removeItem(key); return; }
    await SecureStore.deleteItemAsync(key);
}

export class SecureAuthStore implements ISecureAuthStore {
    public static readonly REFRESH_TOKEN_KEY: string = 'auth.refreshToken';
    public static readonly USERNAME_KEY: string = 'auth.username';

    public async getRefreshTokenAsync(): Promise<string | null> {
        return getItem(SecureAuthStore.REFRESH_TOKEN_KEY);
    }
    public async setRefreshTokenAsync(refreshToken: string): Promise<void> {
        await setItem(SecureAuthStore.REFRESH_TOKEN_KEY, refreshToken);
    }
    public async clearRefreshTokenAsync(): Promise<void> {
        await deleteItem(SecureAuthStore.REFRESH_TOKEN_KEY);
    }
    public async getUsernameAsync(): Promise<string | null> {
        return getItem(SecureAuthStore.USERNAME_KEY);
    }
    public async setUsernameAsync(username: string): Promise<void> {
        await setItem(SecureAuthStore.USERNAME_KEY, username);
    }
    public async clearUsernameAsync(): Promise<void> {
        await deleteItem(SecureAuthStore.USERNAME_KEY);
    }
}