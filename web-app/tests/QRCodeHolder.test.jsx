import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import QRCodeHolder from '../src/components/QRCodeHolder';

describe('QRCodeHolder Component', () => {

  it('renders a loading message when there is no token', () => {
    // Render component without a token prop
    render(<QRCodeHolder />);
    
    // Check if the loading div is there and the text is found
    const loadingBox = screen.getByLabelText('QR code loading');
    expect(loadingBox).toBeInTheDocument();
    expect(loadingBox).toHaveTextContent('Generating QR...');
  });

  it('renders the QR code SVG when a token is provided', () => {
    // Render component with a token string
    render(<QRCodeHolder token="TEST_TOKEN_123" />);
    
    // Check if the QR code container is present
    const qrContainer = screen.getByLabelText('QR code');
    expect(qrContainer).toBeInTheDocument();
    
    // Assert that the container no longer has the loading text
    expect(screen.queryByText('Generating QR...')).not.toBeInTheDocument();
  });
});