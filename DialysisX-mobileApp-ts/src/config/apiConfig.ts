const devMachineHost = '192.168.1.244';

const defaultDialysisApiBaseUrl = `http://${devMachineHost}:5218`;

const defaultGameApiBaseUrl = `http://${devMachineHost}:5151`;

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
