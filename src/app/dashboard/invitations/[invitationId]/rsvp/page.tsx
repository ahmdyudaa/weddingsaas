'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  HiCheck, 
  HiX, 
  HiHeart, 
  HiUsers, 
  HiMail, 
  HiPhone,
  HiDownload,
  HiRefresh,
  HiShare
} from 'react-icons/hi'

interface RSVP {
  id: string
  guestName: string
  email: string
  phone?: string
  attendance: 'attending' | 'not_attending' | 'maybe'
  guestCount: number
  dietaryRestrictions?: string
  message?: string
  createdAt: string
  updatedAt: string
}

interface RSVPSummary {
  total: number
  attending: number
  notAttending: number
  maybe: number
  totalGuests: number
}

export default function RSVPManagementPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const params = useParams()
  const invitationId = params.invitationId as string
  
  const [rsvps, setRSVPs] = useState<RSVP[]>([])
  const [summary, setSummary] = useState<RSVPSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRSVPs = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/rsvp?invitationId=${invitationId}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch RSVPs')
      }
      
      const data = await response.json()
      setRSVPs(data.rsvps)
      setSummary(data.summary)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load RSVPs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && invitationId) {
      fetchRSVPs()
    }
  }, [isAuthenticated, invitationId])

  const getAttendanceIcon = (attendance: string) => {
    switch (attendance) {
      case 'attending':
        return <HiCheck className="w-4 h-4" />
      case 'not_attending':
        return <HiX className="w-4 h-4" />
      case 'maybe':
        return <HiHeart className="w-4 h-4" />
      default:
        return null
    }
  }

  const getAttendanceBadge = (attendance: string) => {
    switch (attendance) {
      case 'attending':
        return <Badge className="bg-green-100 text-green-800">Attending</Badge>
      case 'not_attending':
        return <Badge className="bg-red-100 text-red-800">Not Attending</Badge>
      case 'maybe':
        return <Badge className="bg-yellow-100 text-yellow-800">Maybe</Badge>
      default:
        return <Badge>Unknown</Badge>
    }
  }

  const handleExportCSV = () => {
    const csvContent = [
      ['Guest Name', 'Email', 'Phone', 'Attendance', 'Guest Count', 'Dietary Restrictions', 'Message', 'RSVP Date'],
      ...rsvps.map(rsvp => [
        rsvp.guestName,
        rsvp.email,
        rsvp.phone || '',
        rsvp.attendance,
        rsvp.guestCount.toString(),
        rsvp.dietaryRestrictions || '',
        rsvp.message || '',
        new Date(rsvp.createdAt).toLocaleDateString()
      ])
    ].map(row => row.map(field => `"${field}"`).join(',')).join('\\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `rsvp-responses-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const shareRSVPLink = () => {
    const rsvpUrl = `${window.location.origin}/rsvp/${invitationId}`
    navigator.clipboard.writeText(rsvpUrl)
    // Could add a toast notification here
    alert('RSVP link copied to clipboard!')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">RSVP Management</h1>
            <p className="text-gray-600">Track and manage your wedding responses</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={shareRSVPLink}>
              <HiShare className="mr-2 h-4 w-4" />
              Share RSVP Link
            </Button>
            <Button variant="outline" onClick={fetchRSVPs}>
              <HiRefresh className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button variant="outline" onClick={handleExportCSV} disabled={rsvps.length === 0}>
              <HiDownload className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <HiUsers className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
                    <p className="text-sm text-gray-600">Total Responses</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <HiCheck className="h-8 w-8 text-green-600 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{summary.attending}</p>
                    <p className="text-sm text-gray-600">Attending</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <HiX className="h-8 w-8 text-red-600 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{summary.notAttending}</p>
                    <p className="text-sm text-gray-600">Not Attending</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <HiHeart className="h-8 w-8 text-yellow-600 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{summary.maybe}</p>
                    <p className="text-sm text-gray-600">Maybe</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <HiUsers className="h-8 w-8 text-purple-600 mr-3" />
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{summary.totalGuests}</p>
                    <p className="text-sm text-gray-600">Total Guests</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* RSVP List */}
        <Card>
          <CardHeader>
            <CardTitle>RSVP Responses</CardTitle>
            <CardDescription>
              All responses from your guests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading RSVPs...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600">{error}</p>
                <Button onClick={fetchRSVPs} className="mt-4">
                  Try Again
                </Button>
              </div>
            ) : rsvps.length === 0 ? (
              <div className="text-center py-8">
                <HiMail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No RSVP responses yet</p>
                <p className="text-sm text-gray-500">Share your RSVP link to start receiving responses</p>
              </div>
            ) : (
              <div className="space-y-4">
                {rsvps.map((rsvp) => (
                  <div key={rsvp.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-gray-900">{rsvp.guestName}</h3>
                          {getAttendanceBadge(rsvp.attendance)}
                          {rsvp.attendance === 'attending' && (
                            <span className="text-sm text-gray-600">
                              ({rsvp.guestCount} guest{rsvp.guestCount > 1 ? 's' : ''})
                            </span>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <HiMail className="w-4 h-4 mr-2" />
                            {rsvp.email}
                          </div>
                          {rsvp.phone && (
                            <div className="flex items-center">
                              <HiPhone className="w-4 h-4 mr-2" />
                              {rsvp.phone}
                            </div>
                          )}
                        </div>

                        {rsvp.dietaryRestrictions && (
                          <div className="mt-2">
                            <span className="text-sm font-medium text-gray-700">Dietary restrictions: </span>
                            <span className="text-sm text-gray-600">{rsvp.dietaryRestrictions}</span>
                          </div>
                        )}

                        {rsvp.message && (
                          <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                            <span className="text-sm font-medium text-gray-700">Message: </span>
                            <span className="text-sm text-gray-600 italic">"{rsvp.message}"</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="text-right text-sm text-gray-500">
                        <p>RSVP on {new Date(rsvp.createdAt).toLocaleDateString()}</p>
                        {rsvp.updatedAt !== rsvp.createdAt && (
                          <p>Updated {new Date(rsvp.updatedAt).toLocaleDateString()}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}