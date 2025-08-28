import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: NextRequest,
  { params }: { params: { invitationId: string } }
) {
  try {
    const { invitationId } = params

    // Fetch invitation with only public data needed for RSVP
    const invitation = await prisma.invitation.findUnique({
      where: { 
        id: invitationId,
        status: 'published' // Only allow RSVP for published invitations
      },
      select: {
        id: true,
        title: true,
        brideName: true,
        groomName: true,
        eventDate: true,
        eventTime: true,
        venue: true,
        address: true,
        message: true,
        // Don't include sensitive data like user info, analytics, etc.
      }
    })

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found or not published' },
        { status: 404 }
      )
    }

    return NextResponse.json(invitation)

  } catch (error) {
    console.error('Error fetching public invitation:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}