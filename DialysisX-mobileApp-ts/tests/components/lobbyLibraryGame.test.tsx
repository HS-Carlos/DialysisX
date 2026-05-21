import React from 'react';
import {act, fireEvent, render, screen, waitFor} from '@testing-library/react-native';
import * as signalR from '@microsoft/signalr';
import {failure, success} from '../../src/api/models/Result';
import {memoryStore} from '../../src/api/apiClient/apiClients';
import {GameControlScreen} from '../../src/screens/GameControlScreen';
import {LibraryScreen} from '../../src/screens/LibraryScreen';
import {LobbyScreen} from '../../src/screens/LobbyScreen';
import {makeLobby, makeVideo} from '../factories/lobbyFactory';
import {createMockNavigation} from '../mocks/mockNavigation';

jest.mock('../../src/useCases/lobby/lobbyUseCases', () => ({
  getLobbiesUseCase: jest.fn(),
  getLobbyVideosUseCase: jest.fn(),
  joinLobbyUseCase: jest.fn(),
  getLobbyByIdUseCase: jest.fn(),
  startLobbyUseCase: jest.fn(),
  createLobbyUseCase: jest.fn(),
}));

jest.mock('../../src/useCases/auth/authUseCases', () => ({
  logoutUseCase: jest.fn(() => Promise.resolve()),
  getStoredUsernameUseCase: jest.fn(() => Promise.resolve('testuser')),
}));

const lobbyUseCases = jest.requireMock('../../src/useCases/lobby/lobbyUseCases');

describe('LibraryScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders active lobby with video data', async () => {
    lobbyUseCases.getLobbiesUseCase.mockResolvedValue(success([makeLobby()]));
    lobbyUseCases.getLobbyVideosUseCase.mockResolvedValue(success([makeVideo()]));

    render(<LibraryScreen navigation={createMockNavigation() as never} route={{} as never} onLogoutSuccess={jest.fn()} />);

    expect(await screen.findByText('Demo Route')).toBeTruthy();
    expect(screen.getByText('Copenhagen')).toBeTruthy();
    expect(screen.getByText('1/4')).toBeTruthy();
  });

  it('renders library empty state', async () => {
    lobbyUseCases.getLobbiesUseCase.mockResolvedValue(success([]));
    lobbyUseCases.getLobbyVideosUseCase.mockResolvedValue(success([]));

    render(<LibraryScreen navigation={createMockNavigation() as never} route={{} as never} onLogoutSuccess={jest.fn()} />);

    expect(await screen.findByText('No active lobbies available.')).toBeTruthy();
  });

  it('shows lobby loading error', async () => {
    lobbyUseCases.getLobbiesUseCase.mockResolvedValue(failure({type: 'server', message: 'Lobby failed'}));
    lobbyUseCases.getLobbyVideosUseCase.mockResolvedValue(success([]));

    render(<LibraryScreen navigation={createMockNavigation() as never} route={{} as never} onLogoutSuccess={jest.fn()} />);

    expect(await screen.findByText('Lobby failed')).toBeTruthy();
  });

  it('joins selected lobby and navigates to lobby screen', async () => {
    const navigation = createMockNavigation();
    lobbyUseCases.getLobbiesUseCase.mockResolvedValue(success([makeLobby()]));
    lobbyUseCases.getLobbyVideosUseCase.mockResolvedValue(success([makeVideo()]));
    lobbyUseCases.joinLobbyUseCase.mockResolvedValue(success(makeLobby({id: 1})));
    render(<LibraryScreen navigation={navigation as never} route={{} as never} onLogoutSuccess={jest.fn()} />);

    fireEvent.press(await screen.findByText('Demo Route'));
    fireEvent.press(await screen.findByText('Join'));

    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith('Lobby', {
      mode: 'joined',
      lobbyId: 1,
      sessionId: '1',
      title: 'Demo Route',
    }));
  });
});

describe('LobbyScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('loads lobby and shows player count', async () => {
    lobbyUseCases.getLobbyByIdUseCase.mockResolvedValue(success(makeLobby({userIds: ['one', 'two']})));

    render(<LobbyScreen navigation={createMockNavigation() as never} route={{params: {mode: 'created', lobbyId: 1, title: 'Demo Route'}} as never} />);

    expect(await screen.findByText('Players in the lobby: 2')).toBeTruthy();
  });

  it('starts lobby and navigates to game control', async () => {
    const navigation = createMockNavigation();
    lobbyUseCases.getLobbyByIdUseCase.mockResolvedValue(success(makeLobby()));
    lobbyUseCases.startLobbyUseCase.mockResolvedValue(success({
      gameHistoryId: 'history-1',
      lobbyId: 1,
      videoId: 'video-1',
      playerIds: ['user-1'],
      startedAt: '2026-05-20T10:00:00Z',
    }));
    render(<LobbyScreen navigation={navigation as never} route={{params: {mode: 'created', lobbyId: 1, title: 'Demo Route'}} as never} />);

    fireEvent.press(screen.getByText('Start Game'));

    await waitFor(() => expect(navigation.navigate).toHaveBeenCalledWith('GameControl', {
      sessionId: 'history-1',
      routeTitle: 'Demo Route',
      gameId: 1,
    }));
  });

  it('shows start error', async () => {
    lobbyUseCases.getLobbyByIdUseCase.mockResolvedValue(success(makeLobby()));
    lobbyUseCases.startLobbyUseCase.mockResolvedValue(failure({type: 'validation', message: 'Lobby is not waiting'}));
    render(<LobbyScreen navigation={createMockNavigation() as never} route={{params: {mode: 'created', lobbyId: 1, title: 'Demo Route'}} as never} />);

    fireEvent.press(screen.getByText('Start Game'));

    expect(await screen.findByText('Lobby is not waiting')).toBeTruthy();
  });
});

describe('GameControlScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    memoryStore.setAccessToken('access-token');
  });

  afterEach(() => {
    jest.useRealTimers();
    memoryStore.clearAccessToken();
  });

  it('connects to SignalR hub and joins game', async () => {
    render(<GameControlScreen navigation={createMockNavigation() as never} route={{params: {sessionId: 'history-1', gameId: 1, routeTitle: 'Demo Route'}} as never} />);

    expect(await screen.findByText('Connected')).toBeTruthy();
    await waitFor(() => expect((signalR as never as {__mockConnection: {start: jest.Mock}}).__mockConnection.start).toHaveBeenCalled());
    expect((signalR as never as {__mockConnection: {invoke: jest.Mock}}).__mockConnection.invoke).toHaveBeenCalledWith('JoinGame', 1, 'Patient', 'Patient', 'mobile');
  });

  it('sends normalized playback speed over SignalR interval', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    render(<GameControlScreen navigation={createMockNavigation() as never} route={{params: {sessionId: 'history-1', gameId: 1, routeTitle: 'Demo Route'}} as never} />);

    expect(await screen.findByText('Connected')).toBeTruthy();
    await waitFor(() => expect((signalR as never as {__mockConnection: {start: jest.Mock}}).__mockConnection.start).toHaveBeenCalled());
    act(() => {
      jest.advanceTimersByTime(2500);
    });

    expect((signalR as never as {__mockConnection: {invoke: jest.Mock}}).__mockConnection.invoke).toHaveBeenCalledWith('UpdatePlaybackSpeed', 1, 'testuser', 1, 'mobile');
  });

  it('stops connection before navigating back to library', async () => {
    const navigation = createMockNavigation();
    render(<GameControlScreen navigation={navigation as never} route={{params: {sessionId: 'history-1', gameId: 1, routeTitle: 'Demo Route'}} as never} />);

    expect(await screen.findByText('Connected')).toBeTruthy();
    fireEvent.press(screen.getByText('Back'));

    await waitFor(() => expect((signalR as never as {__mockConnection: {stop: jest.Mock}}).__mockConnection.stop).toHaveBeenCalled());
    expect(navigation.navigate).toHaveBeenCalledWith('Library');
  });
});
