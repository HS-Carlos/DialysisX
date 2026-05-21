import {ApiClient} from '../../src/api/apiClient/ApiClient';
import {AuthenticatedApiClient} from '../../src/api/apiClient/AuthenticatedApiClient';
import {MemoryStore} from '../../src/api/store/MemoryStore';
import {SecureAuthStore} from '../../src/api/store/SecureAuthStore';
import {failure, success} from '../../src/api/models/Result';

describe('AuthenticatedApiClient', () => {
  let apiClient: jest.Mocked<ApiClient>;
  let memoryStore: MemoryStore;
  let secureAuthStore: SecureAuthStore;

  beforeEach(() => {
    apiClient = {
      getJson: jest.fn(),
      postJson: jest.fn(),
      patchJson: jest.fn(),
      postEmpty: jest.fn(),
      postNoBody: jest.fn(),
    } as unknown as jest.Mocked<ApiClient>;
    memoryStore = new MemoryStore();
    secureAuthStore = new SecureAuthStore();
  });

  it('uses memory access token for authenticated GET', async () => {
    memoryStore.setAccessToken('access-token');
    apiClient.getJson.mockResolvedValue(success({ok: true}));
    const client = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore);

    await client.getJson('/api/Profile');

    expect(apiClient.getJson).toHaveBeenCalledWith('/api/Profile', 'access-token');
  });

  it('refreshes token when no access token exists', async () => {
    await secureAuthStore.setUsernameAsync('testuser');
    await secureAuthStore.setRefreshTokenAsync('refresh-token');
    apiClient.postJson.mockResolvedValue(success({accessToken: 'new-access', refreshToken: 'new-refresh'}));
    apiClient.getJson.mockResolvedValue(success({username: 'testuser'}));
    const client = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore);

    const result = await client.getJson('/api/Profile');

    expect(result.ok).toBe(true);
    expect(apiClient.postJson).toHaveBeenCalledWith('/api/Auth/refresh', {
      username: 'testuser',
      refreshToken: 'refresh-token',
    });
    expect(apiClient.getJson).toHaveBeenCalledWith('/api/Profile', 'new-access');
    expect(memoryStore.getAccessToken()).toBe('new-access');
  });

  it('refreshes and retries after 401 response', async () => {
    memoryStore.setAccessToken('old-access');
    await secureAuthStore.setUsernameAsync('testuser');
    await secureAuthStore.setRefreshTokenAsync('refresh-token');
    apiClient.getJson
      .mockResolvedValueOnce(failure({type: 'unauthenticated', message: 'expired', statusCode: 401}))
      .mockResolvedValueOnce(success({username: 'testuser'}));
    apiClient.postJson.mockResolvedValue(success({accessToken: 'new-access', refreshToken: 'new-refresh'}));
    const client = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore);

    const result = await client.getJson('/api/Profile');

    expect(result.ok).toBe(true);
    expect(apiClient.getJson).toHaveBeenNthCalledWith(1, '/api/Profile', 'old-access');
    expect(apiClient.getJson).toHaveBeenNthCalledWith(2, '/api/Profile', 'new-access');
  });

  it('does not refresh for non-401 errors', async () => {
    memoryStore.setAccessToken('access-token');
    apiClient.getJson.mockResolvedValue(failure({type: 'server', message: 'down', statusCode: 500}));
    const client = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore);

    const result = await client.getJson('/api/Profile');

    expect(result.ok).toBe(false);
    expect(apiClient.postJson).not.toHaveBeenCalled();
  });

  it('clears session when refresh data is missing', async () => {
    memoryStore.setAccessToken('old-access');
    apiClient.getJson.mockResolvedValue(failure({type: 'unauthenticated', message: 'expired', statusCode: 401}));
    const client = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore);

    const result = await client.getJson('/api/Profile');

    expect(result.ok).toBe(false);
    expect(memoryStore.getAccessToken()).toBeNull();
    expect(await secureAuthStore.getUsernameAsync()).toBeNull();
    expect(await secureAuthStore.getRefreshTokenAsync()).toBeNull();
  });

  it('uses refreshed token for authenticated POST', async () => {
    await secureAuthStore.setUsernameAsync('testuser');
    await secureAuthStore.setRefreshTokenAsync('refresh-token');
    apiClient.postJson
      .mockResolvedValueOnce(success({accessToken: 'new-access', refreshToken: 'new-refresh'}))
      .mockResolvedValueOnce(success({id: 1}));
    const client = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore);

    await client.postJson('/lobby', {videoId: 'video-1'});

    expect(apiClient.postJson).toHaveBeenNthCalledWith(2, '/lobby', {videoId: 'video-1'}, 'new-access');
  });

  it('uses refreshed token for postNoBody', async () => {
    await secureAuthStore.setUsernameAsync('testuser');
    await secureAuthStore.setRefreshTokenAsync('refresh-token');
    apiClient.postJson.mockResolvedValue(success({accessToken: 'new-access', refreshToken: 'new-refresh'}));
    apiClient.postNoBody.mockResolvedValue(success({started: true}));
    const client = new AuthenticatedApiClient(apiClient, memoryStore, secureAuthStore);

    await client.postNoBody('/lobby/1/start');

    expect(apiClient.postNoBody).toHaveBeenCalledWith('/lobby/1/start', 'new-access');
  });
});
