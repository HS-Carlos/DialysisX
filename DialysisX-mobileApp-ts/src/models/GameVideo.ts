export type GameVideo = {
    id: number;
    title: string;
    thumbnailUrl: string;
    url: string;
    length: number;
    distance: number;
};

export type CreateLobbyVideoRequest = {
    title: string;
    thumbnailUrl: string;
    url: string;
    length: number;
    distance: number;
};
