import { AppError } from './models/AppError';
import { Result } from './models/Result';
import {AuthRequest} from "../models/auth/AuthRequest";
import {LoginResponse} from "../models/auth/LoginResponse";
import {MessageResponse} from "../models/auth/MessageResponse";
import {QrAuthRequest} from "../models/auth/QrAuthRequest";
import {RefreshTokenRequest} from "../models/auth/RefreshTokenRequest";
import {RefreshTokenResponse} from "../models/auth/RefreshTokenResponse";
import {apiClient, authenticatedApiClient} from "./apiClient/apiClients";

type WebSessionStatusResponse = {
    isAuthenticated: boolean;
};

export function login(request: AuthRequest): Promise<Result<LoginResponse, AppError>> {
    return apiClient.postJson<AuthRequest, LoginResponse>('/api/Auth/login', request);
}

export function refreshToken(request: RefreshTokenRequest): Promise<Result<RefreshTokenResponse, AppError>> {
    return apiClient.postJson<RefreshTokenRequest, RefreshTokenResponse>('/api/Auth/refresh', request);
}

export function qrAuthenticate(request: QrAuthRequest): Promise<Result<MessageResponse, AppError>> {
    return authenticatedApiClient.postJson<QrAuthRequest, MessageResponse>('/api/Auth/qr-authenticate', request);
}

export function getWebSessionStatus(): Promise<Result<WebSessionStatusResponse, AppError>> {
    return authenticatedApiClient.getJson<WebSessionStatusResponse>('/api/Auth/web-session-status');
}
