import { createMocks } from 'node-mocks-http'
import handler from '@/app/api/auth/signup/route'
import { PrismaClient } from '@prisma/client'

// Mock Prisma
jest.mock('@prisma/client')
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  $disconnect: jest.fn(),
}

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: mockPrisma,
}))

describe('/api/auth/signup', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should create a new user successfully', async () => {
    const userData = {
      email: 'test@example.com',
      name: 'Test User',
      password: 'SecurePassword123!'
    }

    mockPrisma.user.findUnique.mockResolvedValue(null)
    mockPrisma.user.create.mockResolvedValue({
      id: 'user-123',
      email: userData.email,
      name: userData.name,
      emailVerified: null,
      planType: 'FREE',
      createdAt: new Date(),
    })

    const { req, res } = createMocks({
      method: 'POST',
      body: userData,
    })

    await handler(req, res)

    expect(res._getStatusCode()).toBe(201)
    const responseData = JSON.parse(res._getData())
    expect(responseData.success).toBe(true)
    expect(responseData.user.email).toBe(userData.email)
    expect(mockPrisma.user.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        email: userData.email,
        name: userData.name,
        planType: 'FREE',
      })
    })
  })

  it('should return error if user already exists', async () => {
    const userData = {
      email: 'existing@example.com',
      name: 'Existing User',
      password: 'Password123!'
    }

    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'existing-user',
      email: userData.email,
    })

    const { req, res } = createMocks({
      method: 'POST',
      body: userData,
    })

    await handler(req, res)

    expect(res._getStatusCode()).toBe(400)
    const responseData = JSON.parse(res._getData())
    expect(responseData.error).toBe('User already exists')
    expect(mockPrisma.user.create).not.toHaveBeenCalled()
  })

  it('should validate email format', async () => {
    const userData = {
      email: 'invalid-email',
      name: 'Test User',
      password: 'Password123!'
    }

    const { req, res } = createMocks({
      method: 'POST',
      body: userData,
    })

    await handler(req, res)

    expect(res._getStatusCode()).toBe(400)
    const responseData = JSON.parse(res._getData())
    expect(responseData.error).toContain('Invalid email format')
  })

  it('should validate password strength', async () => {
    const userData = {
      email: 'test@example.com',
      name: 'Test User',
      password: '123' // Too weak
    }

    const { req, res } = createMocks({
      method: 'POST',
      body: userData,
    })

    await handler(req, res)

    expect(res._getStatusCode()).toBe(400)
    const responseData = JSON.parse(res._getData())
    expect(responseData.error).toContain('Password must be at least')
  })

  it('should handle missing required fields', async () => {
    const userData = {
      email: 'test@example.com',
      // Missing name and password
    }

    const { req, res } = createMocks({
      method: 'POST',
      body: userData,
    })

    await handler(req, res)

    expect(res._getStatusCode()).toBe(400)
    const responseData = JSON.parse(res._getData())
    expect(responseData.error).toContain('required')
  })

  it('should handle database errors gracefully', async () => {
    const userData = {
      email: 'test@example.com',
      name: 'Test User',
      password: 'SecurePassword123!'
    }

    mockPrisma.user.findUnique.mockRejectedValue(new Error('Database connection failed'))

    const { req, res } = createMocks({
      method: 'POST',
      body: userData,
    })

    await handler(req, res)

    expect(res._getStatusCode()).toBe(500)
    const responseData = JSON.parse(res._getData())
    expect(responseData.error).toBe('Internal server error')
  })

  it('should only accept POST method', async () => {
    const { req, res } = createMocks({
      method: 'GET',
    })

    await handler(req, res)

    expect(res._getStatusCode()).toBe(405)
    const responseData = JSON.parse(res._getData())
    expect(responseData.error).toBe('Method not allowed')
  })
})