import {Profile} from '../../src/models/Profile';

export function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    username: 'testuser',
    email: 'test@example.com',
    phoneNumber: '+4512345678',
    totalKilometers: 12.5,
    sessionsPlayed: 3,
    ...overrides,
  };
}
