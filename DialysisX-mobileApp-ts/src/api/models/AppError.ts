export type AppError = {
    type: 'validation' | 'network' | 'unauthenticated' | 'unauthorized' | 'notFound' | 'server' | 'parsing' | 'unknown';
    message: string;
    statusCode?: number;
    details?: unknown;
}