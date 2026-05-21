import {GameVideo} from '../../src/models/GameVideo';
import {LobbyGame} from '../../src/models/LobbyGame';

export function makeLobby(overrides: Partial<LobbyGame> = {}): LobbyGame {
  return {
    id: 1,
    videoId: 'video-1',
    ownerUserId: 'user-1',
    userIds: ['user-1'],
    state: 'waiting',
    userTimestamps: {},
    userSpeeds: {},
    videoLength: 1800,
    createdAt: '2026-05-20T10:00:00Z',
    ...overrides,
  };
}

export function makeVideo(overrides: Partial<GameVideo> = {}): GameVideo {
  return {
    id: 'video-1',
    routeName: 'Demo Route',
    city: 'Copenhagen',
    playbackId: 'playback-1',
    thumbnail: 'https://example.com/thumb.jpg',
    duration: 1800,
    ...overrides,
  };
}
