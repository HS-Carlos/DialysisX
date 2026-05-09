import {getProfile, updateProfile} from '../../api/profileApi';
import {UpdateProfileRequest} from '../../models/Profile';

export async function getProfileUseCase() {
    return await getProfile();
}

export async function updateProfileUseCase(request: UpdateProfileRequest) {
    return await updateProfile(request);
}
