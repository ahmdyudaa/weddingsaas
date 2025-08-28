'use client'

import { useState, useEffect } from 'react'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  HiEye,
  HiShare,
  HiUsers,
  HiTrendingUp,
  HiRefresh,
  HiCalendar,
  HiChartBar,
  HiGlobe,
  HiClock
} from 'react-icons/hi'

interface InvitationAnalytics {
  id: string
  title: string
  brideName: string
  groomName: string
  eventDate: string
  status: string
  analytics: {
    views: number
    shares: number
    totalRSVPs: number
    attendingRSVPs: number
    responseRate: number
  }
}

interface AnalyticsSummary {
  totalInvitations: number
  totalViews: number
  totalShares: number
  totalRSVPs: number
  totalAttending: number
  averageResponseRate: number
}

interface DailyMetric {
  date: string
  views: number
  rsvps: number
}

export default function AnalyticsPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const [analytics, setAnalytics] = useState<{
    summary: AnalyticsSummary
    invitations: InvitationAnalytics[]
    dailyMetrics: DailyMetric[]
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30d')

  useEffect(() => {
    if (isAuthenticated) {
      fetchAnalytics()
    }
  }, [isAuthenticated, timeRange])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/analytics?type=user&timeRange=${timeRange}`)
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      } else {
        console.error('Failed to fetch analytics')
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const timeRangeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: '1y', label: 'Last year' }
  ]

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

  if (loading || !analytics) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600">Track your invitation performance and engagement</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={timeRange}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              {timeRangeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Button onClick={fetchAnalytics}>
              <HiRefresh className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiEye className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{analytics.summary.totalViews.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Views</p>
                  <p className="text-xs text-blue-600">
                    {analytics.summary.totalInvitations > 0 
                      ? Math.round(analytics.summary.totalViews / analytics.summary.totalInvitations)
                      : 0} avg per invitation
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiShare className="h-8 w-8 text-purple-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{analytics.summary.totalShares.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Shares</p>
                  <p className="text-xs text-purple-600">
                    {analytics.summary.totalViews > 0 
                      ? Math.round((analytics.summary.totalShares / analytics.summary.totalViews) * 100)
                      : 0}% share rate
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiUsers className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{analytics.summary.totalRSVPs.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total RSVPs</p>
                  <p className="text-xs text-green-600">{analytics.summary.totalAttending} attending</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiTrendingUp className="h-8 w-8 text-pink-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{analytics.summary.averageResponseRate.toFixed(1)}%</p>
                  <p className="text-sm text-gray-600">Response Rate</p>
                  <p className="text-xs text-pink-600">Average across all invitations</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
              <CardDescription>Views and RSVPs over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                <div className="text-center">
                  <HiChartBar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">Performance Chart</p>
                  <p className="text-sm text-gray-500">
                    Interactive chart showing views and RSVPs over time
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Chart implementation with Chart.js or similar library
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Performing Invitations */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Invitations</CardTitle>
              <CardDescription>Your most viewed invitations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.invitations
                  .sort((a, b) => b.analytics.views - a.analytics.views)
                  .slice(0, 5)
                  .map((invitation) => (
                    <div key={invitation.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{invitation.title}</div>
                        <div className="text-sm text-gray-600">
                          {invitation.brideName} & {invitation.groomName}
                        </div>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <HiCalendar className="w-3 h-3 mr-1" />
                          {new Date(invitation.eventDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {invitation.analytics.views} views
                        </div>
                        <div className="text-xs text-gray-600">
                          {invitation.analytics.totalRSVPs} RSVPs
                        </div>
                        <div className="text-xs text-green-600">
                          {invitation.analytics.responseRate.toFixed(1)}% response rate
                        </div>
                      </div>
                    </div>
                  ))}
                
                {analytics.invitations.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No invitations yet</p>
                    <p className="text-sm text-gray-400">Create your first invitation to see analytics</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invitation Details Table */}
        <Card>
          <CardHeader>
            <CardTitle>Invitation Analytics</CardTitle>
            <CardDescription>Detailed performance metrics for all your invitations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Invitation</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Views</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Shares</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">RSVPs</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Response Rate</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.invitations.map((invitation) => (
                    <tr key={invitation.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">{invitation.title}</div>
                          <div className="text-sm text-gray-600">
                            {invitation.brideName} & {invitation.groomName}
                          </div>
                          <div className="flex items-center text-xs text-gray-500 mt-1">
                            <HiCalendar className="w-3 h-3 mr-1" />
                            {new Date(invitation.eventDate).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={
                          invitation.status === 'published' 
                            ? 'bg-green-100 text-green-800'
                            : invitation.status === 'draft'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }>
                          {invitation.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <HiEye className="w-4 h-4 mr-1 text-blue-600" />
                          {invitation.analytics.views}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <HiShare className="w-4 h-4 mr-1 text-purple-600" />
                          {invitation.analytics.shares}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">
                          <div className="flex items-center text-gray-900">
                            <HiUsers className="w-4 h-4 mr-1 text-green-600" />
                            {invitation.analytics.attendingRSVPs} / {invitation.analytics.totalRSVPs}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900">
                            {invitation.analytics.responseRate.toFixed(1)}%
                          </div>
                          <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${Math.min(invitation.analytics.responseRate, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Button variant="outline" size="sm">
                          <HiChartBar className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {analytics.invitations.length === 0 && (
              <div className="text-center py-12">
                <HiChartBar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 mb-2">No invitations found</p>
                <p className="text-sm text-gray-400">
                  Create your first invitation to start tracking analytics
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analytics Tips */}
        <Card>
          <CardHeader>
            <CardTitle>Analytics Tips</CardTitle>
            <CardDescription>Improve your invitation performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                  <HiTrendingUp className="w-4 h-4 mr-2 text-green-600" />
                  Increase Views
                </h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Share your invitation on multiple social platforms</li>
                  <li>• Send personal messages with invitation links</li>
                  <li>• Use compelling preview images and titles</li>
                  <li>• Share early to build anticipation</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                  <HiUsers className="w-4 h-4 mr-2 text-blue-600" />
                  Improve RSVP Rates
                </h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Make RSVP process simple and quick</li>
                  <li>• Include clear event details and venue info</li>
                  <li>• Send gentle reminders to non-responders</li>
                  <li>• Provide multiple contact options</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}