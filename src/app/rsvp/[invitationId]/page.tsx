'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import RSVPForm from '@/components/rsvp/rsvp-form'
import CountdownTimer from '@/components/ui/countdown-timer'
import VenueMap from '@/components/ui/venue-map'
import SocialShare from '@/components/social/social-share'
import { Card, CardContent } from '@/components/ui/card'
import { HiHeart, HiCalendar, HiLocationMarker, HiClock } from 'react-icons/hi'

interface InvitationData {
  id: string
  title: string
  brideName: string
  groomName: string
  eventDate: string
  eventTime: string
  venue: string
  address: string
  message?: string
}

export default function RSVPPage() {
  const params = useParams()
  const invitationId = params.invitationId as string
  
  const [invitation, setInvitation] = useState<InvitationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchInvitation = async () => {
      try {
        const response = await fetch(`/api/invitations/${invitationId}/public`)
        
        if (!response.ok) {
          throw new Error('Invitation not found')
        }
        
        const data = await response.json()
        setInvitation(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load invitation')
      } finally {
        setLoading(false)
      }
    }

    if (invitationId) {
      fetchInvitation()
    }
  }, [invitationId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="text-center p-8">
            <HiHeart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-gray-900 mb-2">
              Invitation Not Found
            </h1>
            <p className="text-gray-600">
              {error}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!invitation) {
    return null
  }

  const eventDate = new Date(invitation.eventDate)
  const eventDateTime = new Date(`${invitation.eventDate}T${invitation.eventTime}`)

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <HiHeart className="h-8 w-8 text-pink-600 mr-2" />
            <span className="text-2xl font-bold text-gray-900">Wedding Invitation</span>
          </div>
        </div>

        {/* Invitation Preview */}
        <Card className="max-w-4xl mx-auto mb-8">
          <CardContent className="p-8">
            <div className="text-center space-y-6">
              {/* Couple Names */}
              <div>
                <h1 className="text-4xl md:text-5xl font-serif text-gray-900 mb-2">
                  {invitation.brideName} & {invitation.groomName}
                </h1>
                <p className="text-xl text-gray-600">
                  {invitation.title}
                </p>
              </div>

              {/* Event Details */}
              <div className="grid md:grid-cols-3 gap-6 py-6">
                <div className="flex flex-col items-center">
                  <HiCalendar className="w-8 h-8 text-pink-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">Date</h3>
                  <p className="text-gray-600">
                    {eventDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <HiClock className="w-8 h-8 text-pink-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">Time</h3>
                  <p className="text-gray-600">
                    {eventDateTime.toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <HiLocationMarker className="w-8 h-8 text-pink-600 mb-2" />
                  <h3 className="font-semibold text-gray-900">Venue</h3>
                  <p className="text-gray-600 text-center">
                    {invitation.venue}
                  </p>
                  <p className="text-sm text-gray-500 text-center mt-1">
                    {invitation.address}
                  </p>
                </div>
              </div>

              {/* Welcome Message */}
              {invitation.message && (
                <div className="bg-pink-50 rounded-lg p-6">
                  <p className="text-gray-700 italic">
                    "{invitation.message}"
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Countdown Timer */}
        <CountdownTimer
          targetDate={invitation.eventDate}
          brideName={invitation.brideName}
          groomName={invitation.groomName}
          className="max-w-4xl mx-auto mb-8"
        />

        {/* Venue Map */}
        <VenueMap
          venue={invitation.venue}
          address={invitation.address}
          className="max-w-4xl mx-auto mb-8"
        />

        {/* RSVP Form */}
        <RSVPForm
          invitationId={invitation.id}
          brideName={invitation.brideName}
          groomName={invitation.groomName}
          eventDate={invitation.eventDate}
          onSuccess={() => {
            // Could add additional success actions here
            console.log('RSVP submitted successfully')
          }}
        />

        {/* Social Sharing */}
        <SocialShare
          invitationUrl={typeof window !== 'undefined' ? window.location.href : ''}
          brideName={invitation.brideName}
          groomName={invitation.groomName}
          eventDate={invitation.eventDate}
          className="max-w-2xl mx-auto mt-8"
        />

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>Powered by Wedding SaaS</p>
        </div>
      </div>
    </div>
  )
}