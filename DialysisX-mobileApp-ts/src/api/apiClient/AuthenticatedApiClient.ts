import {ApiClient} from './ApiClient';
import {AppError} from '../models/AppError';
import {failure, Result} from '../models/Result';
import {MemoryStore} from '../store/MemoryStore';
import {SecureAuthStore} from '../store/SecureAuthStore';
import {RefreshTokenRequest} from '../../models/auth/RefreshTokenRequest';
import {RefreshTokenResponse} from '../../models/auth/RefreshTokenResponse';

export class AuthenticatedApiClient {
    constructor(private readonly apiClient: ApiClient, private readonly memoryStore: MemoryStore, private readonly secureAuthStore: SecureAuthStore) {}

    public async getJson<TResponse>(path: string): Promise<Result<TResponse, AppError>> {
        return await this.withAuth<TResponse>((accessToken) =>
            this.apiClient.getJson<TResponse>(path, accessToken)
        );
    }

    public async postJson<TRequest, TResponse>(path: string, body: TRequest): Promise<Result<TResponse, AppError>> {
        return await this.withAuth<TResponse>((accessToken) =>
            this.apiClient.postJson<TRequest, TResponse>(path, body, accessToken)
        );
    }

    public async patchJson<TRequest, TResponse>(path: string, body: TRequest): Promise<Result<TResponse, AppError>> {
        return await this.withAuth<TResponse>((accessToken) =>
            this.apiClient.patchJson<TRequest, TResponse>(path, body, accessToken)
        );
    }

    public async postEmpty<TRequest>(path: string, body: TRequest): Promise<Result<void, AppError>> {
        return await this.withAuth<void>((accessToken) =>
            this.apiClient.postEmpty<TRequest>(path, body, accessToken)
        );
    }

    public async postNoBody<TResponse>(path: string): Promise<Result<TResponse, AppError>> {
        return await this.withAuth<TResponse>((accessToken) =>
            this.apiClient.postNoBody<TResponse>(path, accessToken)
        );
    }

    private async withAuth<TResponse>(request: (accessToken: string) => Promise<Result<TResponse, AppError>>): Promise<Result<TResponse, AppError>> {
        const currentAccessToken = this.memoryStore.getAccessToken();

        if (currentAccessToken) {
            const firstResult = await request(currentAccessToken);

            if (firstResult.ok || firstResult.error.statusCode !== 401) {
                return firstResult;
            }
        }

        const refreshResult = await this.refreshAccessToken();

        if (!refreshResult.ok) {
            this.memoryStore.clearAccessToken();
            await this.secureAuthStore.clearUsernameAsync();
            await this.secureAuthStore.clearRefreshTokenAsync();

            return failure({
                type: 'unauthenticated',
                message: 'Session expired. Please log in again.',
                statusCode: 401,
                details: refreshResult.error,
            });
        }

        this.memoryStore.setAccessToken(refreshResult.value.accessToken);
        await this.secureAuthStore.setRefreshTokenAsync(refreshResult.value.refreshToken);

        return await request(refreshResult.value.accessToken);
    }

    private async refreshAccessToken(): Promise<Result<RefreshTokenResponse, AppError>> {
        const username = await this.secureAuthStore.getUsernameAsync();
        const refreshToken = await this.secureAuthStore.getRefreshTokenAsync();

        if (!username || !refreshToken) {
            return failure({
                type: 'unauthenticated',
                message: 'User is not logged in.',
                statusCode: 401,
            });
        }

        const request: RefreshTokenRequest = {
            username,
            refreshToken,
        };

        return await this.apiClient.postJson<RefreshTokenRequest, RefreshTokenResponse>(
            '/api/Auth/refresh',
            request
        );
    }
}
