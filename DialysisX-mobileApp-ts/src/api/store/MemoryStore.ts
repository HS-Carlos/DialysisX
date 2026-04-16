export class MemoryStore {
    private accessToken?: string;

    public getAccessToken(): string | null {
        return this.accessToken ? this.accessToken : null;
    }

    public setAccessToken(accessToken: string): void {
        this.accessToken = accessToken;
    }

    public clearAccessToken(): void {
        this.accessToken = undefined;
    }
}