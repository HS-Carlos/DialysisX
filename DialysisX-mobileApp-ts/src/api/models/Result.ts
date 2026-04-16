export type Result<T,E> = { ok: true; value: T } | { ok: false; error: E };

export function success<T>(value: T): Result<T, never> {
    const result: Result<T, never> = {
        ok: true,
        value,
    };
    return result;
}

export function failure<E>(error: E): Result<never, E> {
    const result: Result<never, E> = {
        ok: false,
        error,
    };
    return result;
}