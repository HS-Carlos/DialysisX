export type Profile = {
    username: string;
    email: string;
    phoneNumber: string;
    totalKilometers: number;
    sessionsPlayed: number;
};

export type UpdateProfileRequest = {
    email?: string;
    phoneNumber?: string;
};

export type UpdateProfileResponse = {
    message: string;
};
