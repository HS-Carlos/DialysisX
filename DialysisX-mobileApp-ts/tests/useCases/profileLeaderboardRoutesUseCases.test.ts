import {success} from '../../src/api/models/Result';
import {getLeaderboardUseCase} from '../../src/useCases/leaderboard/leaderboardUseCases';
import {getProfileUseCase, updateProfileUseCase} from '../../src/useCases/profile/profileUseCases';
import {
  getRouteByIdUseCase,
  getRoutesUseCase,
  getSelectedRouteUseCase,
  selectRouteUseCase,
} from '../../src/useCases/routes/routeUseCases';
import {makeLeaderboardEntry} from '../factories/leaderboardFactory';
import {makeProfile} from '../factories/profileFactory';

jest.mock('../../src/api/profileApi', () => ({
  getProfile: jest.fn(),
  updateProfile: jest.fn(),
}));

jest.mock('../../src/api/leaderboardApi', () => ({
  getLeaderboard: jest.fn(),
}));

jest.mock('../../src/api/routesApi', () => ({
  getRoutes: jest.fn(),
  getRouteById: jest.fn(),
  selectRoute: jest.fn(),
  getSelectedRoute: jest.fn(),
}));

const profileApi = jest.requireMock('../../src/api/profileApi');
const leaderboardApi = jest.requireMock('../../src/api/leaderboardApi');
const routesApi = jest.requireMock('../../src/api/routesApi');

describe('profile, leaderboard and route use cases', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('getProfileUseCase delegates to api', async () => {
    profileApi.getProfile.mockResolvedValue(success(makeProfile()));

    await getProfileUseCase();

    expect(profileApi.getProfile).toHaveBeenCalled();
  });

  it('updateProfileUseCase delegates request', async () => {
    const request = {email: 'new@example.com', phoneNumber: '+4511111111'};
    profileApi.updateProfile.mockResolvedValue(success({message: 'saved'}));

    await updateProfileUseCase(request);

    expect(profileApi.updateProfile).toHaveBeenCalledWith(request);
  });

  it('getLeaderboardUseCase delegates to api', async () => {
    leaderboardApi.getLeaderboard.mockResolvedValue(success([makeLeaderboardEntry()]));

    await getLeaderboardUseCase();

    expect(leaderboardApi.getLeaderboard).toHaveBeenCalled();
  });

  it('getRoutesUseCase delegates to api', async () => {
    routesApi.getRoutes.mockResolvedValue(success([]));

    await getRoutesUseCase();

    expect(routesApi.getRoutes).toHaveBeenCalled();
  });

  it('getRouteByIdUseCase delegates id', async () => {
    routesApi.getRouteById.mockResolvedValue(success({id: 'route-1'}));

    await getRouteByIdUseCase('route-1');

    expect(routesApi.getRouteById).toHaveBeenCalledWith('route-1');
  });

  it('selectRouteUseCase delegates video id', async () => {
    routesApi.selectRoute.mockResolvedValue(success({message: 'selected'}));

    await selectRouteUseCase('video-1');

    expect(routesApi.selectRoute).toHaveBeenCalledWith('video-1');
  });

  it('getSelectedRouteUseCase delegates to api', async () => {
    routesApi.getSelectedRoute.mockResolvedValue(success({videoId: 'video-1'}));

    await getSelectedRouteUseCase();

    expect(routesApi.getSelectedRoute).toHaveBeenCalled();
  });
});
