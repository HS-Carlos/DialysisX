import { apiConfig } from '../config/apiConfig';
import { AppError } from '../models/result/AppError';
import { Result } from '../models/result/Result';
import {AuthRequest} from "../models/auth/AuthRequest";
import {LoginResponse} from "../models/auth/LoginResponse";
import {MessageResponse} from "../models/auth/MessageResponse";
import {QrAuthRequest} from "../models/auth/QrAuthRequest";
import {QrSessionResponse} from "../models/auth/QrSessionResponse";
import {QrStatusResponse} from "../models/auth/QrStatusResponse";
import {getJson, postJson} from "./apiClient/apiClient";

const baseUrl = `${apiConfig.dialysisApiBaseUrl}/api/Auth`;

export function signup(request: AuthRequest): Promise<Result<MessageResponse, AppError>> {
    return postJson<AuthRequest, MessageResponse>(`${baseUrl}/signup`, request);
}

export function login(request: AuthRequest): Promise<Result<LoginResponse, AppError>> {
    return postJson<AuthRequest, LoginResponse>(`${baseUrl}/login`, request);
}

export function createQrSession(): Promise<Result<QrSessionResponse, AppError>> {
    return postJson<undefined, QrSessionResponse>(`${baseUrl}/qr-session`, undefined);
}

export function qrAuthenticate(request: QrAuthRequest): Promise<Result<MessageResponse, AppError>> {
    return postJson<QrAuthRequest, MessageResponse>(`${baseUrl}/qr-authenticate`, request);
}

export function getQrStatus(token: string): Promise<Result<QrStatusResponse, AppError>> {
    return getJson<QrStatusResponse>(`${baseUrl}/qr-status/${encodeURIComponent(token)}`);
}