// Wedding SaaS Performance Monitoring Configuration
// Sentry configuration for error tracking and performance monitoring

import { init, configureScope } from '@sentry/nextjs'
import { CaptureConsole } from '@sentry/integrations'

// Environment-specific configuration
const isProduction = process.env.NODE_ENV === 'production'
const isDevelopment = process.env.NODE_ENV === 'development'

// Initialize Sentry
init({
  dsn: process.env.SENTRY_DSN,
  
  // Environment setup
  environment: process.env.NODE_ENV,
  
  // Performance monitoring
  tracesSampleRate: isProduction ? 0.1 : 1.0, // Sample 10% of transactions in production
  
  // Error sampling
  sampleRate: isProduction ? 0.8 : 1.0, // Sample 80% of errors in production
  
  // Session replay (for debugging user interactions)
  replaysSessionSampleRate: isProduction ? 0.1 : 0.5,
  replaysOnErrorSampleRate: 1.0, // Capture 100% of sessions with errors
  
  // Enable console logging capture
  integrations: [
    new CaptureConsole({
      levels: ['error', 'warn'],
    }),
  ],
  
  // Filter out sensitive data
  beforeSend(event) {
    // Don't send events in development unless explicitly enabled
    if (isDevelopment && !process.env.SENTRY_ENABLE_DEV) {
      return null
    }
    
    // Filter out sensitive information
    if (event.request?.headers) {
      delete event.request.headers['authorization']
      delete event.request.headers['cookie']
    }
    
    // Filter out password fields from form data
    if (event.request?.data && typeof event.request.data === 'object') {
      const filteredData = { ...event.request.data }
      delete filteredData.password
      delete filteredData.confirmPassword
      delete filteredData.token
      event.request.data = filteredData
    }
    
    return event
  },
  
  // Custom error filtering
  beforeSendTransaction(event) {
    // Skip health check endpoints
    if (event.transaction?.includes('/api/health')) {
      return null
    }
    
    return event
  },
  
  // Release tracking
  release: process.env.VERCEL_GIT_COMMIT_SHA || process.env.npm_package_version,
  
  // Debug mode for development
  debug: isDevelopment,
  
  // Custom tags
  initialScope: {
    tags: {
      component: 'wedding-saas',
    },
  },
})

// Configure additional context
configureScope((scope) => {
  scope.setTag('app', 'wedding-saas')
  scope.setContext('app_info', {
    name: 'Wedding SaaS Platform',
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV,
  })
})

// Custom error boundaries and utilities
export class ErrorBoundary extends Error {
  constructor(message: string, public context?: Record<string, any>) {
    super(message)
    this.name = 'ErrorBoundary'
  }
}

// Performance monitoring utilities
export const performanceUtils = {
  // Mark the start of a custom performance measurement
  markStart: (name: string) => {
    if (typeof performance !== 'undefined') {
      performance.mark(`${name}-start`)
    }
  },
  
  // Mark the end and measure duration
  markEnd: (name: string) => {
    if (typeof performance !== 'undefined') {
      performance.mark(`${name}-end`)
      try {
        performance.measure(name, `${name}-start`, `${name}-end`)
        const measure = performance.getEntriesByName(name)[0]
        
        // Send to Sentry if duration is significant
        if (measure.duration > 1000) { // More than 1 second
          const { withScope, addBreadcrumb } = require('@sentry/nextjs')
          withScope((scope) => {
            scope.setTag('performance', 'slow_operation')
            scope.setContext('timing', {
              operation: name,
              duration: measure.duration,
              startTime: measure.startTime,
            })
            
            addBreadcrumb({
              message: `Slow operation detected: ${name}`,
              category: 'performance',
              level: 'warning',
              data: {
                duration: measure.duration,
              },
            })
          })
        }
        
        return measure.duration
      } catch (error) {
        console.warn('Performance measurement failed:', error)
      }
    }
    return 0
  },
  
  // Track database query performance
  trackDbQuery: (queryName: string, duration: number, metadata?: Record<string, any>) => {
    if (duration > 500) { // Queries taking more than 500ms
      const { withScope, addBreadcrumb } = require('@sentry/nextjs')
      withScope((scope) => {
        scope.setTag('db_performance', 'slow_query')
        scope.setContext('db_query', {
          name: queryName,
          duration,
          ...metadata,
        })
        
        addBreadcrumb({
          message: `Slow database query: ${queryName}`,
          category: 'db',
          level: 'warning',
          data: {
            duration,
            query: queryName,
            ...metadata,
          },
        })
      })
    }
  },
  
  // Track API endpoint performance
  trackApiEndpoint: (endpoint: string, method: string, duration: number, statusCode: number) => {
    const { withScope, addBreadcrumb } = require('@sentry/nextjs')
    
    withScope((scope) => {
      scope.setTag('api_endpoint', endpoint)
      scope.setTag('http_method', method)
      scope.setTag('status_code', statusCode.toString())
      
      scope.setContext('api_performance', {
        endpoint,
        method,
        duration,
        statusCode,
      })
      
      // Log slow endpoints
      if (duration > 2000) {
        addBreadcrumb({
          message: `Slow API endpoint: ${method} ${endpoint}`,
          category: 'api',
          level: 'warning',
          data: {
            duration,
            statusCode,
          },
        })
      }
      
      // Log errors
      if (statusCode >= 500) {
        addBreadcrumb({
          message: `API error: ${method} ${endpoint}`,
          category: 'api',
          level: 'error',
          data: {
            duration,
            statusCode,
          },
        })
      }
    })
  },
}

// User context utilities
export const userUtils = {
  // Set user context for error tracking
  setUserContext: (user: { id: string; email?: string; name?: string; planType?: string }) => {
    configureScope((scope) => {
      scope.setUser({
        id: user.id,
        email: user.email,
        username: user.name,
      })
      
      scope.setTag('plan_type', user.planType || 'unknown')
      
      scope.setContext('user_details', {
        id: user.id,
        planType: user.planType,
        hasEmail: !!user.email,
      })
    })
  },
  
  // Clear user context (on logout)
  clearUserContext: () => {
    configureScope((scope) => {
      scope.clear()
    })
  },
  
  // Track user actions
  trackUserAction: (action: string, metadata?: Record<string, any>) => {
    const { addBreadcrumb } = require('@sentry/nextjs')
    
    addBreadcrumb({
      message: `User action: ${action}`,
      category: 'user_interaction',
      level: 'info',
      data: {
        action,
        timestamp: new Date().toISOString(),
        ...metadata,
      },
    })
  },
}

// Custom error reporting
export const errorUtils = {
  // Report business logic errors
  reportError: (error: Error, context?: Record<string, any>) => {
    const { withScope, captureException } = require('@sentry/nextjs')
    
    withScope((scope) => {
      if (context) {
        scope.setContext('error_context', context)
      }
      
      scope.setLevel('error')
      captureException(error)
    })
  },
  
  // Report warning-level issues
  reportWarning: (message: string, context?: Record<string, any>) => {
    const { withScope, captureMessage } = require('@sentry/nextjs')
    
    withScope((scope) => {
      if (context) {
        scope.setContext('warning_context', context)
      }
      
      scope.setLevel('warning')
      captureMessage(message)
    })
  },
  
  // Report info-level events
  reportInfo: (message: string, context?: Record<string, any>) => {
    const { withScope, captureMessage } = require('@sentry/nextjs')
    
    withScope((scope) => {
      if (context) {
        scope.setContext('info_context', context)
      }
      
      scope.setLevel('info')
      captureMessage(message)
    })
  },
}

// Export configuration for next.config.js
export const sentryConfig = {
  // Suppress source map uploading logs during build
  silent: true,
  
  // Organization and project (configure these in your Sentry dashboard)
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  
  // Authentication token for uploading source maps
  authToken: process.env.SENTRY_AUTH_TOKEN,
  
  // Source maps configuration
  widenClientFileUpload: true,
  transpileClientSDK: true,
  tunnelRoute: '/monitoring',
  hideSourceMaps: true,
  disableLogger: isProduction,
}

// Health check integration
export const healthCheck = {
  // Check if monitoring is working
  testMonitoring: () => {
    try {
      const { captureMessage } = require('@sentry/nextjs')
      captureMessage('Wedding SaaS monitoring health check', 'info')
      return { status: 'ok', timestamp: new Date().toISOString() }
    } catch (error) {
      return { status: 'error', error: error.message, timestamp: new Date().toISOString() }
    }
  },
  
  // Get monitoring status
  getStatus: () => {
    return {
      enabled: !!process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      release: process.env.VERCEL_GIT_COMMIT_SHA || process.env.npm_package_version,
      timestamp: new Date().toISOString(),
    }
  },
}