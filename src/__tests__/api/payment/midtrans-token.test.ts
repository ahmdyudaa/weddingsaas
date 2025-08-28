/**
 * @jest-environment node
 */

import { POST } from '@/app/api/payment/midtrans-token/route';
import { NextRequest } from 'next/server';
import midtransClient from 'midtrans-client';
import { auth } from '@/auth';
import { PrismaClient } from '@prisma/client';

// Mock dependencies
jest.mock('midtrans-client');
jest.mock('@/auth');
jest.mock('@prisma/client');

const mockSnap = new midtransClient.Snap();
const mockPrisma = new PrismaClient();
const mockAuth = auth as jest.Mock;

describe('/api/payment/midtrans-token API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock the constructor as well as the instance methods
    (midtransClient.Snap as jest.Mock).mockImplementation(() => mockSnap);
  });

  it('should return a midtrans token successfully', async () => {
    mockAuth.mockResolvedValue({
      user: { id: 'test-user-id', name: 'Test User', email: 'test@example.com' },
    });
    mockSnap.createTransactionToken.mockResolvedValue('test-snap-token');
    mockPrisma.transaction.create.mockResolvedValue({ id: 'txn-123' } as any);

    const mockRequestData = {
      planId: 'premium',
      amount: 100000,
      billingCycle: 'monthly',
      customerDetails: { name: 'Test User', email: 'test@example.com', phone: '081234567890' },
    };

    const request = new NextRequest('http://localhost/api/payment/midtrans-token', {
      method: 'POST',
      body: JSON.stringify(mockRequestData),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.token).toBe('test-snap-token');
    expect(mockPrisma.transaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'test-user-id',
          amount: 100000,
          status: 'PENDING',
          planType: 'PREMIUM',
        }),
      })
    );
  });

  it('should return 401 if user is not authenticated', async () => {
    mockAuth.mockResolvedValue(null);

    const request = new NextRequest('http://localhost/api/payment/midtrans-token', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it('should return 400 for missing required fields', async () => {
    mockAuth.mockResolvedValue({ user: { id: 'test-user-id' } });

    const request = new NextRequest('http://localhost/api/payment/midtrans-token', {
      method: 'POST',
      body: JSON.stringify({ planId: 'premium' }), // Missing amount and customerDetails
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it('should handle errors from Midtrans API', async () => {
    mockAuth.mockResolvedValue({ user: { id: 'test-user-id' } });
    mockSnap.createTransactionToken.mockRejectedValue(new Error('Midtrans API Error'));
    mockPrisma.transaction.create.mockResolvedValue({ id: 'txn-123' } as any);

    const mockRequestData = {
        planId: 'premium',
        amount: 100000,
        billingCycle: 'monthly',
        customerDetails: { name: 'Test User', email: 'test@example.com', phone: '081234567890' },
      };

    const request = new NextRequest('http://localhost/api/payment/midtrans-token', {
      method: 'POST',
      body: JSON.stringify(mockRequestData),
    });

    const response = await POST(request);
    expect(response.status).toBe(500);
    const responseData = await response.json();
    expect(responseData.error).toBe('Failed to create payment token');
  });
});
