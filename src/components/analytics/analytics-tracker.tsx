'use client'

import { useEffect, useRef } from 'react'

interface AnalyticsTrackerProps {
  invitationId: string
  userId?: string
  event?: string
  data?: Record<string, any>
}

interface TrackingOptions {
  trackViews?: boolean
  trackScrollDepth?: boolean
  trackTimeOnPage?: boolean
  trackClicks?: boolean
}

export default function AnalyticsTracker({ 
  invitationId, 
  userId, 
  event = 'view',
  data = {} 
}: AnalyticsTrackerProps) {
  const tracked = useRef(false)
  const startTime = useRef(Date.now())
  const maxScrollDepth = useRef(0)

  useEffect(() => {
    if (tracked.current || !invitationId) return
    
    // Track initial page view
    trackEvent(event, data)
    tracked.current = true

    // Set up scroll depth tracking
    const handleScroll = () => {
      const scrollDepth = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      )
      
      if (scrollDepth > maxScrollDepth.current) {
        maxScrollDepth.current = scrollDepth
        
        // Track significant scroll milestones
        if (scrollDepth >= 25 && maxScrollDepth.current < 25) {
          trackEvent('scroll_25', { scrollDepth: 25 })
        } else if (scrollDepth >= 50 && maxScrollDepth.current < 50) {
          trackEvent('scroll_50', { scrollDepth: 50 })
        } else if (scrollDepth >= 75 && maxScrollDepth.current < 75) {
          trackEvent('scroll_75', { scrollDepth: 75 })
        } else if (scrollDepth >= 90 && maxScrollDepth.current < 90) {
          trackEvent('scroll_90', { scrollDepth: 90 })
        }
      }
    }

    // Set up time tracking
    let timeTracker: NodeJS.Timeout
    const trackTimeOnPage = () => {
      const timeSpent = Date.now() - startTime.current
      
      // Track time milestones (30s, 1m, 2m, 5m)
      if (timeSpent >= 30000) {
        trackEvent('time_30s', { timeSpent: 30 })
        clearInterval(timeTracker)
        
        timeTracker = setTimeout(() => {
          trackEvent('time_1m', { timeSpent: 60 })
          
          timeTracker = setTimeout(() => {
            trackEvent('time_2m', { timeSpent: 120 })
            
            timeTracker = setTimeout(() => {
              trackEvent('time_5m', { timeSpent: 300 })
            }, 180000) // 3 more minutes
          }, 60000) // 1 more minute
        }, 30000) // 30 more seconds
      }
    }

    // Set up click tracking for important elements
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      
      // Track clicks on important elements
      if (target.matches('[data-track-click]')) {
        const element = target.getAttribute('data-track-click')
        trackEvent('click', { element, text: target.textContent?.substring(0, 100) })
      }
      
      // Track RSVP button clicks
      if (target.matches('[data-rsvp-button]')) {
        trackEvent('rsvp_click', { button: target.getAttribute('data-rsvp-button') })
      }
      
      // Track social share clicks
      if (target.matches('[data-share-button]')) {
        trackEvent('share_click', { platform: target.getAttribute('data-share-button') })
      }
      
      // Track directions/map clicks
      if (target.matches('[data-directions-button]')) {
        trackEvent('directions_click', { service: target.getAttribute('data-directions-button') })
      }
    }

    // Add event listeners
    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('click', handleClick)
    
    // Start time tracking
    timeTracker = setTimeout(trackTimeOnPage, 30000)

    // Track page exit
    const handleBeforeUnload = () => {
      const timeSpent = Math.round((Date.now() - startTime.current) / 1000)
      trackEvent('page_exit', { 
        timeSpent, 
        maxScrollDepth: maxScrollDepth.current 
      })
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('click', handleClick)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      if (timeTracker) clearTimeout(timeTracker)
    }
  }, [invitationId, event, data])

  const trackEvent = async (eventType: string, eventData: Record<string, any> = {}) => {
    try {
      await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event: eventType,
          invitationId,
          data: {
            ...eventData,
            userId,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            referrer: document.referrer
          }
        })
      })
    } catch (error) {
      console.error('Analytics tracking error:', error)
    }
  }

  return null // This component doesn't render anything
}

// Helper hook for manual event tracking
export function useAnalytics(invitationId: string) {
  const trackEvent = async (event: string, data: Record<string, any> = {}) => {
    try {
      await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event,
          invitationId,
          data: {
            ...data,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
          }
        })
      })
    } catch (error) {
      console.error('Analytics tracking error:', error)
    }
  }

  return { trackEvent }
}

// Component to track specific interactions
interface InteractionTrackerProps {
  invitationId: string
  event: string
  data?: Record<string, any>
  children: React.ReactNode
  onClick?: () => void
}

export function InteractionTracker({ 
  invitationId, 
  event, 
  data = {}, 
  children, 
  onClick 
}: InteractionTrackerProps) {
  const { trackEvent } = useAnalytics(invitationId)

  const handleClick = () => {
    trackEvent(event, data)
    if (onClick) onClick()
  }

  return (
    <div onClick={handleClick} style={{ display: 'contents' }}>
      {children}
    </div>
  )
}