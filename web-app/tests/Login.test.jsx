import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Login from "../src/pages/Login";;

describe('Login Page', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('displays an error message when the backend fetch fails', async () => {
    // Mock the global fetch to simulate a network rejection/failure
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network Error')));

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    // Initial render shows a refresh button
    expect(screen.getByRole('button', { name: /Refresh QR/i })).toBeInTheDocument();
    
    // Wait for the error text to appear on the screen
    await waitFor(() => {
      const errorText = screen.getByText(/Could not connect to server. Make sure the backend is running./i);
      expect(errorText).toBeInTheDocument();
    });
  });

  it('successfully fetches and displays a QR code token', async () => {
    // Mock the fetch to return a valid JSON response with a token
    const mockToken = 'mocked-token-123';
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: mockToken }),
    }));

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    // Wait for the component to resolve the fetch and display dev token text
    await waitFor(() => {
      // Check the developer text since it easily renders the raw token
      expect(screen.getByText(`[dev] token: ${mockToken}`)).toBeInTheDocument();
    });
  });
});