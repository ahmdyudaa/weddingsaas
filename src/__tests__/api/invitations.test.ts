import { createMocks } from 'node-mocks-http'
import { getServerSession } from 'next-auth'
import handler from '@/app/api/invitations/route'

// Mock NextAuth
jest.mock('next-auth')
const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

// Mock Prisma
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
  },
  invitation: {
    findMany: jest.fn(),
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  template: {
    findUnique: jest.fn(),
  },
  $disconnect: jest.fn(),
}

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: mockPrisma,
}))

describe('/api/invitations', () => {
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    planType: 'FREE',
  }

  const mockSession = {
    user: {
      email: mockUser.email,
    },
  }

  beforeEach(() => {
    jest.clearAllMocks()
    mockGetServerSession.mockResolvedValue(mockSession)
    mockPrisma.user.findUnique.mockResolvedValue(mockUser)
  })

  describe('GET /api/invitations', () => {
    it('should return user invitations', async () => {
      const mockInvitations = [
        {
          id: 'inv-1',
          title: 'Test Wedding',
          brideName: 'Jane',
          groomName: 'John',
          eventDate: new Date('2024-06-15'),
          status: 'PUBLISHED',
          createdAt: new Date(),
        },
      ]

      mockPrisma.invitation.findMany.mockResolvedValue(mockInvitations)

      const { req, res } = createMocks({
        method: 'GET',
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(200)
      const responseData = JSON.parse(res._getData())
      expect(responseData.invitations).toEqual(mockInvitations)
      expect(mockPrisma.invitation.findMany).toHaveBeenCalledWith({
        where: { userId: mockUser.id },
        include: expect.any(Object),
        orderBy: { createdAt: 'desc' },
      })
    })

    it('should require authentication', async () => {
      mockGetServerSession.mockResolvedValue(null)

      const { req, res } = createMocks({
        method: 'GET',
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(401)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toBe('Unauthorized')
    })

    it('should handle user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null)

      const { req, res } = createMocks({
        method: 'GET',
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(404)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toBe('User not found')
    })
  })

  describe('POST /api/invitations', () => {
    const validInvitationData = {
      templateId: 'template-123',
      title: 'Our Wedding',
      brideName: 'Jane Smith',
      groomName: 'John Doe',
      eventDate: '2024-06-15T18:00:00Z',
      venue: 'Beautiful Garden',
      address: '123 Wedding Street, City',
      loveStory: 'We met in college...',
    }

    const mockTemplate = {
      id: 'template-123',
      name: 'Classic Template',
      isPremium: false,
    }

    beforeEach(() => {
      mockPrisma.template.findUnique.mockResolvedValue(mockTemplate)
    })

    it('should create invitation successfully', async () => {
      const mockCreatedInvitation = {
        id: 'inv-123',
        ...validInvitationData,
        userId: mockUser.id,
        status: 'DRAFT',
        createdAt: new Date(),
      }

      mockPrisma.invitation.create.mockResolvedValue(mockCreatedInvitation)

      const { req, res } = createMocks({
        method: 'POST',
        body: validInvitationData,
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(201)
      const responseData = JSON.parse(res._getData())
      expect(responseData.success).toBe(true)
      expect(responseData.invitation.id).toBe('inv-123')
      expect(mockPrisma.invitation.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          ...validInvitationData,
          userId: mockUser.id,
          status: 'DRAFT',
        }),
      })
    })

    it('should validate required fields', async () => {
      const invalidData = {
        ...validInvitationData,
        brideName: '', // Missing required field
      }

      const { req, res } = createMocks({
        method: 'POST',
        body: invalidData,
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(400)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toContain('required')
    })

    it('should validate template exists', async () => {
      mockPrisma.template.findUnique.mockResolvedValue(null)

      const { req, res } = createMocks({
        method: 'POST',
        body: validInvitationData,
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(404)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toBe('Template not found')
    })

    it('should enforce premium template restrictions for free users', async () => {
      const premiumTemplate = {
        ...mockTemplate,
        isPremium: true,
      }
      mockPrisma.template.findUnique.mockResolvedValue(premiumTemplate)

      const { req, res } = createMocks({
        method: 'POST',
        body: validInvitationData,
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(403)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toContain('Premium template requires')
    })

    it('should enforce invitation limits for free users', async () => {
      // Mock user with existing invitations at limit
      const existingInvitations = Array(5).fill(null).map((_, i) => ({
        id: `inv-${i}`,
        title: `Wedding ${i}`,
      }))
      
      mockPrisma.invitation.findMany.mockResolvedValue(existingInvitations)

      const { req, res } = createMocks({
        method: 'POST',
        body: validInvitationData,
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(403)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toContain('invitation limit')
    })

    it('should validate event date is in the future', async () => {
      const pastEventData = {
        ...validInvitationData,
        eventDate: '2020-01-01T18:00:00Z', // Past date
      }

      const { req, res } = createMocks({
        method: 'POST',
        body: pastEventData,
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(400)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toContain('Event date must be in the future')
    })
  })

  describe('Error handling', () => {
    it('should handle database errors gracefully', async () => {
      mockPrisma.invitation.findMany.mockRejectedValue(new Error('Database error'))

      const { req, res } = createMocks({
        method: 'GET',
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(500)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toBe('Internal server error')
    })

    it('should handle invalid JSON in request body', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: 'invalid json',
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(400)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toContain('Invalid request')
    })

    it('should return 405 for unsupported methods', async () => {
      const { req, res } = createMocks({
        method: 'DELETE',
      })

      await handler(req, res)

      expect(res._getStatusCode()).toBe(405)
      const responseData = JSON.parse(res._getData())
      expect(responseData.error).toBe('Method not allowed')
    })
  })
})