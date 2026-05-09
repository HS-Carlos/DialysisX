import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {VideoRoute} from '../models/VideoRoute';
import {MessageResponse} from '../models/auth/MessageResponse';
import {authenticatedApiClient} from './apiClient/apiClients';

type SelectedRouteResponse = {
    videoId: string | null;
};

export function getRoutes(): Promise<Result<VideoRoute[], AppError>> {
    return authenticatedApiClient.getJson<VideoRoute[]>('/api/routes');
}

export function getRouteById(routeId: string): Promise<Result<VideoRoute, AppError>> {
    return authenticatedApiClient.getJson<VideoRoute>(`/api/routes/${encodeURIComponent(routeId)}`);
}

export function selectRoute(videoId: string): Promise<Result<MessageResponse, AppError>> {
    return authenticatedApiClient.postNoBody<MessageResponse>(`/api/routes/select/${encodeURIComponent(videoId)}`);
}

export function getSelectedRoute(): Promise<Result<SelectedRouteResponse, AppError>> {
    return authenticatedApiClient.getJson<SelectedRouteResponse>('/api/routes/selected');
}
