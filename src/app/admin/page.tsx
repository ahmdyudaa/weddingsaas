'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/admin-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  HiUsers, 
  HiTemplate, 
  HiCreditCard, 
  HiTrendingUp,
  HiExclamationCircle,
  HiCheckCircle,
  HiClock,
  HiRefresh,
  HiEye
} from 'react-icons/hi'

interface SystemStats {
  totalUsers: number
  activeUsers: number
  totalInvitations: number
  activeInvitations: number
  totalRevenue: number
  monthlyRevenue: number
  subscriptions: {
    free: number
    basic: number
    premium: number
    enterprise: number
  }
}

interface RecentActivity {
  id: string
  type: 'user_signup' | 'invitation_created' | 'subscription_upgrade' | 'rsvp_received'
  message: string
  timestamp: string
  user?: string
}

interface SystemHealth {
  database: 'healthy' | 'warning' | 'error'
  api: 'healthy' | 'warning' | 'error'
  email: 'healthy' | 'warning' | 'error'
  storage: 'healthy' | 'warning' | 'error'
  uptime: string
  responseTime: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalInvitations: 0,
    activeInvitations: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    subscriptions: { free: 0, basic: 0, premium: 0, enterprise: 0 }
  })
  
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    database: 'healthy',
    api: 'healthy',
    email: 'healthy',
    storage: 'healthy',
    uptime: '99.9%',
    responseTime: 145
  })
  
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Simulate API calls - in real app these would be actual API endpoints
      await Promise.all([
        fetchSystemStats(),
        fetchRecentActivity(),
        fetchSystemHealth()
      ])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSystemStats = async () => {
    // Mock data - in real app would fetch from API
    const mockStats: SystemStats = {
      totalUsers: 1247,
      activeUsers: 892,
      totalInvitations: 3456,
      activeInvitations: 1234,
      totalRevenue: 45670,
      monthlyRevenue: 12340,
      subscriptions: {
        free: 823,
        basic: 298,
        premium: 104,
        enterprise: 22
      }
    }
    setStats(mockStats)
  }

  const fetchRecentActivity = async () => {
    // Mock data - in real app would fetch from API
    const mockActivity: RecentActivity[] = [
      {
        id: '1',
        type: 'user_signup',
        message: 'New user registration',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        user: 'sarah.johnson@email.com'
      },
      {
        id: '2',
        type: 'subscription_upgrade',
        message: 'Upgraded to Premium plan',
        timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
        user: 'mike.chen@email.com'
      },
      {
        id: '3',
        type: 'invitation_created',
        message: 'New wedding invitation created',
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        user: 'emma.wilson@email.com'
      },
      {
        id: '4',
        type: 'rsvp_received',
        message: 'RSVP response received',
        timestamp: new Date(Date.now() - 67 * 60 * 1000).toISOString(),
        user: 'david.brown@email.com'
      }
    ]
    setRecentActivity(mockActivity)
  }

  const fetchSystemHealth = async () => {
    // Mock system health check
    setSystemHealth({
      database: 'healthy',
      api: 'healthy',
      email: 'warning',
      storage: 'healthy',
      uptime: '99.9%',
      responseTime: Math.floor(Math.random() * 100) + 100
    })
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_signup':
        return <HiUsers className="w-4 h-4 text-blue-600" />
      case 'invitation_created':
        return <HiTemplate className="w-4 h-4 text-pink-600" />
      case 'subscription_upgrade':
        return <HiCreditCard className="w-4 h-4 text-green-600" />
      case 'rsvp_received':
        return <HiCheckCircle className="w-4 h-4 text-purple-600" />
      default:
        return <HiClock className="w-4 h-4 text-gray-600" />
    }
  }

  const getHealthStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy':
        return <Badge className="bg-green-100 text-green-800">Healthy</Badge>
      case 'warning':
        return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>
      case 'error':
        return <Badge className="bg-red-100 text-red-800">Error</Badge>
      default:
        return <Badge>Unknown</Badge>
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`
    }
  }

  if (loading) {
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
            <h1 className="text-2xl font-bold text-gray-900">System Overview</h1>
            <p className="text-gray-600">Monitor your Wedding SaaS platform performance</p>
          </div>
          <Button onClick={fetchDashboardData}>
            <HiRefresh className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiUsers className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-xs text-green-600">{stats.activeUsers} active</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiTemplate className="h-8 w-8 text-pink-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalInvitations.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Invitations</p>
                  <p className="text-xs text-green-600">{stats.activeInvitations} active</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiCreditCard className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-xs text-green-600">${stats.monthlyRevenue.toLocaleString()} this month</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiTrendingUp className="h-8 w-8 text-purple-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{systemHealth.uptime}</p>
                  <p className="text-sm text-gray-600">Uptime</p>
                  <p className="text-xs text-green-600">{systemHealth.responseTime}ms avg</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Subscription Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Subscription Plans</CardTitle>
              <CardDescription>Distribution of active subscriptions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Free</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gray-600 h-2 rounded-full" 
                        style={{ width: `${(stats.subscriptions.free / stats.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{stats.subscriptions.free}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Basic</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(stats.subscriptions.basic / stats.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{stats.subscriptions.basic}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Premium</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-pink-600 h-2 rounded-full" 
                        style={{ width: `${(stats.subscriptions.premium / stats.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{stats.subscriptions.premium}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enterprise</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full" 
                        style={{ width: `${(stats.subscriptions.enterprise / stats.totalUsers) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600">{stats.subscriptions.enterprise}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* System Health */}
          <Card>
            <CardHeader>
              <CardTitle>System Health</CardTitle>
              <CardDescription>Real-time status of system components</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Database</span>
                  {getHealthStatusBadge(systemHealth.database)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">API Server</span>
                  {getHealthStatusBadge(systemHealth.api)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Email Service</span>
                  {getHealthStatusBadge(systemHealth.email)}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">File Storage</span>
                  {getHealthStatusBadge(systemHealth.storage)}
                </div>
                
                {systemHealth.email === 'warning' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-4">
                    <div className="flex">
                      <HiExclamationCircle className="w-5 h-5 text-yellow-600 mr-2" />
                      <div className="text-sm">
                        <p className="font-medium text-yellow-800">Email Service Warning</p>
                        <p className="text-yellow-700">High delivery queue detected. Monitoring closely.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest platform activities and events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  {getActivityIcon(activity.type)}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-600">{activity.user}</p>
                  </div>
                  <span className="text-xs text-gray-500">{formatTimeAgo(activity.timestamp)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <Button variant="outline" size="sm">
                <HiEye className="w-4 h-4 mr-2" />
                View All Activity
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}