import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { cleanupService } from '@/lib/cleanup-service'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const body = await request.json()
    const { action, invitationId, userId } = body

    // For admin actions, verify admin privileges
    if (['run_cleanup', 'get_stats'].includes(action)) {
      if (!session?.user?.email || session.user.email !== 'admin@weddingsaas.com') {
        return NextResponse.json(
          { error: 'Admin access required' },
          { status: 403 }
        )
      }
    }

    // For user actions, verify authentication
    if (['archive_invitation', 'cleanup_user'].includes(action)) {
      if (!session?.user?.email) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }
    }

    switch (action) {
      case 'run_cleanup':
        return await handleRunCleanup()
      
      case 'get_stats':
        return await handleGetStats()
      
      case 'archive_invitation':
        if (!session?.user?.email) {
          return NextResponse.json(
            { error: 'Authentication required' },
            { status: 401 }
          )
        }
        return await handleArchiveInvitation(invitationId, session.user.email)
      
      case 'cleanup_user':
        if (!session?.user?.email) {
          return NextResponse.json(
            { error: 'Authentication required' },
            { status: 401 }
          )
        }
        return await handleCleanupUser(session.user.email)
      
      case 'get_user_retention_info':
        if (!session?.user?.email) {
          return NextResponse.json(
            { error: 'Authentication required' },
            { status: 401 }
          )
        }
        return await handleGetUserRetentionInfo(session.user.email)
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Cleanup API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'user'

    if (type === 'admin' && session?.user?.email !== 'admin@weddingsaas.com') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    if (type === 'admin') {
      const stats = await cleanupService.getCleanupStats()
      return NextResponse.json(stats)
    } else {
      const userInfo = await getUserRetentionInfo(session.user.email)
      return NextResponse.json(userInfo)
    }
  } catch (error) {
    console.error('Cleanup API GET error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function handleRunCleanup() {
  try {
    const result = await cleanupService.runCleanup()
    
    // Log cleanup to database for audit trail
    await prisma.analytics.create({
      data: {
        invitationId: 'system',
        event: 'cleanup_executed',
        data: result,
        userAgent: 'cleanup-service',
        ipAddress: 'system',
        timestamp: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      result
    })
  } catch (error) {
    return NextResponse.json(
      { error: `Cleanup failed: ${error}` },
      { status: 500 }
    )
  }
}

async function handleGetStats() {
  try {
    const stats = await cleanupService.getCleanupStats()
    
    // Get recent cleanup history
    const recentCleanups = await prisma.analytics.findMany({
      where: {
        event: 'cleanup_executed'
      },
      orderBy: {
        timestamp: 'desc'
      },
      take: 10
    })

    return NextResponse.json({
      stats,
      recentCleanups
    })
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to get stats: ${error}` },
      { status: 500 }
    )
  }
}

async function handleArchiveInvitation(invitationId: string, userEmail: string) {
  try {
    if (!invitationId) {
      return NextResponse.json(
        { error: 'Invitation ID required' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if user's plan allows archiving
    if (user.planType === 'FREE') {
      return NextResponse.json(
        { error: 'Archiving is not available for free plan users' },
        { status: 403 }
      )
    }

    const success = await cleanupService.archiveInvitation(invitationId, user.id)
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Invitation archived successfully'
      })
    } else {
      return NextResponse.json(
        { error: 'Failed to archive invitation' },
        { status: 500 }
      )
    }
  } catch (error) {
    return NextResponse.json(
      { error: `Archive failed: ${error}` },
      { status: 500 }
    )
  }
}

async function handleCleanupUser(userEmail: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email: userEmail }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const result = await cleanupService.cleanupUserInvitations(user.id)
    
    return NextResponse.json({
      success: true,
      result
    })
  } catch (error) {
    return NextResponse.json(
      { error: `User cleanup failed: ${error}` },
      { status: 500 }
    )
  }
}

async function handleGetUserRetentionInfo(userEmail: string) {
  try {
    const userInfo = await getUserRetentionInfo(userEmail)
    return NextResponse.json(userInfo)
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to get user retention info: ${error}` },
      { status: 500 }
    )
  }
}

async function getUserRetentionInfo(userEmail: string) {
  const user = await prisma.user.findUnique({
    where: { email: userEmail },
    include: {
      invitations: {
        where: {
          status: { not: 'archived' }
        },
        orderBy: {
          eventDate: 'asc'
        }
      }
    }
  })

  if (!user) {
    throw new Error('User not found')
  }

  // Get retention policy for user's plan
  const retentionPolicies = {
    FREE: { retentionDays: 30, warningDays: 7 },
    BASIC: { retentionDays: 90, warningDays: 14 },
    PREMIUM: { retentionDays: 365, warningDays: 30 },
    ENTERPRISE: { retentionDays: 1095, warningDays: 60 }
  }

  const policy = retentionPolicies[user.planType as keyof typeof retentionPolicies]
  
  // Calculate invitation statuses
  const now = new Date()
  const invitationStatuses = user.invitations.map((invitation: any) => {
    const eventDate = new Date(invitation.eventDate)
    const daysSinceEvent = Math.floor((now.getTime() - eventDate.getTime()) / (1000 * 60 * 60 * 24))
    const daysUntilDeletion = policy.retentionDays - daysSinceEvent
    
    let status: 'active' | 'warning' | 'expired' | 'pending_deletion'
    if (daysSinceEvent < 0) {
      status = 'active' // Future event
    } else if (daysUntilDeletion > policy.warningDays) {
      status = 'active' // Within retention period
    } else if (daysUntilDeletion > 0) {
      status = 'warning' // In warning period
    } else {
      status = 'pending_deletion' // Past retention period
    }

    return {
      ...invitation,
      daysSinceEvent,
      daysUntilDeletion: Math.max(0, daysUntilDeletion),
      status
    }
  })

  const summary = {
    totalInvitations: invitationStatuses.length,
    activeInvitations: invitationStatuses.filter((i: any) => i.status === 'active').length,
    warningInvitations: invitationStatuses.filter((i: any) => i.status === 'warning').length,
    pendingDeletion: invitationStatuses.filter((i: any) => i.status === 'pending_deletion').length
  }

  return {
    user: {
      planType: user.planType,
      retentionPolicy: policy
    },
    invitations: invitationStatuses,
    summary
  }
}