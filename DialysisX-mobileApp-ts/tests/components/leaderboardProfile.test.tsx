import React from 'react';
import {fireEvent, render, screen, waitFor} from '@testing-library/react-native';
import {failure, success} from '../../src/api/models/Result';
import {LeaderboardScreen} from '../../src/screens/LeaderboardScreen';
import {ProfileScreen} from '../../src/screens/ProfileScreen';
import {makeLeaderboardEntry} from '../factories/leaderboardFactory';
import {makeProfile} from '../factories/profileFactory';
import {createMockNavigation} from '../mocks/mockNavigation';

jest.mock('../../src/useCases/leaderboard/leaderboardUseCases', () => ({
  getLeaderboardUseCase: jest.fn(),
}));

jest.mock('../../src/useCases/profile/profileUseCases', () => ({
  getProfileUseCase: jest.fn(),
  updateProfileUseCase: jest.fn(),
}));

const leaderboardUseCases = jest.requireMock('../../src/useCases/leaderboard/leaderboardUseCases');
const profileUseCases = jest.requireMock('../../src/useCases/profile/profileUseCases');

describe('LeaderboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders leaderboard entries', async () => {
    leaderboardUseCases.getLeaderboardUseCase.mockResolvedValue(success([
      makeLeaderboardEntry({username: 'anna', totalKilometers: 20.3, sessionsPlayed: 3}),
    ]));

    render(<LeaderboardScreen navigation={createMockNavigation() as never} route={{} as never} />);

    expect(await screen.findByText('anna')).toBeTruthy();
    expect(screen.getByText('20.3 km - 3 sessions')).toBeTruthy();
  });

  it('renders empty leaderboard state', async () => {
    leaderboardUseCases.getLeaderboardUseCase.mockResolvedValue(success([]));

    render(<LeaderboardScreen navigation={createMockNavigation() as never} route={{} as never} />);

    expect(await screen.findByText('No leaderboard results yet.')).toBeTruthy();
  });

  it('shows leaderboard error', async () => {
    leaderboardUseCases.getLeaderboardUseCase.mockResolvedValue(failure({type: 'server', message: 'Server down'}));

    render(<LeaderboardScreen navigation={createMockNavigation() as never} route={{} as never} />);

    expect(await screen.findByText('Server down')).toBeTruthy();
  });

  it('refreshes leaderboard when Refresh is pressed', async () => {
    leaderboardUseCases.getLeaderboardUseCase
      .mockResolvedValueOnce(success([]))
      .mockResolvedValueOnce(success([makeLeaderboardEntry({username: 'matej'})]));
    render(<LeaderboardScreen navigation={createMockNavigation() as never} route={{} as never} />);

    await screen.findByText('No leaderboard results yet.');
    fireEvent.press(screen.getByText('Refresh'));

    expect(await screen.findByText('matej')).toBeTruthy();
    expect(leaderboardUseCases.getLeaderboardUseCase).toHaveBeenCalledTimes(2);
  });
});

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads and renders profile data', async () => {
    profileUseCases.getProfileUseCase.mockResolvedValue(success(makeProfile()));

    render(<ProfileScreen navigation={createMockNavigation() as never} route={{} as never} />);

    expect(await screen.findByText('testuser')).toBeTruthy();
    expect(screen.getByDisplayValue('test@example.com')).toBeTruthy();
    expect(screen.getByText('12.5')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('shows load error', async () => {
    profileUseCases.getProfileUseCase.mockResolvedValue(failure({type: 'server', message: 'Profile failed'}));

    render(<ProfileScreen navigation={createMockNavigation() as never} route={{} as never} />);

    expect(await screen.findByText('Profile failed')).toBeTruthy();
  });

  it('validates email before saving', async () => {
    profileUseCases.getProfileUseCase.mockResolvedValue(success(makeProfile()));
    render(<ProfileScreen navigation={createMockNavigation() as never} route={{} as never} />);

    fireEvent.changeText(await screen.findByPlaceholderText('email@example.com'), 'bad-email');
    fireEvent.press(screen.getByText('Save'));

    expect(screen.getByText('Email must be valid.')).toBeTruthy();
    expect(profileUseCases.updateProfileUseCase).not.toHaveBeenCalled();
  });

  it('validates phone before saving', async () => {
    profileUseCases.getProfileUseCase.mockResolvedValue(success(makeProfile()));
    render(<ProfileScreen navigation={createMockNavigation() as never} route={{} as never} />);

    fireEvent.changeText(await screen.findByPlaceholderText('12345678'), '12');
    fireEvent.press(screen.getByText('Save'));

    expect(screen.getByText('Phone number must be valid.')).toBeTruthy();
  });

  it('updates profile and reloads saved values', async () => {
    profileUseCases.getProfileUseCase
      .mockResolvedValueOnce(success(makeProfile()))
      .mockResolvedValueOnce(success(makeProfile({email: 'new@example.com', phoneNumber: '+4511111111'})));
    profileUseCases.updateProfileUseCase.mockResolvedValue(success({message: 'saved'}));
    render(<ProfileScreen navigation={createMockNavigation() as never} route={{} as never} />);

    fireEvent.changeText(await screen.findByPlaceholderText('email@example.com'), 'new@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('12345678'), '11111111');
    fireEvent.press(screen.getByText('Save'));

    await waitFor(() => expect(profileUseCases.updateProfileUseCase).toHaveBeenCalledWith({
      email: 'new@example.com',
      phoneNumber: '+4511111111',
    }));
    expect(await screen.findByText('Profile saved.')).toBeTruthy();
  });

  it('shows update error', async () => {
    profileUseCases.getProfileUseCase.mockResolvedValue(success(makeProfile()));
    profileUseCases.updateProfileUseCase.mockResolvedValue(failure({type: 'validation', message: 'Email exists'}));
    render(<ProfileScreen navigation={createMockNavigation() as never} route={{} as never} />);

    fireEvent.changeText(await screen.findByPlaceholderText('email@example.com'), 'new@example.com');
    fireEvent.press(screen.getByText('Save'));

    expect(await screen.findByText('Email exists')).toBeTruthy();
  });
});
