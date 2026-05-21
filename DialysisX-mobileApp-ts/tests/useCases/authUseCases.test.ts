import {failure, success} from '../../src/api/models/Result';
import {
  bootstrapSessionUseCase,
  createQrSessionUseCase,
  getQrStatusUseCase,
  getWebSessionStatusUseCase,
  loginUseCase,
  logoutUseCase,
  qrAuthenticateUseCase,
  refreshTokenUseCase,
  signupUseCase,
} from '../../src/useCases/auth/authUseCases';
import {makeAuthRequest, makeLoginResponse, makeRegisterRequest} from '../factories/authFactory';

jest.mock('../../src/api/authApi', () => ({
  signup: jest.fn(),
  login: jest.fn(),
  refreshToken: jest.fn(),
  createQrSession: jest.fn(),
  qrAuthenticate: jest.fn(),
  getQrStatus: jest.fn(),
  getWebSessionStatus: jest.fn(),
}));

jest.mock('../../src/api/bootstrapSession', () => ({
  bootstrapSession: jest.fn(),
}));

const mockAuthApi = jest.requireMock('../../src/api/authApi');
const mockBootstrap = jest.requireMock('../../src/api/bootstrapSession');

describe('auth use cases', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const {memoryStore} = require('../../src/api/apiClient/apiClients');
    memoryStore.clearAccessToken();
  });

  it('signupUseCase delegates to signup api', async () => {
    const request = makeRegisterRequest();
    mockAuthApi.signup.mockResolvedValue(success({message: 'created'}));

    const result = await signupUseCase(request);

    expect(mockAuthApi.signup).toHaveBeenCalledWith(request);
    expect(result.ok).toBe(true);
  });

  it('loginUseCase stores tokens and username on success', async () => {
    const request = makeAuthRequest({username: '  testuser  '});
    mockAuthApi.login.mockResolvedValue(success(makeLoginResponse()));
    const {memoryStore, secureAuthStore} = require('../../src/api/apiClient/apiClients');

    const result = await loginUseCase(request);

    expect(result.ok).toBe(true);
    expect(memoryStore.getAccessToken()).toBe('access-token');
    expect(await secureAuthStore.getUsernameAsync()).toBe('testuser');
    expect(await secureAuthStore.getRefreshTokenAsync()).toBe('refresh-token');
  });

  it('loginUseCase does not store tokens on failure', async () => {
    mockAuthApi.login.mockResolvedValue(failure({type: 'unauthenticated', message: 'bad login'}));
    const {memoryStore, secureAuthStore} = require('../../src/api/apiClient/apiClients');

    const result = await loginUseCase(makeAuthRequest());

    expect(result.ok).toBe(false);
    expect(memoryStore.getAccessToken()).toBeNull();
    expect(await secureAuthStore.getRefreshTokenAsync()).toBeNull();
  });

  it('logoutUseCase clears memory and secure auth state', async () => {
    const {memoryStore, secureAuthStore} = require('../../src/api/apiClient/apiClients');
    memoryStore.setAccessToken('access');
    await secureAuthStore.setUsernameAsync('testuser');
    await secureAuthStore.setRefreshTokenAsync('refresh');

    await logoutUseCase();

    expect(memoryStore.getAccessToken()).toBeNull();
    expect(await secureAuthStore.getUsernameAsync()).toBeNull();
    expect(await secureAuthStore.getRefreshTokenAsync()).toBeNull();
  });

  it('bootstrapSessionUseCase delegates to bootstrapSession', async () => {
    mockBootstrap.bootstrapSession.mockResolvedValue({isAuthenticated: true, username: 'testuser'});

    const result = await bootstrapSessionUseCase();

    expect(result).toEqual({isAuthenticated: true, username: 'testuser'});
  });

  it('refreshTokenUseCase delegates to refreshToken api', async () => {
    const request = {username: 'testuser', refreshToken: 'refresh'};
    mockAuthApi.refreshToken.mockResolvedValue(success({accessToken: 'new', refreshToken: 'new-refresh'}));

    await refreshTokenUseCase(request);

    expect(mockAuthApi.refreshToken).toHaveBeenCalledWith(request);
  });

  it('createQrSessionUseCase delegates to createQrSession api', async () => {
    mockAuthApi.createQrSession.mockResolvedValue(success({token: 'qr', expiresAt: 'date'}));

    await createQrSessionUseCase();

    expect(mockAuthApi.createQrSession).toHaveBeenCalled();
  });

  it('qrAuthenticateUseCase delegates scanned token', async () => {
    const request = {token: 'qr-token'};
    mockAuthApi.qrAuthenticate.mockResolvedValue(success({message: 'ok'}));

    await qrAuthenticateUseCase(request);

    expect(mockAuthApi.qrAuthenticate).toHaveBeenCalledWith(request);
  });

  it('getQrStatusUseCase delegates token', async () => {
    mockAuthApi.getQrStatus.mockResolvedValue(success({status: 'pending'}));

    await getQrStatusUseCase('qr-token');

    expect(mockAuthApi.getQrStatus).toHaveBeenCalledWith('qr-token');
  });

  it('getWebSessionStatusUseCase delegates to api', async () => {
    mockAuthApi.getWebSessionStatus.mockResolvedValue(success({isAuthenticated: true}));

    await getWebSessionStatusUseCase();

    expect(mockAuthApi.getWebSessionStatus).toHaveBeenCalled();
  });
});
