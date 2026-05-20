import {success} from '../../src/api/models/Result';
import {
  createLobbyUseCase,
  createLobbyVideoUseCase,
  createLobbyWithOwnerUseCase,
  getLobbiesUseCase,
  getLobbyByIdUseCase,
  getLobbyVideosUseCase,
  joinLobbyUseCase,
  startLobbyUseCase,
} from '../../src/useCases/lobby/lobbyUseCases';
import {makeLobby, makeVideo} from '../factories/lobbyFactory';

jest.mock('../../src/api/lobbyApi', () => ({
  getLobbies: jest.fn(),
  getLobbyById: jest.fn(),
  createLobby: jest.fn(),
  createLobbyWithOwner: jest.fn(),
  joinLobby: jest.fn(),
  getLobbyVideos: jest.fn(),
  createLobbyVideo: jest.fn(),
  startLobby: jest.fn(),
}));

const lobbyApi = jest.requireMock('../../src/api/lobbyApi');

describe('lobby use cases', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('getLobbiesUseCase delegates to getLobbies', async () => {
    lobbyApi.getLobbies.mockResolvedValue(success([makeLobby()]));

    const result = await getLobbiesUseCase();

    expect(lobbyApi.getLobbies).toHaveBeenCalled();
    expect(result.ok).toBe(true);
  });

  it('getLobbyByIdUseCase delegates lobby id', async () => {
    lobbyApi.getLobbyById.mockResolvedValue(success(makeLobby({id: 5})));

    await getLobbyByIdUseCase(5);

    expect(lobbyApi.getLobbyById).toHaveBeenCalledWith(5);
  });

  it('createLobbyUseCase delegates video id', async () => {
    lobbyApi.createLobby.mockResolvedValue(success(makeLobby()));

    await createLobbyUseCase('video-1');

    expect(lobbyApi.createLobby).toHaveBeenCalledWith('video-1');
  });

  it('createLobbyWithOwnerUseCase delegates request', async () => {
    const request = {videoId: 'video-1', ownerUserId: 'user-1'};
    lobbyApi.createLobbyWithOwner.mockResolvedValue(success(makeLobby()));

    await createLobbyWithOwnerUseCase(request);

    expect(lobbyApi.createLobbyWithOwner).toHaveBeenCalledWith(request);
  });

  it('joinLobbyUseCase delegates join request', async () => {
    const request = {gameId: 1, userId: 'user-1'};
    lobbyApi.joinLobby.mockResolvedValue(success(makeLobby()));

    await joinLobbyUseCase(request);

    expect(lobbyApi.joinLobby).toHaveBeenCalledWith(request);
  });

  it('getLobbyVideosUseCase delegates to getLobbyVideos', async () => {
    lobbyApi.getLobbyVideos.mockResolvedValue(success([makeVideo()]));

    await getLobbyVideosUseCase();

    expect(lobbyApi.getLobbyVideos).toHaveBeenCalled();
  });

  it('createLobbyVideoUseCase delegates video request', async () => {
    const request = {routeName: 'Route', thumbnail: 'thumb', playbackId: 'playback', duration: 120, city: 'City'};
    lobbyApi.createLobbyVideo.mockResolvedValue(success(makeVideo(request)));

    await createLobbyVideoUseCase(request);

    expect(lobbyApi.createLobbyVideo).toHaveBeenCalledWith(request);
  });

  it('startLobbyUseCase delegates lobby id', async () => {
    lobbyApi.startLobby.mockResolvedValue(success({
      gameHistoryId: 'history-1',
      lobbyId: 1,
      videoId: 'video-1',
      playerIds: ['user-1'],
      startedAt: '2026-05-20T10:00:00Z',
    }));

    await startLobbyUseCase(1);

    expect(lobbyApi.startLobby).toHaveBeenCalledWith(1);
  });
});
