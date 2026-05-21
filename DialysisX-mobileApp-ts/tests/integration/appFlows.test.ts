import {bootstrapSessionUseCase, loginUseCase} from '../../src/useCases/auth/authUseCases';
import {getLeaderboardUseCase} from '../../src/useCases/leaderboard/leaderboardUseCases';
import {createLobbyUseCase, joinLobbyUseCase} from '../../src/useCases/lobby/lobbyUseCases';
import {getProfileUseCase, updateProfileUseCase} from '../../src/useCases/profile/profileUseCases';
import {memoryStore, secureAuthStore} from '../../src/api/apiClient/apiClients';

function mockFetchResponse(status: number, body: unknown, ok = status >= 200 && status < 300) {
  return {
    ok,
    status,
    text: jest.fn(() => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body))),
    json: jest.fn(() => Promise.resolve(body)),
  } as unknown as Response;
}

function makeJwtWithSub(userId: string): string {
  const payload = btoa(JSON.stringify({sub: userId})).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `header.${payload}.signature`;
}

describe('integration flows', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    memoryStore.clearAccessToken();
    await secureAuthStore.clearUsernameAsync();
    await secureAuthStore.clearRefreshTokenAsync();
  });

  it('login flow stores access token, username and refresh token', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    }));

    const result = await loginUseCase({username: ' testuser ', password: 'Password123'});

    expect(result.ok).toBe(true);
    expect(memoryStore.getAccessToken()).toBe('access-token');
    expect(await secureAuthStore.getUsernameAsync()).toBe('testuser');
    expect(await secureAuthStore.getRefreshTokenAsync()).toBe('refresh-token');
  });

  it('bootstrap session refreshes token and authenticates user', async () => {
    await secureAuthStore.setUsernameAsync('testuser');
    await secureAuthStore.setRefreshTokenAsync('old-refresh');
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    }));

    const result = await bootstrapSessionUseCase();

    expect(result).toEqual({isAuthenticated: true, username: 'testuser'});
    expect(memoryStore.getAccessToken()).toBe('new-access');
    expect(await secureAuthStore.getRefreshTokenAsync()).toBe('new-refresh');
  });

  it('bootstrap session clears stored data when refresh is unauthorized', async () => {
    await secureAuthStore.setUsernameAsync('testuser');
    await secureAuthStore.setRefreshTokenAsync('old-refresh');
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(401, {message: 'Invalid refresh'}, false));

    const result = await bootstrapSessionUseCase();

    expect(result.isAuthenticated).toBe(false);
    expect(memoryStore.getAccessToken()).toBeNull();
    expect(await secureAuthStore.getUsernameAsync()).toBeNull();
    expect(await secureAuthStore.getRefreshTokenAsync()).toBeNull();
  });

  it('profile use case fetches authenticated profile through ApiClient', async () => {
    memoryStore.setAccessToken('access-token');
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {
      username: 'testuser',
      email: 'test@example.com',
      phoneNumber: '+4512345678',
      totalKilometers: 10,
      sessionsPlayed: 2,
    }));

    const result = await getProfileUseCase();

    expect(result.ok).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/Profile'), {
      method: 'GET',
      headers: {Authorization: 'Bearer access-token'},
    });
  });

  it('profile update flow sends PATCH with token and body', async () => {
    memoryStore.setAccessToken('access-token');
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {message: 'saved'}));

    const result = await updateProfileUseCase({email: 'new@example.com', phoneNumber: '+4511111111'});

    expect(result.ok).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/api/Profile/update'), {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json', Authorization: 'Bearer access-token'},
      body: JSON.stringify({email: 'new@example.com', phoneNumber: '+4511111111'}),
    });
  });

  it('create lobby flow decodes user id from JWT and sends ownerUserId', async () => {
    memoryStore.setAccessToken(makeJwtWithSub('user-123'));
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(201, {
      id: 1,
      videoId: 'video-1',
      ownerUserId: 'user-123',
      userIds: ['user-123'],
      state: 'waiting',
      videoLength: 1800,
      createdAt: '2026-05-20T10:00:00Z',
    }));

    const result = await createLobbyUseCase('video-1');

    expect(result.ok).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/lobby'), expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({videoId: 'video-1', ownerUserId: 'user-123'}),
    }));
  });

  it('join lobby flow overrides request user id with token user id', async () => {
    memoryStore.setAccessToken(makeJwtWithSub('token-user'));
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(201, {
      id: 1,
      videoId: 'video-1',
      ownerUserId: 'owner',
      userIds: ['owner', 'token-user'],
      state: 'waiting',
      videoLength: 1800,
      createdAt: '2026-05-20T10:00:00Z',
    }));

    const result = await joinLobbyUseCase({gameId: 1, userId: 'wrong-user'});

    expect(result.ok).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/lobby/join'), expect.objectContaining({
      body: JSON.stringify({gameId: 1, userId: 'token-user'}),
    }));
  });

  it('leaderboard flow returns global leaderboard rows', async () => {
    memoryStore.setAccessToken('access-token');
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, [
      {userId: '1', username: 'anna', totalKilometers: 20.3, sessionsPlayed: 3},
    ]));

    const result = await getLeaderboardUseCase();

    expect(result).toEqual({
      ok: true,
      value: [{userId: '1', username: 'anna', totalKilometers: 20.3, sessionsPlayed: 3}],
    });
  });
});
