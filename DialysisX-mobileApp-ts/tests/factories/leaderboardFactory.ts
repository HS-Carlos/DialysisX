import {LeaderboardEntry} from '../../src/models/LeaderboardResult';

export function makeLeaderboardEntry(overrides: Partial<LeaderboardEntry> = {}): LeaderboardEntry {
  return {
    userId: 'user-1',
    username: 'testuser',
    totalKilometers: 10,
    sessionsPlayed: 2,
    ...overrides,
  };
}
