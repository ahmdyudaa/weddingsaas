import { NextRequest, NextResponse } from 'next/server';
import midtransClient from 'midtrans-client';
import { auth } from '@/auth';
import { PrismaClient, PlanType } from '@prisma/client';

const prisma = new PrismaClient();

// Initialize Midtrans Snap client
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY,
});

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { planId, amount, billingCycle, customerDetails } = await request.json();

    if (!planId || !amount || !customerDetails || !billingCycle) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const orderId = `WEDDINGSaaS-${planId}-${session.user.id}-${Date.now()}`;

    // Create a pending transaction in your database
    await prisma.transaction.create({
      data: {
        orderId: orderId,
        userId: session.user.id,
        amount: amount,
        currency: 'IDR',
        status: 'PENDING',
        planType: planId.toUpperCase() as PlanType,
        billingCycle: billingCycle,
        description: `Payment for ${planId} plan`,
      },
    });

    const parameter = {
      transaction_details: {
        order_id: orderId,
        gross_amount: amount,
      },
      customer_details: {
        first_name: customerDetails.name,
        email: customerDetails.email,
        phone: customerDetails.phone,
      },
      item_details: [{
        id: planId,
        price: amount,
        quantity: 1,
        name: `Subscription for ${planId} plan`,
      }],
      callbacks: {
        finish: `${process.env.NEXTAUTH_URL}/dashboard/subscription?order_id=${orderId}`,
      }
    };

    const token = await snap.createTransactionToken(parameter);

    return NextResponse.json({ token });
  } catch (error: any) {
    console.error('Error creating Midtrans token:', error);
    return NextResponse.json(
      { error: 'Failed to create payment token', details: error.message },
      { status: 500 }
    );
  }
}
