import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import NotFound from "../src/pages/NotFound";

describe('NotFound Page', () => {
  it('renders the 404 message and a link back home', () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    );

    // Verify the heading is correct
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
    
    // Verify the link text and its destination
    const link = screen.getByRole('link', { name: /go back home/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/');
  });
});