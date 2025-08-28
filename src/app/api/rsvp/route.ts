import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      invitationId,
      guestName,
      email,
      phone,
      attendance,
      guestCount,
      dietaryRestrictions,
      message
    } = body

    // Validate required fields
    if (!invitationId || !guestName || !email || !attendance) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if invitation exists
    const invitation = await prisma.invitation.findUnique({
      where: { id: invitationId },
      include: { user: true }
    })

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found' },
        { status: 404 }
      )
    }

    // Check if RSVP already exists for this email
    const existingRSVP = await prisma.rSVP.findFirst({
      where: {
        invitationId,
        email
      }
    })

    let rsvp
    if (existingRSVP) {
      // Update existing RSVP
      rsvp = await prisma.rSVP.update({
        where: { id: existingRSVP.id },
        data: {
          guestName,
          phone,
          attendance,
          guestCount: attendance === 'attending' ? guestCount : 0,
          dietaryRestrictions: attendance === 'attending' ? dietaryRestrictions : null,
          message,
          updatedAt: new Date()
        }
      })
    } else {
      // Create new RSVP
      rsvp = await prisma.rSVP.create({
        data: {
          invitationId,
          guestName,
          email,
          phone,
          attendance,
          guestCount: attendance === 'attending' ? guestCount : 0,
          dietaryRestrictions: attendance === 'attending' ? dietaryRestrictions : null,
          message
        }
      })
    }

    // Send email notification to the couple (simplified version)
    // In a real application, you would use a proper email service like SendGrid, Resend, etc.
    try {
      await sendRSVPNotification({
        coupleEmail: invitation.user.email,
        guestName,
        attendance,
        guestCount: attendance === 'attending' ? guestCount : 0,
        brideName: invitation.brideName,
        groomName: invitation.groomName,
        message
      })
    } catch (emailError) {
      console.error('Failed to send email notification:', emailError)
      // Don't fail the RSVP submission if email fails
    }

    // Send WhatsApp notification if phone number is provided (simplified)
    if (invitation.whatsappNumber && attendance === 'attending') {
      try {
        await sendWhatsAppNotification({
          whatsappNumber: invitation.whatsappNumber,
          guestName,
          guestCount
        })
      } catch (whatsappError) {
        console.error('Failed to send WhatsApp notification:', whatsappError)
        // Don't fail the RSVP submission if WhatsApp fails
      }
    }

    return NextResponse.json({ 
      success: true, 
      rsvp: {
        id: rsvp.id,
        guestName: rsvp.guestName,
        attendance: rsvp.attendance,
        guestCount: rsvp.guestCount
      }
    })

  } catch (error) {
    console.error('Error processing RSVP:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const invitationId = searchParams.get('invitationId')

    if (!invitationId) {
      return NextResponse.json(
        { error: 'Invitation ID is required' },
        { status: 400 }
      )
    }

    const rsvps = await prisma.rSVP.findMany({
      where: { invitationId },
      orderBy: { createdAt: 'desc' }
    })

    const summary = {
      total: rsvps.length,
      attending: rsvps.filter((r: any) => r.attendance === 'attending').length,
      notAttending: rsvps.filter((r: any) => r.attendance === 'not_attending').length,
      maybe: rsvps.filter((r: any) => r.attendance === 'maybe').length,
      totalGuests: rsvps
        .filter((r: any) => r.attendance === 'attending')
        .reduce((sum: number, r: any) => sum + r.guestCount, 0)
    }

    return NextResponse.json({ rsvps, summary })

  } catch (error) {
    console.error('Error fetching RSVPs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Email notification function (simplified)
async function sendRSVPNotification({
  coupleEmail,
  guestName,
  attendance,
  guestCount,
  brideName,
  groomName,
  message
}: {
  coupleEmail: string
  guestName: string
  attendance: string
  guestCount: number
  brideName: string
  groomName: string
  message?: string
}) {
  // This is a simplified version. In production, you would use:
  // - SendGrid, Resend, or another email service
  // - Proper email templates
  // - Error handling and retry logic
  
  const attendanceText = attendance === 'attending' 
    ? `will be attending (${guestCount} guest${guestCount > 1 ? 's' : ''})`
    : attendance === 'not_attending'
    ? 'will not be attending'
    : 'is unsure about attending'

  const emailContent = `
    New RSVP Response for ${brideName} & ${groomName}'s Wedding
    
    Guest: ${guestName}
    Response: ${attendanceText}
    ${message ? `Message: ${message}` : ''}
    
    You can view all RSVPs in your dashboard.
  `

  console.log('Email notification would be sent to:', coupleEmail)
  console.log('Content:', emailContent)

  // TODO: Implement actual email sending
  // Example with a service like Resend:
  // const resend = new Resend(process.env.RESEND_API_KEY)
  // await resend.emails.send({
  //   from: 'noreply@weddingsaas.com',
  //   to: coupleEmail,
  //   subject: `New RSVP from ${guestName}`,
  //   text: emailContent
  // })
}

// WhatsApp notification function (simplified)
async function sendWhatsAppNotification({
  whatsappNumber,
  guestName,
  guestCount
}: {
  whatsappNumber: string
  guestName: string
  guestCount: number
}) {
  // This is a simplified version. In production, you would use:
  // - WhatsApp Business API
  // - Twilio WhatsApp API
  // - Or another WhatsApp service

  const message = `🎉 Great news! ${guestName} has confirmed attendance to your wedding (${guestCount} guest${guestCount > 1 ? 's' : ''}). Check your dashboard for details.`

  console.log('WhatsApp notification would be sent to:', whatsappNumber)
  console.log('Message:', message)

  // TODO: Implement actual WhatsApp sending
  // Example with Twilio:
  // const twilio = require('twilio')(accountSid, authToken)
  // await twilio.messages.create({
  //   body: message,
  //   from: 'whatsapp:+14155238886',
  //   to: `whatsapp:${whatsappNumber}`
  // })
}