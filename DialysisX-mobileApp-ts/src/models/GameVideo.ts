export type GameVideo = {
    id: string;
    routeName: string;
    thumbnail: string;
    playbackId: string;
    duration: number;
    city: string;
};

export type CreateLobbyVideoRequest = {
    routeName: string;
    thumbnail: string;
    playbackId: string;
    duration: number;
    city: string;
};
