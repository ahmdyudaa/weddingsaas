import { NextRequest, NextResponse } from 'next/server';
import midtransClient from 'midtrans-client';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Initialize Midtrans Core API client
const coreApi = new midtransClient.CoreApi({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const notificationJson = await request.json();

    // Use the library to parse and verify the notification
    const statusResponse = await coreApi.transaction.notification(notificationJson);

    const orderId = statusResponse.order_id;
    const transactionStatus = statusResponse.transaction_status;
    const fraudStatus = statusResponse.fraud_status;
    const transactionId = statusResponse.transaction_id;

    console.log(`Transaction notification received. Order ID: ${orderId}. Transaction status: ${transactionStatus}. Fraud status: ${fraudStatus}`);

    // Find the transaction in your database
    const transaction = await prisma.transaction.findUnique({
        where: {
            orderId: orderId,
        }
    });

    if (!transaction) {
        // This could happen if the webhook arrives before the token creation API has finished saving the pending transaction.
        // Or it could be a notification for a transaction not initiated by your system.
        console.warn(`Webhook received for unknown order_id: ${orderId}`);
        return NextResponse.json({ status: 'ok', message: 'Webhook received for unknown order.' }, { status: 200 });
    }

    let newStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' = transaction.status;

    // Sample transactionStatus handling logic
    if (transactionStatus == 'capture') {
      if (fraudStatus == 'accept') {
        newStatus = 'COMPLETED';
      }
    } else if (transactionStatus == 'settlement') {
        newStatus = 'COMPLETED';
    } else if (transactionStatus == 'cancel' || transactionStatus == 'deny' || transactionStatus == 'expire') {
        newStatus = 'FAILED';
    } else if (transactionStatus == 'pending') {
        newStatus = 'PENDING';
    }

    // Update the transaction in your database
    await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
            status: newStatus,
            paymentId: transactionId, // Midtrans's transaction_id
            metadata: notificationJson, // Store the full notification for auditing
        },
    });

    // If payment was successful, update the user's subscription
    if (newStatus === 'COMPLETED') {
        const user = await prisma.user.findUnique({ where: { id: transaction.userId } });
        if (user && transaction.planType) {
            const startDate = new Date();
            const endDate = new Date();
            if (transaction.billingCycle === 'monthly') {
                endDate.setMonth(endDate.getMonth() + 1);
            } else if (transaction.billingCycle === 'yearly') {
                endDate.setFullYear(endDate.getFullYear() + 1);
            }

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    planType: transaction.planType,
                    subscriptionStart: startDate,
                    subscriptionEnd: endDate,
                    subscriptionStatus: 'active',
                },
            });
        }
    }

    return NextResponse.json({ status: 'ok', message: 'Webhook processed successfully.' }, { status: 200 });

  } catch (error: any) {
    console.error('Error processing Midtrans webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed.', details: error.message },
      { status: 500 }
    );
  }
}
