import {AppError} from "../../models/result/AppError";
import {failure, Result, success} from "../../models/result/Result";
import {mapHttpError} from "./mapHttpError";

export async function getJson<T>(url: string): Promise<Result<T, AppError>> {
    try {
        const response = await fetch(url);
        const data = await response.json().catch(() => null);
        if (!response.ok) {
            return failure(mapHttpError(response.status, data?.message, data));
        }
        return success(data);
    }
    catch (e) {
        const error: AppError = {
            type: 'network',
            message: e instanceof Error ? e.message : 'Network error.',
        }
        return failure(error);
    }
}

export async function postJson<TRequest, TResponse>(url: string, body: TRequest): Promise<Result<TResponse, AppError>> {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            return failure(mapHttpError(response.status, data?.message, data));
        }

        return success(data as TResponse);
    }
    catch (e) {
        const error: AppError = {
            type: 'network',
            message: e instanceof Error ? e.message : 'Network error.',
        }
        return failure(error);
    }
}

export async function postEmpty<TRequest>(url: string, body?: TRequest): Promise<Result<void, AppError>> {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            return failure(mapHttpError(response.status, data?.message, data));
        }

        return success(undefined);
    }
    catch (e) {
        const error: AppError = {
            type: 'network',
            message: e instanceof Error ? e.message : 'Network error.',
        }
        return failure(error);
    }
}