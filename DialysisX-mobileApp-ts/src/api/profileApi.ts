import {AppError} from './models/AppError';
import {Result} from './models/Result';
import {Profile, UpdateProfileRequest, UpdateProfileResponse} from '../models/Profile';
import {authenticatedApiClient} from './apiClient/apiClients';

export function getProfile(): Promise<Result<Profile, AppError>> {
    return authenticatedApiClient.getJson<Profile>('/api/Profile');
}

export function updateProfile(request: UpdateProfileRequest): Promise<Result<UpdateProfileResponse, AppError>> {
    return authenticatedApiClient.patchJson<UpdateProfileRequest, UpdateProfileResponse>('/api/Profile/update', request);
}
