export type QrStatusResponse = {
    status: 'pending' | 'authenticated' | 'expired';
    token: string | null;
    username: string | null;
};
