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

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'user'
    const invitationId = searchParams.get('invitationId')
    const timeRange = searchParams.get('timeRange') || '30d' // 7d, 30d, 90d, 1y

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

    // Calculate date range
    const endDate = new Date()
    const startDate = new Date()
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(endDate.getDate() - 30)
        break
      case '90d':
        startDate.setDate(endDate.getDate() - 90)
        break
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1)
        break
      default:
        startDate.setDate(endDate.getDate() - 30)
    }

    if (type === 'admin' && user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    let analytics

    if (type === 'admin') {
      // Admin analytics - system-wide metrics
      analytics = await getAdminAnalytics(startDate, endDate)
    } else if (type === 'invitation' && invitationId) {
      // Specific invitation analytics
      analytics = await getInvitationAnalytics(invitationId, user.id, startDate, endDate)
    } else {
      // User analytics - user's invitations
      analytics = await getUserAnalytics(user.id, startDate, endDate)
    }

    return NextResponse.json(analytics)

  } catch (error) {
    console.error('Analytics fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { event, invitationId, data } = body

    // Validate required fields
    if (!event || !invitationId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find invitation
    const invitation = await prisma.invitation.findUnique({
      where: { id: invitationId }
    })

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found' },
        { status: 404 }
      )
    }

    // Create analytics record
    const analytics = await prisma.analytics.create({
      data: {
        invitationId,
        event,
        data: data || {},
        userAgent: request.headers.get('user-agent') || '',
        ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
        timestamp: new Date()
      }
    })

    return NextResponse.json({ success: true, id: analytics.id })

  } catch (error) {
    console.error('Analytics tracking error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function getAdminAnalytics(startDate: Date, endDate: Date) {
  // Total metrics
  const totalUsers = await prisma.user.count()
  const totalInvitations = await prisma.invitation.count()
  const totalRSVPs = await prisma.rSVP.count()
  const totalRevenue = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: { status: 'completed' }
  })

  // Time-based metrics
  const newUsers = await prisma.user.count({
    where: {
      createdAt: { gte: startDate, lte: endDate }
    }
  })

  const newInvitations = await prisma.invitation.count({
    where: {
      createdAt: { gte: startDate, lte: endDate }
    }
  })

  const newRSVPs = await prisma.rSVP.count({
    where: {
      createdAt: { gte: startDate, lte: endDate }
    }
  })

  const periodRevenue = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: {
      status: 'completed',
      createdAt: { gte: startDate, lte: endDate }
    }
  })

  // Top performing invitations
  const topInvitations = await prisma.analytics.groupBy({
    by: ['invitationId'],
    _count: { event: true },
    where: {
      event: 'view',
      timestamp: { gte: startDate, lte: endDate }
    },
    orderBy: { _count: { event: 'desc' } },
    take: 10
  })

  // Get invitation details for top performing
  const topInvitationDetails = await Promise.all(
    topInvitations.map(async (item: any) => {
      const invitation = await prisma.invitation.findUnique({
        where: { id: item.invitationId },
        include: { user: { select: { name: true, email: true } } }
      })
      return {
        ...invitation,
        viewCount: item._count.event
      }
    })
  )

  // Events by type
  const eventsByType = await prisma.analytics.groupBy({
    by: ['event'],
    _count: { event: true },
    where: {
      timestamp: { gte: startDate, lte: endDate }
    }
  })

  // Daily metrics for charts
  const dailyMetrics = await getDailyMetrics(startDate, endDate)

  return {
    overview: {
      totalUsers,
      totalInvitations,
      totalRSVPs,
      totalRevenue: totalRevenue._sum.amount || 0,
      newUsers,
      newInvitations,
      newRSVPs,
      periodRevenue: periodRevenue._sum.amount || 0
    },
    topInvitations: topInvitationDetails,
    eventsByType,
    dailyMetrics,
    timeRange: { startDate, endDate }
  }
}

async function getUserAnalytics(userId: string, startDate: Date, endDate: Date) {
  // User's invitations
  const userInvitations = await prisma.invitation.findMany({
    where: { userId },
    include: {
      rsvps: true,
      _count: {
        select: {
          rsvps: true
        }
      }
    }
  })

  // Analytics for user's invitations
  const invitationIds = userInvitations.map((inv: any) => inv.id)
  
  const viewAnalytics = await prisma.analytics.groupBy({
    by: ['invitationId'],
    _count: { event: true },
    where: {
      invitationId: { in: invitationIds },
      event: 'view',
      timestamp: { gte: startDate, lte: endDate }
    }
  })

  const shareAnalytics = await prisma.analytics.groupBy({
    by: ['invitationId'],
    _count: { event: true },
    where: {
      invitationId: { in: invitationIds },
      event: 'share',
      timestamp: { gte: startDate, lte: endDate }
    }
  })

  // Combine data
  const invitationsWithAnalytics = userInvitations.map((invitation: any) => {
    const views = viewAnalytics.find((v: any) => v.invitationId === invitation.id)?._count.event || 0
    const shares = shareAnalytics.find((s: any) => s.invitationId === invitation.id)?._count.event || 0
    const totalRSVPs = invitation.rsvps.length
    const attendingRSVPs = invitation.rsvps.filter((rsvp: any) => rsvp.attendance === 'ATTENDING').length

    return {
      ...invitation,
      analytics: {
        views,
        shares,
        totalRSVPs,
        attendingRSVPs,
        responseRate: totalRSVPs > 0 ? (attendingRSVPs / totalRSVPs) * 100 : 0
      }
    }
  })

  // Summary stats
  const totalViews = viewAnalytics.reduce((sum: number, item: any) => sum + item._count.event, 0)
  const totalShares = shareAnalytics.reduce((sum: number, item: any) => sum + item._count.event, 0)
  const totalRSVPs = userInvitations.reduce((sum: number, inv: any) => sum + inv.rsvps.length, 0)
  const totalAttending = userInvitations.reduce((sum: number, inv: any) => 
    sum + inv.rsvps.filter((rsvp: any) => rsvp.attendance === 'ATTENDING').length, 0
  )

  return {
    summary: {
      totalInvitations: userInvitations.length,
      totalViews,
      totalShares,
      totalRSVPs,
      totalAttending,
      averageResponseRate: totalRSVPs > 0 ? (totalAttending / totalRSVPs) * 100 : 0
    },
    invitations: invitationsWithAnalytics,
    timeRange: { startDate, endDate }
  }
}

async function getInvitationAnalytics(invitationId: string, userId: string, startDate: Date, endDate: Date) {
  // Verify user owns the invitation
  const invitation = await prisma.invitation.findFirst({
    where: { id: invitationId, userId },
    include: {
      rsvps: true,
      user: { select: { name: true, email: true } }
    }
  })

  if (!invitation) {
    throw new Error('Invitation not found or unauthorized')
  }

  // Get analytics events
  const events = await prisma.analytics.findMany({
    where: {
      invitationId,
      timestamp: { gte: startDate, lte: endDate }
    },
    orderBy: { timestamp: 'desc' }
  })

  // Group events by type
  const eventsByType = events.reduce((acc: Record<string, number>, event: any) => {
    acc[event.event] = (acc[event.event] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Daily views for chart
  const dailyViews = await getDailyViews(invitationId, startDate, endDate)

  // RSVP analysis
  const rsvpAnalysis = {
    total: invitation.rsvps.length,
    attending: invitation.rsvps.filter((r: any) => r.attendance === 'ATTENDING').length,
    notAttending: invitation.rsvps.filter((r: any) => r.attendance === 'NOT_ATTENDING').length,
    pending: invitation.rsvps.filter((r: any) => r.attendance === 'PENDING').length
  }

  // Geographic data (mock - would need actual geo IP lookup)
  const geoData = events
    .filter((e: any) => e.event === 'view')
    .slice(0, 50) // Limit for performance
    .map((e: any) => ({
      country: 'Unknown', // Would implement geo IP lookup
      city: 'Unknown',
      views: 1
    }))

  return {
    invitation,
    eventsByType,
    dailyViews,
    rsvpAnalysis,
    geoData,
    recentEvents: events.slice(0, 20),
    timeRange: { startDate, endDate }
  }
}

async function getDailyMetrics(startDate: Date, endDate: Date) {
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  const dailyMetrics = []

  for (let i = 0; i < days; i++) {
    const day = new Date(startDate)
    day.setDate(startDate.getDate() + i)
    const nextDay = new Date(day)
    nextDay.setDate(day.getDate() + 1)

    const [users, invitations, rsvps, views] = await Promise.all([
      prisma.user.count({
        where: { createdAt: { gte: day, lt: nextDay } }
      }),
      prisma.invitation.count({
        where: { createdAt: { gte: day, lt: nextDay } }
      }),
      prisma.rSVP.count({
        where: { createdAt: { gte: day, lt: nextDay } }
      }),
      prisma.analytics.count({
        where: {
          event: 'view',
          timestamp: { gte: day, lt: nextDay }
        }
      })
    ])

    dailyMetrics.push({
      date: day.toISOString().split('T')[0],
      users,
      invitations,
      rsvps,
      views
    })
  }

  return dailyMetrics
}

async function getDailyViews(invitationId: string, startDate: Date, endDate: Date) {
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  const dailyViews = []

  for (let i = 0; i < days; i++) {
    const day = new Date(startDate)
    day.setDate(startDate.getDate() + i)
    const nextDay = new Date(day)
    nextDay.setDate(day.getDate() + 1)

    const views = await prisma.analytics.count({
      where: {
        invitationId,
        event: 'view',
        timestamp: { gte: day, lt: nextDay }
      }
    })

    dailyViews.push({
      date: day.toISOString().split('T')[0],
      views
    })
  }

  return dailyViews
}