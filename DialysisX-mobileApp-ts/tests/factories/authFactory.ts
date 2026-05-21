import {AuthRequest, RegisterRequest} from '../../src/models/auth/AuthRequest';

export function makeAuthRequest(overrides: Partial<AuthRequest> = {}): AuthRequest {
  return {
    username: 'testuser',
    password: 'Password123',
    ...overrides,
  };
}

export function makeRegisterRequest(overrides: Partial<RegisterRequest> = {}): RegisterRequest {
  return {
    username: 'testuser',
    email: 'test@example.com',
    password: 'Password123',
    phoneNumber: '+4512345678',
    ...overrides,
  };
}

export function makeLoginResponse() {
  return {
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
  };
}
