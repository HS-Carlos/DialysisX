import {AppError} from "../../models/result/AppError";

export function mapHttpError(status: number | 'FETCH_ERROR' | 'TIMEOUT_ERROR' | 'PARSING_ERROR', fallbackMessage?: string, errorDetails?: unknown): AppError {
    let errorType: AppError['type'];

    switch(status) {
        case 400:
            errorType = 'validation';
            break;
        case 401:
            errorType = 'unauthenticated';
            break;
        case 403:
            errorType = 'unauthorized';
            break;
        case 404:
            errorType = 'notFound';
            break;
        case 'FETCH_ERROR':
            errorType = 'network';
            break;
        case 'TIMEOUT_ERROR':
            errorType = 'network';
            break;
        case 'PARSING_ERROR':
            errorType = 'parsing';
            break;
        default:
            if (typeof status === 'number' && status >= 500 && status < 600) {
                errorType = 'server';
            }
            else {
                errorType = 'unknown';
            }
            break;
    }

    const error: AppError = {
        type: errorType,
        message: fallbackMessage ?? 'Something went wrong',
        statusCode: typeof status === 'number' ? status : undefined,
        details: errorDetails,
    }

    return error;
}