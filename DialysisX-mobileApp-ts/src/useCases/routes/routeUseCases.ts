import {getRouteById, getRoutes, getSelectedRoute, selectRoute} from '../../api/routesApi';

export async function getRoutesUseCase() {
    return await getRoutes();
}

export async function getRouteByIdUseCase(routeId: string) {
    return await getRouteById(routeId);
}

export async function selectRouteUseCase(videoId: string) {
    return await selectRoute(videoId);
}

export async function getSelectedRouteUseCase() {
    return await getSelectedRoute();
}
