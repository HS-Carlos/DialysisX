import {ApiClient} from '../../src/api/apiClient/ApiClient';

function mockFetchResponse(status: number, body: unknown, ok = status >= 200 && status < 300) {
  return {
    ok,
    status,
    text: jest.fn(() => Promise.resolve(typeof body === 'string' ? body : JSON.stringify(body))),
    json: jest.fn(() => Promise.resolve(body)),
  } as unknown as Response;
}

describe('ApiClient', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('sends GET request to base url and path', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {name: 'ok'}));
    const client = new ApiClient('http://api.test');

    const result = await client.getJson<{name: string}>('/health');

    expect(result.ok).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith('http://api.test/health', {
      method: 'GET',
      headers: {},
    });
  });

  it('adds bearer token when access token is provided', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {name: 'ok'}));
    const client = new ApiClient('http://api.test');

    await client.getJson('/profile', 'access-token');

    expect(global.fetch).toHaveBeenCalledWith('http://api.test/profile', {
      method: 'GET',
      headers: {Authorization: 'Bearer access-token'},
    });
  });

  it('serializes POST JSON body and content type', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {id: 1}));
    const client = new ApiClient('http://api.test');

    await client.postJson('/login', {username: 'matej'}, 'token');

    expect(global.fetch).toHaveBeenCalledWith('http://api.test/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Authorization: 'Bearer token'},
      body: JSON.stringify({username: 'matej'}),
    });
  });

  it('serializes PATCH JSON body', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {message: 'saved'}));
    const client = new ApiClient('http://api.test');

    await client.patchJson('/profile', {email: 'new@example.com'});

    expect(global.fetch).toHaveBeenCalledWith('http://api.test/profile', {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email: 'new@example.com'}),
    });
  });

  it('returns parsed success value', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {id: 7}));
    const client = new ApiClient('http://api.test');

    const result = await client.getJson<{id: number}>('/item');

    expect(result).toEqual({ok: true, value: {id: 7}});
  });

  it('maps JSON error response message', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(400, {message: 'Bad input'}, false));
    const client = new ApiClient('http://api.test');

    const result = await client.getJson('/bad');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe('validation');
      expect(result.error.message).toBe('Bad input');
    }
  });

  it('maps plain text error response message', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(500, 'Server exploded', false));
    const client = new ApiClient('http://api.test');

    const result = await client.getJson('/bad');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe('server');
      expect(result.error.message).toBe('Server exploded');
    }
  });

  it('returns network error when fetch throws', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Network request failed'));
    const client = new ApiClient('http://api.test');

    const result = await client.getJson('/health');

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.type).toBe('network');
      expect(result.error.message).toBe('Network request failed');
    }
  });

  it('postEmpty returns success undefined for successful empty command', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 204,
      json: jest.fn(() => Promise.reject(new Error('no json'))),
    });
    const client = new ApiClient('http://api.test');

    const result = await client.postEmpty('/command', {id: 1});

    expect(result).toEqual({ok: true, value: undefined});
  });

  it('postNoBody sends POST without content type', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(mockFetchResponse(200, {token: 'qr'}));
    const client = new ApiClient('http://api.test');

    await client.postNoBody('/qr-session');

    expect(global.fetch).toHaveBeenCalledWith('http://api.test/qr-session', {
      method: 'POST',
      headers: {},
    });
  });
});
