/**
 * @jest-environment node
 */

import { POST } from '@/app/api/payment/midtrans-webhook/route';
import { NextRequest } from 'next/server';
import midtransClient from 'midtrans-client';
import { PrismaClient } from '@prisma/client';

// Mock dependencies
jest.mock('midtrans-client');
jest.mock('@prisma/client');

const mockCoreApi = new midtransClient.CoreApi();
const mockPrisma = new PrismaClient();

describe('/api/payment/midtrans-webhook API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCoreApi.transaction = {
        notification: jest.fn(),
    };
    (midtransClient.CoreApi as jest.Mock).mockImplementation(() => mockCoreApi);
  });

  it('should handle a successful settlement notification', async () => {
    const mockNotification = {
      order_id: 'test-order-id',
      transaction_status: 'settlement',
      fraud_status: 'accept',
      transaction_id: 'midtrans-txn-id-123',
      status_code: '200',
      gross_amount: '100000.00',
    };

    mockCoreApi.transaction.notification.mockResolvedValue(mockNotification);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: 'db-txn-id',
      orderId: 'test-order-id',
      userId: 'user-123',
      planType: 'PREMIUM',
      billingCycle: 'monthly',
      status: 'PENDING',
    } as any);
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-123' } as any);

    const request = new NextRequest('http://localhost/api/payment/midtrans-webhook', {
      method: 'POST',
      body: JSON.stringify(mockNotification),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.status).toBe('ok');
    expect(mockPrisma.transaction.update).toHaveBeenCalledWith({
      where: { id: 'db-txn-id' },
      data: {
        status: 'COMPLETED',
        paymentId: 'midtrans-txn-id-123',
        metadata: mockNotification,
      },
    });
    expect(mockPrisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'user-123' },
        data: {
          subscriptionStatus: 'active',
          planType: 'PREMIUM',
        },
      })
    );
  });

  it('should handle a failed transaction notification', async () => {
    const mockNotification = {
      order_id: 'test-order-id-fail',
      transaction_status: 'deny',
      fraud_status: 'accept',
      transaction_id: 'midtrans-txn-id-456',
      status_code: '202',
      gross_amount: '50000.00',
    };

    mockCoreApi.transaction.notification.mockResolvedValue(mockNotification);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: 'db-txn-id-fail',
      orderId: 'test-order-id-fail',
      userId: 'user-456',
      status: 'PENDING',
    } as any);

    const request = new NextRequest('http://localhost/api/payment/midtrans-webhook', {
      method: 'POST',
      body: JSON.stringify(mockNotification),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(mockPrisma.transaction.update).toHaveBeenCalledWith({
      where: { id: 'db-txn-id-fail' },
      data: {
        status: 'FAILED',
        paymentId: 'midtrans-txn-id-456',
        metadata: mockNotification,
      },
    });
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it('should return ok for an unknown order_id', async () => {
    const mockNotification = {
      order_id: 'unknown-order-id',
      transaction_status: 'settlement',
    };

    mockCoreApi.transaction.notification.mockResolvedValue(mockNotification);
    mockPrisma.transaction.findUnique.mockResolvedValue(null);

    const request = new NextRequest('http://localhost/api/payment/midtrans-webhook', {
      method: 'POST',
      body: JSON.stringify(mockNotification),
    });

    const response = await POST(request);
    const responseData = await response.json();

    expect(response.status).toBe(200);
    expect(responseData.message).toContain('unknown');
    expect(mockPrisma.transaction.update).not.toHaveBeenCalled();
  });

  it('should handle errors during processing', async () => {
    mockCoreApi.transaction.notification.mockRejectedValue(new Error('Invalid signature'));

    const request = new NextRequest('http://localhost/api/payment/midtrans-webhook', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    expect(response.status).toBe(500);
  });
});
