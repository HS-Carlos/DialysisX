import {QrStatus} from "./QrStatus";

export type QrStatusResponse = {
    status: QrStatus;
    token: string | null;
    userId: string | null;
}