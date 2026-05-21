import React from 'react';
import {fireEvent, render, screen, waitFor} from '@testing-library/react-native';
import {Navigator} from '../../src/navigation/Navigator';

jest.mock('../../src/useCases/auth/authUseCases', () => ({
  bootstrapSessionUseCase: jest.fn(),
}));

jest.mock('../../src/screens/LoginScreen', () => ({
  LoginScreen: ({onLoginSuccess, navigation}: {onLoginSuccess: (username: string) => void; navigation: {navigate: (screen: string) => void}}) => {
    const {Pressable, Text} = require('react-native');
    return (
      <>
        <Text>Login Mock</Text>
        <Pressable onPress={() => onLoginSuccess('testuser')}>
          <Text>Mock Login Success</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('Signup')}>
          <Text>Mock Signup Link</Text>
        </Pressable>
      </>
    );
  },
}));

jest.mock('../../src/screens/LibraryScreen', () => ({
  LibraryScreen: ({onLogoutSuccess}: {onLogoutSuccess: () => void}) => {
    const {Pressable, Text} = require('react-native');
    return (
      <>
        <Text>Library Mock</Text>
        <Pressable onPress={onLogoutSuccess}>
          <Text>Mock Logout</Text>
        </Pressable>
      </>
    );
  },
}));

jest.mock('../../src/screens/signupScreen', () => ({
  SignUpScreen: () => {
    const {Text} = require('react-native');
    return <Text>Signup Mock</Text>;
  },
}));

jest.mock('../../src/screens/CameraScreen', () => ({
  CameraScreen: () => {
    const {Text} = require('react-native');
    return <Text>Camera Mock</Text>;
  },
}));

jest.mock('../../src/screens/ProfileScreen', () => ({
  ProfileScreen: () => {
    const {Text} = require('react-native');
    return <Text>Profile Mock</Text>;
  },
}));

jest.mock('../../src/screens/LeaderboardScreen', () => ({
  LeaderboardScreen: () => {
    const {Text} = require('react-native');
    return <Text>Leaderboard Mock</Text>;
  },
}));

jest.mock('../../src/screens/LobbyScreen', () => ({
  LobbyScreen: () => {
    const {Text} = require('react-native');
    return <Text>Lobby Mock</Text>;
  },
}));

jest.mock('../../src/screens/GameControlScreen', () => ({
  GameControlScreen: () => {
    const {Text} = require('react-native');
    return <Text>Game Mock</Text>;
  },
}));

const authUseCases = jest.requireMock('../../src/useCases/auth/authUseCases');

describe('Navigator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading state while restoring session', () => {
    authUseCases.bootstrapSessionUseCase.mockReturnValue(new Promise(() => undefined));

    render(<Navigator />);

    expect(screen.getByText('Restoring session...')).toBeTruthy();
  });

  it('shows login stack when unauthenticated', async () => {
    authUseCases.bootstrapSessionUseCase.mockResolvedValue({isAuthenticated: false});

    render(<Navigator />);

    expect(await screen.findByText('Login Mock')).toBeTruthy();
  });

  it('shows library stack when authenticated bootstrap succeeds', async () => {
    authUseCases.bootstrapSessionUseCase.mockResolvedValue({isAuthenticated: true, username: 'testuser'});

    render(<Navigator />);

    expect(await screen.findByText('Library Mock')).toBeTruthy();
    expect(screen.queryByText('Login Mock')).toBeNull();
  });

  it('switches from login to library after login success callback', async () => {
    authUseCases.bootstrapSessionUseCase.mockResolvedValue({isAuthenticated: false});

    render(<Navigator />);

    fireEvent.press(await screen.findByText('Mock Login Success'));

    expect(await screen.findByText('Library Mock')).toBeTruthy();
  });

  it('switches back to login after logout callback', async () => {
    authUseCases.bootstrapSessionUseCase.mockResolvedValue({isAuthenticated: true, username: 'testuser'});

    render(<Navigator />);

    fireEvent.press(await screen.findByText('Mock Logout'));

    await waitFor(() => expect(screen.getByText('Login Mock')).toBeTruthy());
  });

  it('navigates from login to signup screen', async () => {
    authUseCases.bootstrapSessionUseCase.mockResolvedValue({isAuthenticated: false});

    render(<Navigator />);

    fireEvent.press(await screen.findByText('Mock Signup Link'));

    expect(await screen.findByText('Signup Mock')).toBeTruthy();
  });
});
