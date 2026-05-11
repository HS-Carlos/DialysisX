import {
    createQrSession,
    getQrStatus,
    getWebSessionStatus,
    login,
    qrAuthenticate,
    refreshToken,
    signup,
} from '../../api/authApi';
import {memoryStore, secureAuthStore} from '../../api/apiClient/apiClients';
import {bootstrapSession} from '../../api/bootstrapSession';
import {AuthRequest, RegisterRequest} from '../../models/auth/AuthRequest';
import {QrAuthRequest} from '../../models/auth/QrAuthRequest';
import {RefreshTokenRequest} from '../../models/auth/RefreshTokenRequest';

export async function signupUseCase(request: RegisterRequest) {
    return await signup(request);
}

export async function loginUseCase(request: AuthRequest) {
    const result = await login(request);

    if (result.ok) {
        memoryStore.setAccessToken(result.value.accessToken);
        await secureAuthStore.setUsernameAsync(request.username.trim());
        await secureAuthStore.setRefreshTokenAsync(result.value.refreshToken);
    }

    return result;
}

export async function bootstrapSessionUseCase() {
    return await bootstrapSession();
}

export async function refreshTokenUseCase(request: RefreshTokenRequest) {
    return await refreshToken(request);
}

export async function createQrSessionUseCase() {
    return await createQrSession();
}

export async function qrAuthenticateUseCase(request: QrAuthRequest) {
    return await qrAuthenticate(request);
}

export async function getQrStatusUseCase(token: string) {
    return await getQrStatus(token);
}

export async function getWebSessionStatusUseCase() {
    return await getWebSessionStatus();
}

export async function getStoredUsernameUseCase(): Promise<string | null> {
    return await secureAuthStore.getUsernameAsync();
}

export async function logoutUseCase(): Promise<void> {
    memoryStore.clearAccessToken();
    await secureAuthStore.clearUsernameAsync();
    await secureAuthStore.clearRefreshTokenAsync();
}
