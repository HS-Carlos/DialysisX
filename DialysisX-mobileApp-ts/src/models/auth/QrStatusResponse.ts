import {QrStatus} from "./QrStatus";

export type QrStatusResponse = {
    status: QrStatus;
    token: string | null;
    username: string | null;
}