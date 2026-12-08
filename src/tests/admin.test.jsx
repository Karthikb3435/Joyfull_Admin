import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import App from '../App';

describe('JOYFULL HITECH TRAVELS Admin Portal', () => {
  it('renders admin login guard when unauthenticated', () => {
    render(<App />);
    expect(screen.getByText(/Admin Portal Login/i)).toBeInTheDocument();
  });
});
