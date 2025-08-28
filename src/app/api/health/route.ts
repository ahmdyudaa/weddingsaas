import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const healthCheck = {
      timestamp: new Date().toISOString(),
      status: 'healthy',
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
      services: {
        database: 'unknown',
        redis: 'unknown',
        storage: 'unknown'
      }
    }

    // Check database connection
    try {
      await prisma.$queryRaw`SELECT 1`
      healthCheck.services.database = 'healthy'
    } catch (error) {
      healthCheck.services.database = 'unhealthy'
      healthCheck.status = 'degraded'
    }

    // Check Redis connection (if configured)
    if (process.env.REDIS_URL) {
      try {
        // TODO: Add Redis health check if Redis is implemented
        healthCheck.services.redis = 'healthy'
      } catch (error) {
        healthCheck.services.redis = 'unhealthy'
        healthCheck.status = 'degraded'
      }
    } else {
      healthCheck.services.redis = 'not_configured'
    }

    // Check storage service (AWS S3 or Cloudinary)
    if (process.env.AWS_S3_BUCKET || process.env.CLOUDINARY_CLOUD_NAME) {
      try {
        // TODO: Add storage service health check
        healthCheck.services.storage = 'healthy'
      } catch (error) {
        healthCheck.services.storage = 'unhealthy'
        healthCheck.status = 'degraded'
      }
    } else {
      healthCheck.services.storage = 'not_configured'
    }

    // Return appropriate HTTP status
    const httpStatus = healthCheck.status === 'healthy' ? 200 : 
                      healthCheck.status === 'degraded' ? 200 : 503

    return NextResponse.json(healthCheck, { status: httpStatus })

  } catch (error) {
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      status: 'unhealthy',
      error: 'Health check failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 503 })
  }
}

// Simple ping endpoint
export async function HEAD(request: NextRequest) {
  return new NextResponse(null, { status: 200 })
}