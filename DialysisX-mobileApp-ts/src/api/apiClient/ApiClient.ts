import {AppError} from '../models/AppError';
import {failure, Result, success} from '../models/Result';
import {mapHttpError} from './mapHttpError';

export class ApiClient {
    constructor(private readonly baseUrl: string) {}

    public async getJson<TResponse>(path: string, accessToken?: string): Promise<Result<TResponse, AppError>> {
        try {
            const response = await fetch(`${this.baseUrl}${path}`, {
                method: 'GET',
                headers: this.createHeaders(false, accessToken),
            });

            return await this.handleJsonResponse<TResponse>(response);
        }
        catch (e) {
            return this.createNetworkError(e);
        }
    }

    public async postJson<TRequest, TResponse>(path: string, body: TRequest, accessToken?: string): Promise<Result<TResponse, AppError>> {
        try {
            const response = await fetch(`${this.baseUrl}${path}`, {
                method: 'POST',
                headers: this.createHeaders(true, accessToken),
                body: JSON.stringify(body),
            });

            return await this.handleJsonResponse<TResponse>(response);
        }
        catch (e) {
            return this.createNetworkError(e);
        }
    }

    public async patchJson<TRequest, TResponse>(path: string, body: TRequest, accessToken?: string): Promise<Result<TResponse, AppError>> {
        try {
            const response = await fetch(`${this.baseUrl}${path}`, {
                method: 'PATCH',
                headers: this.createHeaders(true, accessToken),
                body: JSON.stringify(body),
            });

            return await this.handleJsonResponse<TResponse>(response);
        }
        catch (e) {
            return this.createNetworkError(e);
        }
    }

    public async postEmpty<TRequest>(path: string, body: TRequest, accessToken?: string): Promise<Result<void, AppError>> {
        try {
            const response = await fetch(`${this.baseUrl}${path}`, {
                method: 'POST',
                headers: this.createHeaders(true, accessToken),
                body: JSON.stringify(body),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                return failure(mapHttpError(response.status, data?.message, data));
            }

            return success(undefined);
        }
        catch (e) {
            return this.createNetworkError(e);
        }
    }

    public async postNoBody<TResponse>(path: string, accessToken?: string): Promise<Result<TResponse, AppError>> {
        try {
            const response = await fetch(`${this.baseUrl}${path}`, {
                method: 'POST',
                headers: this.createHeaders(false, accessToken),
            });

            return await this.handleJsonResponse<TResponse>(response);
        }
        catch (e) {
            return this.createNetworkError(e);
        }
    }

    private async handleJsonResponse<TResponse>(response: Response): Promise<Result<TResponse, AppError>> {
        const text = await response.text().catch(() => '');
        let data: unknown = null;
        try { data = text ? JSON.parse(text) : null; } catch { /* plain text body */ }

        if (!response.ok) {
            const msg = (data as Record<string, unknown> | null)?.message as string | undefined
                ?? (typeof data === 'string' ? data : null)
                ?? text
                ?? undefined;
            return failure(mapHttpError(response.status, msg, data));
        }

        return success(data as TResponse);
    }

    private createHeaders(hasJsonBody: boolean, accessToken?: string): HeadersInit {
        const headers: HeadersInit = {};

        if (hasJsonBody) {
            headers['Content-Type'] = 'application/json';
        }

        if (accessToken) {
            headers.Authorization = `Bearer ${accessToken}`;
        }

        return headers;
    }

    private createNetworkError(e: unknown): Result<never, AppError> {
        return failure({
            type: 'network',
            message: e instanceof Error ? e.message : 'Network error.',
        });
    }
}
