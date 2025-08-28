import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useSession } from 'next-auth/react';
import Checkout from '@/components/payment/checkout';

// Mock dependencies
jest.mock('next-auth/react');

const mockUseSession = useSession as jest.Mock;

describe('Checkout Component with Midtrans', () => {
  const mockOnSuccess = jest.fn();
  const mockOnCancel = jest.fn();

  // Mock window.snap
  beforeAll(() => {
    global.window.snap = {
      pay: jest.fn(),
    };
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSession.mockReturnValue({
      data: { user: { name: 'Test User', email: 'test@example.com' } },
      status: 'authenticated',
    });
  });

  const defaultProps = {
    planId: 'premium',
    planName: 'Premium Plan',
    price: 100000,
    billing: 'monthly' as 'monthly' | 'yearly',
    onSuccess: mockOnSuccess,
    onCancel: mockOnCancel,
  };

  it('renders the order summary and payment button', () => {
    render(<Checkout {...defaultProps} />);
    expect(screen.getByText('Order Summary')).toBeInTheDocument();
    expect(screen.getByText('Premium Plan (monthly)')).toBeInTheDocument();
    expect(screen.getByText(/Pay Rp 100,000/i)).toBeInTheDocument();
  });

  it('initiates payment on button click', async () => {
    const mockToken = 'test-snap-token';
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ token: mockToken }),
      })
    ) as jest.Mock;

    render(<Checkout {...defaultProps} />);

    const payButton = screen.getByText(/Pay Rp 100,000/i);
    fireEvent.click(payButton);

    // Check if it tries to fetch the token
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/payment/midtrans-token',
        expect.any(Object)
      );
    });

    // Check if it calls window.snap.pay
    expect(window.snap.pay).toHaveBeenCalledWith(
      mockToken,
      expect.any(Object) // We can be more specific about callbacks if needed
    );
  });

  it('shows an error if fetching the token fails', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ error: 'Token generation failed' }),
      })
    ) as jest.Mock;

    render(<Checkout {...defaultProps} />);

    const payButton = screen.getByText(/Pay Rp 100,000/i);
    fireEvent.click(payButton);

    await waitFor(() => {
      expect(screen.getByText(/Token generation failed/i)).toBeInTheDocument();
    });
  });

  it('handles payment success callback from snap', async () => {
    const mockToken = 'test-snap-token';
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ token: mockToken }),
    });

    // Mock snap.pay to immediately call onSuccess
    window.snap.pay = jest.fn((token, options) => {
      options.onSuccess({ order_id: 'test-order-id', status_code: '200' });
    });

    render(<Checkout {...defaultProps} />);

    const payButton = screen.getByText(/Pay Rp 100,000/i);
    fireEvent.click(payButton);

    await waitFor(() => {
        expect(screen.getByText('Payment Successful!')).toBeInTheDocument();
    });

    // We also set a timeout before calling onSuccess in the component
    await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledWith('test-order-id');
    }, { timeout: 3500 }); // Wait longer than the 3s timeout in component
  });
});
