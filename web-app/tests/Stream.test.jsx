import { render, screen, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Stream from "../src/pages/Stream";

// Mock React Router
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// Mock Mux Player
vi.mock('@mux/mux-player-react', () => ({
  default: (props) => <div data-testid="mux-player" data-speed={props.playbackRate} />
}));

// Mock SignalR connection and track registered events
let signalrHandlers = {};
const mockHubConnection = {
  start: vi.fn().mockResolvedValue(),
  on: vi.fn((eventName, callback) => {
    signalrHandlers[eventName] = callback; // Save callbacks to manually trigger them in tests
  }),
  invoke: vi.fn().mockResolvedValue(),
  stop: vi.fn(),
  state: 'Connected',
};

vi.mock('@microsoft/signalr', () => {
  class MockHubConnectionBuilder {
    withUrl() { return this; }
    withAutomaticReconnect() { return this; }
    build() { return mockHubConnection; }
  }

  return {
    HubConnectionBuilder: MockHubConnectionBuilder,
    HubConnectionState: { Connected: 'Connected' }
  };
});

describe('Stream Page', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    signalrHandlers = {};
    
    // Create a fake JWT token so getUserIdFromToken doesn't crash
    const fakeJwtPayload = btoa(JSON.stringify({ sub: 'user-123' }));
    sessionStorage.setItem('token', `header.${fakeJwtPayload}.sig`);
    sessionStorage.setItem('username', 'TestCyclist');
  });

  afterEach(() => {
    sessionStorage.clear();

    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('shows the "Waiting for Race" screen if no session is active', async () => {
    // Mock fetch to simulate no active session being found
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    render(<MemoryRouter><Stream /></MemoryRouter>);

    expect(screen.getByText(/Waiting for Race/i)).toBeInTheDocument();
    expect(screen.getByText(/Hold tight/i)).toBeInTheDocument();
  });

  it('renders the Mux player and UI when an active session is loaded', async () => {
    // Mock fetch to return a valid session
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        playbackId: 'test-mux-id',
        gameId: 'game-1',
        duration: 3600,
        distance: 20
      })
    }));

    render(<MemoryRouter><Stream /></MemoryRouter>);

    // Wait for the fetch to resolve and the player to mount
    await waitFor(() => {
      expect(screen.getByTestId('mux-player')).toBeInTheDocument();
    });

    // Check that the UI overlays loaded
    expect(screen.getByText('LEADER')).toBeInTheDocument();
    expect(screen.getByText('Current Speed')).toBeInTheDocument();
  });

  it('updates current speed when receiving SignalR "UpdatePlaybackSpeed" event', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ playbackId: 'id', gameId: 'g', duration: 3600, distance: 20 }) // Avg speed = 20
    }));

    render(<MemoryRouter><Stream /></MemoryRouter>);
    await waitFor(() => expect(screen.getByTestId('mux-player')).toBeInTheDocument());

    // Trigger the SignalR callback manually
    act(() => {
      // 1.5 playrate * 20 avg speed = 30.0 km/h
      signalrHandlers['UpdatePlaybackSpeed'](1.5); 
    });

    // Verify the UI updated the speed calculation
    expect(screen.getByText('30.0')).toBeInTheDocument();
  });

  it('displays the final standings overlay when the game finishes', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ playbackId: 'id', gameId: 'g', duration: 3600, distance: 20 })
    }));

    render(<MemoryRouter><Stream /></MemoryRouter>);
    await waitFor(() => expect(screen.getByTestId('mux-player')).toBeInTheDocument());

    expect(screen.queryByText(/RACE FINISHED/i)).not.toBeInTheDocument();

    act(() => {
      signalrHandlers['GameFinished']('g');
    });

    expect(screen.getByText(/RACE FINISHED/i)).toBeInTheDocument();
    expect(screen.getByText(/Final Standings/i)).toBeInTheDocument();
  });

  it('auto-kicks the user to login when the countdown ends', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ playbackId: 'id', gameId: 'g', duration: 3600, distance: 20 })
    }));

    render(<MemoryRouter><Stream /></MemoryRouter>);
    
    // Wait for the component to finish its initial fetch and render
    await waitFor(() => expect(screen.getByTestId('mux-player')).toBeInTheDocument());

    // turn on fake timers, right before the countdown logic starts
    vi.useFakeTimers({ shouldAdvanceTime: true }); 

    // Finish the game to start the 10s countdown
    act(() => {
      signalrHandlers['GameFinished']('g');
    });
    
    expect(screen.getByText(/Closing lobby in 10 seconds/i)).toBeInTheDocument();

    // Step through the 10 seconds to allow React to re-render in between:
    for (let i = 0; i < 11; i++) {
        await act(async () => {
            vi.advanceTimersByTime(1000);
        });
    }

    // Verify navigating to login and session storage clearing happened
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/login');
      expect(sessionStorage.getItem('token')).toBeNull();
    });
  });
});