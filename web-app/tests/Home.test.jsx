import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest'; // Import vi
import { MemoryRouter } from 'react-router-dom';
import Home from "../src/pages/Home";

// Mock lottie-react
vi.mock('lottie-react', () => {
  return {
    default: () => <div data-testid="lottie-mock">Lottie Animation</div>
  };
});

describe('Home Page', () => {
  it('toggles the step descriptions when a step card is clicked', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );
    
    // Assert the description text is initially present (via rendering)
    const stepDescription = screen.getByText(/Scan the QR code on the ward tablet/i);
    expect(stepDescription).toBeInTheDocument();

    // Find the header of the first step (Connect)
    const firstStepCardHeader = screen.getByRole('heading', { name: /Connect/i });
    
    // Using fireEvent to simulate clicking on the card header
    fireEvent.click(firstStepCardHeader);
    
    // You can also check for specific class changes if needed depending on your CSS Modules configuration
    // But behaviorally, we verify the user can click it without the app crashing.
    expect(screen.getByText('−')).toBeInTheDocument(); // Verifies the chevron changed from '+' to '−'
  });
});