import {failure, success} from '../../src/api/models/Result';
import {mapHttpError} from '../../src/api/apiClient/mapHttpError';
import {MemoryStore} from '../../src/api/store/MemoryStore';
import {SecureAuthStore} from '../../src/api/store/SecureAuthStore';
import {mapKmhToPlaybackSpeed} from '../../src/screens/GameControlScreen';

describe('Result helpers', () => {
  it('creates success result', () => {
    expect(success(123)).toEqual({ok: true, value: 123});
  });

  it('creates failure result', () => {
    expect(failure({message: 'bad'})).toEqual({ok: false, error: {message: 'bad'}});
  });
});

describe('mapHttpError', () => {
  it.each([
    [400, 'validation'],
    [401, 'unauthenticated'],
    [403, 'unauthorized'],
    [404, 'notFound'],
    [500, 'server'],
    [418, 'unknown'],
  ] as const)('maps %s to %s', (status, type) => {
    expect(mapHttpError(status, 'message').type).toBe(type);
  });

  it('uses validation errors from details', () => {
    const error = mapHttpError(400, undefined, {errors: {email: ['Email is invalid'], phone: ['Phone is invalid']}});

    expect(error.message).toBe('Email is invalid\nPhone is invalid');
  });

  it('uses detail before title fallback', () => {
    const error = mapHttpError(500, undefined, {title: 'Title', detail: 'Detail'});

    expect(error.message).toBe('Detail');
  });

  it('maps fetch error to network', () => {
    expect(mapHttpError('FETCH_ERROR').type).toBe('network');
  });
});

describe('stores and speed mapping', () => {
  it('stores and clears access token in memory', () => {
    const store = new MemoryStore();

    store.setAccessToken('access');
    expect(store.getAccessToken()).toBe('access');
    store.clearAccessToken();
    expect(store.getAccessToken()).toBeNull();
  });

  it('stores and clears secure auth data', async () => {
    const store = new SecureAuthStore();

    await store.setUsernameAsync('testuser');
    await store.setRefreshTokenAsync('refresh');
    expect(await store.getUsernameAsync()).toBe('testuser');
    expect(await store.getRefreshTokenAsync()).toBe('refresh');

    await store.clearUsernameAsync();
    await store.clearRefreshTokenAsync();
    expect(await store.getUsernameAsync()).toBeNull();
    expect(await store.getRefreshTokenAsync()).toBeNull();
  });

  it.each([
    [0, 0],
    [18, 0.9],
    [20, 1],
    [40, 2],
    [33.3, 1.66],
  ])('maps %s km/h to %s playback speed', (kmh, expected) => {
    expect(mapKmhToPlaybackSpeed(kmh)).toBe(expected);
  });
});
