import {refreshToken} from './authApi';
import {AppError} from './models/AppError';
import {memoryStore, secureAuthStore} from './apiClient/apiClients';

export type SessionBootstrapResult =
    | {
        isAuthenticated: true;
        username: string;
    }
    | {
        isAuthenticated: false;
        error?: AppError;
    };

function shouldClearStoredSession(error: AppError): boolean {
    return error.type === 'validation'
        || error.type === 'unauthenticated'
        || error.type === 'unauthorized'
        || error.type === 'notFound';
}

async function clearStoredSession(): Promise<void> {
    memoryStore.clearAccessToken();
    await secureAuthStore.clearUsernameAsync();
    await secureAuthStore.clearRefreshTokenAsync();
}

export async function bootstrapSession(): Promise<SessionBootstrapResult> {
    const [username, storedRefreshToken] = await Promise.all([
        secureAuthStore.getUsernameAsync(),
        secureAuthStore.getRefreshTokenAsync(),
    ]);

    if (!username || !storedRefreshToken) {
        await clearStoredSession();
        return {isAuthenticated: false};
    }

    const refreshResult = await refreshToken({
        username,
        refreshToken: storedRefreshToken,
    });

    if (!refreshResult.ok) {
        if (shouldClearStoredSession(refreshResult.error)) {
            await clearStoredSession();
        }

        return {
            isAuthenticated: false,
            error: refreshResult.error,
        };
    }

    memoryStore.setAccessToken(refreshResult.value.accessToken);
    await secureAuthStore.setRefreshTokenAsync(refreshResult.value.refreshToken);

    return {
        isAuthenticated: true,
        username,
    };
}
