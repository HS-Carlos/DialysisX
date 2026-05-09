import {getProfile} from '../../api/profileApi';

export async function getProfileUseCase() {
    return await getProfile();
}
