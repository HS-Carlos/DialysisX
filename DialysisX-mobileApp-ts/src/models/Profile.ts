export type Profile = {
    username: string;
    email: string;
    phoneNumber: string;
    totalKilometers: number;
    sessionsPlayed: number;
};

export type UpdateProfileRequest = {
    phoneNumber: string;
};
