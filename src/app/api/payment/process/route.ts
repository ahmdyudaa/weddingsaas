import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { planId, paymentDetails, amount, billing } = body

    // Validate required fields
    if (!planId || !paymentDetails || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // TODO: Integrate with actual payment processor (Stripe, PayPal, etc.)
    // This is a simplified simulation of payment processing
    
    // Simulate payment processing
    const paymentResult = await processPayment({
      amount,
      currency: 'USD',
      paymentMethod: {
        cardNumber: paymentDetails.cardNumber,
        expiryDate: paymentDetails.expiryDate,
        cvv: paymentDetails.cvv,
        cardName: paymentDetails.cardName
      },
      billingAddress: paymentDetails.billingAddress
    })

    if (!paymentResult.success) {
      return NextResponse.json(
        { error: paymentResult.error || 'Payment failed' },
        { status: 400 }
      )
    }

    // Calculate subscription dates
    const startDate = new Date()
    const endDate = new Date()
    if (billing === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1)
    } else if (billing === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1)
    }

    // Create or update user subscription
    const subscription = await prisma.user.update({
      where: { id: user.id },
      data: {
        planType: planId.toUpperCase() as any,
        subscriptionStart: startDate,
        subscriptionEnd: endDate,
        subscriptionStatus: 'active'
      }
    })

    // Create transaction record
    const transaction = await prisma.transaction.create({
      data: {
        userId: user.id,
        amount,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'card',
        planType: planId.toUpperCase() as any,
        billingCycle: billing,
        transactionId: paymentResult.transactionId,
        metadata: {
          cardLast4: paymentDetails.cardNumber.slice(-4),
          cardBrand: detectCardBrand(paymentDetails.cardNumber)
        }
      }
    })

    // Send confirmation email (TODO: implement actual email service)
    await sendPaymentConfirmationEmail({
      email: paymentDetails.email,
      planName: getPlanName(planId),
      amount,
      transactionId: transaction.id
    })

    return NextResponse.json({
      success: true,
      subscriptionId: subscription.id,
      transactionId: transaction.id,
      subscription: {
        planType: subscription.planType,
        startDate: subscription.subscriptionStart,
        endDate: subscription.subscriptionEnd,
        status: subscription.subscriptionStatus
      }
    })

  } catch (error) {
    console.error('Payment processing error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Simulate payment processing with a payment gateway
async function processPayment(paymentData: {
  amount: number
  currency: string
  paymentMethod: any
  billingAddress: any
}) {
  // TODO: Replace with actual payment gateway integration
  // Example integrations: Stripe, PayPal, Square, etc.
  
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Simulate validation
  if (!paymentData.paymentMethod.cardNumber || paymentData.paymentMethod.cardNumber.length < 16) {
    return { success: false, error: 'Invalid card number' }
  }
  
  if (!paymentData.paymentMethod.cvv || paymentData.paymentMethod.cvv.length < 3) {
    return { success: false, error: 'Invalid CVV' }
  }
  
  // Simulate random payment failures (5% failure rate)
  if (Math.random() < 0.05) {
    return { success: false, error: 'Payment declined by bank' }
  }
  
  // Generate mock transaction ID
  const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  return {
    success: true,
    transactionId,
    amount: paymentData.amount,
    currency: paymentData.currency
  }
}

function detectCardBrand(cardNumber: string): string {
  const number = cardNumber.replace(/\s/g, '')
  
  if (number.startsWith('4')) return 'Visa'
  if (/^5[1-5]/.test(number) || /^2[2-7]/.test(number)) return 'Mastercard'
  if (/^3[47]/.test(number)) return 'American Express'
  if (/^6/.test(number)) return 'Discover'
  
  return 'Unknown'
}

function getPlanName(planId: string): string {
  const plans: Record<string, string> = {
    free: 'Free',
    basic: 'Basic',
    premium: 'Premium',
    enterprise: 'Enterprise'
  }
  
  return plans[planId] || 'Unknown Plan'
}

async function sendPaymentConfirmationEmail({
  email,
  planName,
  amount,
  transactionId
}: {
  email: string
  planName: string
  amount: number
  transactionId: string
}) {
  // TODO: Implement actual email service (SendGrid, Resend, etc.)
  console.log('Payment confirmation email would be sent to:', email)
  console.log('Plan:', planName)
  console.log('Amount:', amount)
  console.log('Transaction ID:', transactionId)
  
  // Example implementation with an email service:
  // const emailService = new EmailService()
  // await emailService.send({
  //   to: email,
  //   template: 'payment-confirmation',
  //   data: { planName, amount, transactionId }
  // })
}