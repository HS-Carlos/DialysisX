import {Platform} from 'react-native';

const defaultDialysisApiBaseUrl = Platform.select({
    android: 'http://10.0.2.2:5132',
    default: 'http://localhost:5132',
}) ?? 'http://localhost:5132';

const defaultGameApiBaseUrl = Platform.select({
    android: 'http://10.0.2.2:5151',
    default: 'http://localhost:5151',
}) ?? 'http://localhost:5151';

function resolveBaseUrl(envValue: string | undefined, fallback: string): string {
    const trimmedValue = envValue?.trim();
    const baseUrl = trimmedValue && trimmedValue.length > 0 ? trimmedValue : fallback;

    return baseUrl.replace(/\/+$/, '');
}

export const apiConfig = {
    dialysisApiBaseUrl: resolveBaseUrl(
        process.env.EXPO_PUBLIC_DIALYSIS_API_BASE_URL,
        defaultDialysisApiBaseUrl
    ),
    gameApiBaseUrl: resolveBaseUrl(
        process.env.EXPO_PUBLIC_GAME_API_BASE_URL,
        defaultGameApiBaseUrl
    ),
};
