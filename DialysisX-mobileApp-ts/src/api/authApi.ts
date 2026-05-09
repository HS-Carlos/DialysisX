import { AppError } from './models/AppError';
import { Result } from './models/Result';
import {AuthRequest, RegisterRequest} from "../models/auth/AuthRequest";
import {LoginResponse} from "../models/auth/LoginResponse";
import {MessageResponse} from "../models/auth/MessageResponse";
import {QrAuthRequest} from "../models/auth/QrAuthRequest";
import {QrSessionResponse} from "../models/auth/QrSessionResponse";
import {QrStatusResponse} from "../models/auth/QrStatusResponse";
import {RefreshTokenRequest} from "../models/auth/RefreshTokenRequest";
import {RefreshTokenResponse} from "../models/auth/RefreshTokenResponse";
import {apiClient, authenticatedApiClient} from "./apiClient/apiClients";

type WebSessionStatusResponse = {
    isAuthenticated: boolean;
};

export function login(request: AuthRequest): Promise<Result<LoginResponse, AppError>> {
    return apiClient.postJson<AuthRequest, LoginResponse>('/api/Auth/login', request);
}

export function signup(request: RegisterRequest): Promise<Result<MessageResponse, AppError>> {
    return apiClient.postJson<RegisterRequest, MessageResponse>('/api/Auth/signup', request);
}

export function refreshToken(request: RefreshTokenRequest): Promise<Result<RefreshTokenResponse, AppError>> {
    return apiClient.postJson<RefreshTokenRequest, RefreshTokenResponse>('/api/Auth/refresh', request);
}

export function createQrSession(): Promise<Result<QrSessionResponse, AppError>> {
    return apiClient.postNoBody<QrSessionResponse>('/api/Auth/qr-session');
}

export function qrAuthenticate(request: QrAuthRequest): Promise<Result<MessageResponse, AppError>> {
    return authenticatedApiClient.postJson<QrAuthRequest, MessageResponse>('/api/Auth/qr-authenticate', request);
}

export function getQrStatus(token: string): Promise<Result<QrStatusResponse, AppError>> {
    return apiClient.getJson<QrStatusResponse>(`/api/Auth/qr-status/${encodeURIComponent(token)}`);
}

export function getWebSessionStatus(): Promise<Result<WebSessionStatusResponse, AppError>> {
    return authenticatedApiClient.getJson<WebSessionStatusResponse>('/api/Auth/web-session-status');
}
