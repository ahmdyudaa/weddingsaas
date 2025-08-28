import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Find user with subscription data
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        planType: true,
        subscriptionStart: true,
        subscriptionEnd: true,
        subscriptionStatus: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get latest transaction for billing amount
    const latestTransaction = await prisma.transaction.findFirst({
      where: { 
        userId: user.id,
        status: 'completed'
      },
      orderBy: { createdAt: 'desc' }
    })

    const subscription = user.subscriptionStart ? {
      id: user.id,
      planType: user.planType,
      status: user.subscriptionStatus || 'expired',
      startDate: user.subscriptionStart.toISOString(),
      endDate: user.subscriptionEnd?.toISOString(),
      amount: latestTransaction?.amount || 0,
      billing: latestTransaction?.billingCycle || 'monthly',
      nextBillingDate: user.subscriptionEnd?.toISOString()
    } : null

    return NextResponse.json({ subscription })

  } catch (error) {
    console.error('Error fetching subscription:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}