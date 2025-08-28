/**
 * @jest-environment node
 */

import { POST } from '@/app/api/rsvp/route'
import { NextRequest } from 'next/server'

describe('/api/rsvp API Route', () => {
  it('should create RSVP successfully', async () => {
    const mockRequestData = {
      invitationId: 'test-invitation-id',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      attendance: 'ATTENDING',
      guestCount: 2,
      message: 'Looking forward to the celebration!',
    }

    const request = new NextRequest('http://localhost:3000/api/rsvp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mockRequestData),
    })

    // Mock Prisma operations
    const mockPrisma = require('@prisma/client')
    const prismaInstance = new mockPrisma.PrismaClient()
    
    prismaInstance.invitation.findUnique.mockResolvedValue({
      id: 'test-invitation-id',
      title: 'Test Wedding',
      brideName: 'Jane',
      groomName: 'John',
      eventDate: new Date('2024-12-25'),
    })

    prismaInstance.rSVP.create.mockResolvedValue({
      id: 'test-rsvp-id',
      ...mockRequestData,
      createdAt: new Date(),
    })

    const response = await POST(request)
    const responseData = await response.json()

    expect(response.status).toBe(200)
    expect(responseData.success).toBe(true)
    expect(responseData.rsvp).toBeDefined()
    expect(responseData.rsvp.name).toBe('John Doe')
  })

  it('should return error for missing required fields', async () => {
    const mockRequestData = {
      // Missing required fields
      name: 'John Doe',
    }

    const request = new NextRequest('http://localhost:3000/api/rsvp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mockRequestData),
    })

    const response = await POST(request)
    const responseData = await response.json()

    expect(response.status).toBe(400)
    expect(responseData.error).toBeDefined()
  })

  it('should return error for non-existent invitation', async () => {
    const mockRequestData = {
      invitationId: 'non-existent-id',
      name: 'John Doe',
      email: 'john@example.com',
      attendance: 'ATTENDING',
    }

    const request = new NextRequest('http://localhost:3000/api/rsvp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mockRequestData),
    })

    // Mock Prisma to return null for non-existent invitation
    const mockPrisma = require('@prisma/client')
    const prismaInstance = new mockPrisma.PrismaClient()
    prismaInstance.invitation.findUnique.mockResolvedValue(null)

    const response = await POST(request)
    const responseData = await response.json()

    expect(response.status).toBe(404)
    expect(responseData.error).toBe('Invitation not found')
  })
})