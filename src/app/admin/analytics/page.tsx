'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/admin-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  HiEye,
  HiShare,
  HiUsers,
  HiTrendingUp,
  HiTrendingDown,
  HiRefresh,
  HiCalendar,
  HiChartBar,
  HiGlobe,
  HiCurrencyDollar,
  HiTemplate,
  HiMail
} from 'react-icons/hi'

interface AdminAnalytics {
  overview: {
    totalUsers: number
    totalInvitations: number
    totalRSVPs: number
    totalRevenue: number
    newUsers: number
    newInvitations: number
    newRSVPs: number
    periodRevenue: number
  }
  topInvitations: Array<{
    id: string
    title: string
    brideName: string
    groomName: string
    user: { name: string; email: string }
    viewCount: number
    eventDate: string
  }>
  eventsByType: Array<{
    event: string
    _count: { event: number }
  }>
  dailyMetrics: Array<{
    date: string
    users: number
    invitations: number
    rsvps: number
    views: number
  }>
  timeRange: {
    startDate: string
    endDate: string
  }
}

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30d')

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/analytics?type=admin&timeRange=${timeRange}`)
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      } else {
        console.error('Failed to fetch admin analytics')
      }
    } catch (error) {
      console.error('Error fetching admin analytics:', error)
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

  const calculateGrowthRate = (current: number, total: number, timeRange: string) => {
    // Simplified growth calculation - in real app would compare with previous period
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365
    const averageDaily = current / days
    const projectedMonthly = averageDaily * 30
    const growthRate = total > 0 ? (projectedMonthly / total) * 100 : 0
    return Math.min(growthRate, 100) // Cap at 100%
  }

  if (loading || !analytics) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics & Insights</h1>
            <p className="text-gray-600">Platform performance and user engagement metrics</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={timeRange}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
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

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiUsers className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalUsers.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <div className="flex items-center text-xs mt-1">
                    <span className="text-green-600">+{analytics.overview.newUsers}</span>
                    <span className="text-gray-500 ml-1">this period</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiTemplate className="h-8 w-8 text-pink-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalInvitations.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Invitations</p>
                  <div className="flex items-center text-xs mt-1">
                    <span className="text-green-600">+{analytics.overview.newInvitations}</span>
                    <span className="text-gray-500 ml-1">this period</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiMail className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalRSVPs.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total RSVPs</p>
                  <div className="flex items-center text-xs mt-1">
                    <span className="text-green-600">+{analytics.overview.newRSVPs}</span>
                    <span className="text-gray-500 ml-1">this period</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiCurrencyDollar className="h-8 w-8 text-purple-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">${analytics.overview.totalRevenue.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <div className="flex items-center text-xs mt-1">
                    <span className="text-green-600">+${analytics.overview.periodRevenue.toLocaleString()}</span>
                    <span className="text-gray-500 ml-1">this period</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Growth Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>User Growth</CardTitle>
              <CardDescription>User acquisition and retention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">New Users</span>
                  <div className="flex items-center">
                    <span className="text-lg font-bold text-blue-600">{analytics.overview.newUsers}</span>
                    <HiTrendingUp className="w-4 h-4 text-green-600 ml-2" />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Growth Rate</span>
                  <span className="text-sm font-bold text-green-600">
                    +{calculateGrowthRate(analytics.overview.newUsers, analytics.overview.totalUsers, timeRange).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min(calculateGrowthRate(analytics.overview.newUsers, analytics.overview.totalUsers, timeRange), 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invitation Growth</CardTitle>
              <CardDescription>Content creation trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">New Invitations</span>
                  <div className="flex items-center">
                    <span className="text-lg font-bold text-pink-600">{analytics.overview.newInvitations}</span>
                    <HiTrendingUp className="w-4 h-4 text-green-600 ml-2" />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Avg per User</span>
                  <span className="text-sm font-bold text-pink-600">
                    {analytics.overview.totalUsers > 0 
                      ? (analytics.overview.totalInvitations / analytics.overview.totalUsers).toFixed(1)
                      : 0}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-pink-600 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min(calculateGrowthRate(analytics.overview.newInvitations, analytics.overview.totalInvitations, timeRange), 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Engagement Growth</CardTitle>
              <CardDescription>RSVP and interaction trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">New RSVPs</span>
                  <div className="flex items-center">
                    <span className="text-lg font-bold text-green-600">{analytics.overview.newRSVPs}</span>
                    <HiTrendingUp className="w-4 h-4 text-green-600 ml-2" />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">RSVP Rate</span>
                  <span className="text-sm font-bold text-green-600">
                    {analytics.overview.totalInvitations > 0 
                      ? Math.round((analytics.overview.totalRSVPs / analytics.overview.totalInvitations) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min(calculateGrowthRate(analytics.overview.newRSVPs, analytics.overview.totalRSVPs, timeRange), 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Platform Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Platform Activity</CardTitle>
              <CardDescription>Daily metrics over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                <div className="text-center">
                  <HiChartBar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">Activity Chart</p>
                  <p className="text-sm text-gray-500">
                    Daily users, invitations, and RSVPs
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Interactive chart with {analytics.dailyMetrics.length} data points
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Event Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>User Engagement</CardTitle>
              <CardDescription>Event type distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.eventsByType.map((eventType) => {
                  const total = analytics.eventsByType.reduce((sum, e) => sum + e._count.event, 0)
                  const percentage = total > 0 ? (eventType._count.event / total) * 100 : 0
                  
                  return (
                    <div key={eventType.event} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Badge className="capitalize">{eventType.event.replace('_', ' ')}</Badge>
                        <span className="text-sm text-gray-600">{eventType._count.event} events</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12 text-right">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )
                })}
                
                {analytics.eventsByType.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No events tracked yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Performing Invitations */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Invitations</CardTitle>
            <CardDescription>Most viewed invitations on the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Invitation</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Owner</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Event Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Views</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topInvitations.map((invitation) => (
                    <tr key={invitation.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">{invitation.title}</div>
                          <div className="text-sm text-gray-600">
                            {invitation.brideName} & {invitation.groomName}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <div className="text-sm text-gray-900">{invitation.user.name}</div>
                          <div className="text-xs text-gray-600">{invitation.user.email}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <HiCalendar className="w-4 h-4 mr-1" />
                          {new Date(invitation.eventDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <HiEye className="w-4 h-4 mr-1 text-blue-600" />
                          {invitation.viewCount}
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
            
            {analytics.topInvitations.length === 0 && (
              <div className="text-center py-12">
                <HiChartBar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500 mb-2">No invitation data available</p>
                <p className="text-sm text-gray-400">
                  Data will appear as users create and share invitations
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Platform Health Indicators */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Health</CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <HiTrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">
                  {analytics.overview.totalInvitations > 0 
                    ? ((analytics.overview.totalRSVPs / analytics.overview.totalInvitations) * 100).toFixed(1)
                    : 0}%
                </div>
                <div className="text-sm text-gray-600">Platform Engagement Rate</div>
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <HiUsers className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">
                  {analytics.overview.totalUsers > 0 
                    ? (analytics.overview.totalInvitations / analytics.overview.totalUsers).toFixed(1)
                    : 0}
                </div>
                <div className="text-sm text-gray-600">Avg Invitations per User</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <HiGlobe className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-600">
                  {analytics.eventsByType.find(e => e.event === 'view')?._count.event || 0}
                </div>
                <div className="text-sm text-gray-600">Total Page Views</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}