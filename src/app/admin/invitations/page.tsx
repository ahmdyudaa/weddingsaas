'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/admin-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  HiSearch,
  HiFilter,
  HiEye,
  HiTrash,
  HiCalendar,
  HiLocationMarker,
  HiHeart,
  HiUsers,
  HiMail,
  HiShare,
  HiChartBar
} from 'react-icons/hi'

interface Invitation {
  id: string
  title: string
  brideName: string
  groomName: string
  eventDate: string
  venue: string
  status: 'draft' | 'published' | 'expired'
  ownerEmail: string
  ownerPlan: 'FREE' | 'BASIC' | 'PREMIUM' | 'ENTERPRISE'
  createdAt: string
  publishedAt?: string
  totalRSVPs: number
  attendingRSVPs: number
  totalViews: number
  totalShares: number
}

export default function InvitationsManagementPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPlan, setFilterPlan] = useState<string>('all')

  useEffect(() => {
    fetchInvitations()
  }, [])

  const fetchInvitations = async () => {
    try {
      setLoading(true)
      // Mock data - in real app would fetch from API
      const mockInvitations: Invitation[] = [
        {
          id: '1',
          title: 'Sarah & John Wedding',
          brideName: 'Sarah',
          groomName: 'John',
          eventDate: '2025-06-15',
          venue: 'Grand Ballroom Hotel',
          status: 'published',
          ownerEmail: 'sarah.johnson@email.com',
          ownerPlan: 'PREMIUM',
          createdAt: '2024-11-01',
          publishedAt: '2024-11-05',
          totalRSVPs: 87,
          attendingRSVPs: 72,
          totalViews: 234,
          totalShares: 45
        },
        {
          id: '2',
          title: 'Emma & David Forever',
          brideName: 'Emma',
          groomName: 'David',
          eventDate: '2025-08-20',
          venue: 'Beach Resort Paradise',
          status: 'published',
          ownerEmail: 'emma.wilson@email.com',
          ownerPlan: 'BASIC',
          createdAt: '2024-10-15',
          publishedAt: '2024-10-20',
          totalRSVPs: 156,
          attendingRSVPs: 134,
          totalViews: 567,
          totalShares: 89
        },
        {
          id: '3',
          title: 'Lisa & Mike Wedding',
          brideName: 'Lisa',
          groomName: 'Mike',
          eventDate: '2025-05-10',
          venue: 'Garden Venue',
          status: 'draft',
          ownerEmail: 'lisa.anderson@email.com',
          ownerPlan: 'FREE',
          createdAt: '2024-12-01',
          totalRSVPs: 0,
          attendingRSVPs: 0,
          totalViews: 12,
          totalShares: 0
        },
        {
          id: '4',
          title: 'Corporate Wedding Event',
          brideName: 'Jennifer',
          groomName: 'Robert',
          eventDate: '2025-04-25',
          venue: 'Luxury Convention Center',
          status: 'published',
          ownerEmail: 'corporate@events.com',
          ownerPlan: 'ENTERPRISE',
          createdAt: '2024-09-10',
          publishedAt: '2024-09-15',
          totalRSVPs: 423,
          attendingRSVPs: 387,
          totalViews: 1234,
          totalShares: 156
        },
        {
          id: '5',
          title: 'Traditional Wedding Ceremony',
          brideName: 'Priya',
          groomName: 'Raj',
          eventDate: '2024-12-25',
          venue: 'Temple Hall',
          status: 'expired',
          ownerEmail: 'priya.raj@email.com',
          ownerPlan: 'PREMIUM',
          createdAt: '2024-08-01',
          publishedAt: '2024-08-05',
          totalRSVPs: 298,
          attendingRSVPs: 276,
          totalViews: 890,
          totalShares: 67
        }
      ]
      setInvitations(mockInvitations)
    } catch (error) {
      console.error('Error fetching invitations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteInvitation = async (invitationId: string) => {
    if (!confirm('Are you sure you want to delete this invitation? This action cannot be undone.')) {
      return
    }
    
    try {
      // TODO: API call to delete invitation
      setInvitations(prev => prev.filter(inv => inv.id !== invitationId))
    } catch (error) {
      console.error('Error deleting invitation:', error)
    }
  }

  const filteredInvitations = invitations.filter(invitation => {
    const matchesSearch = invitation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         invitation.brideName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         invitation.groomName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         invitation.ownerEmail.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'all' || invitation.status === filterStatus
    const matchesPlan = filterPlan === 'all' || invitation.ownerPlan === filterPlan.toUpperCase()
    
    return matchesSearch && matchesStatus && matchesPlan
  })

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800'
      case 'draft': return 'bg-yellow-100 text-yellow-800'
      case 'expired': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPlanBadgeColor = (plan: string) => {
    switch (plan) {
      case 'FREE': return 'bg-gray-100 text-gray-800'
      case 'BASIC': return 'bg-blue-100 text-blue-800'
      case 'PREMIUM': return 'bg-pink-100 text-pink-800'
      case 'ENTERPRISE': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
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
            <h1 className="text-2xl font-bold text-gray-900">Invitation Management</h1>
            <p className="text-gray-600">Monitor and manage wedding invitations</p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{invitations.length}</div>
                <div className="text-sm text-gray-600">Total Invitations</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {invitations.filter(i => i.status === 'published').length}
                </div>
                <div className="text-sm text-gray-600">Published</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {invitations.filter(i => i.status === 'draft').length}
                </div>
                <div className="text-sm text-gray-600">Drafts</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {invitations.reduce((sum, inv) => sum + inv.totalRSVPs, 0)}
                </div>
                <div className="text-sm text-gray-600">Total RSVPs</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-pink-600">
                  {invitations.reduce((sum, inv) => sum + inv.totalViews, 0)}
                </div>
                <div className="text-sm text-gray-600">Total Views</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search invitations..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <select
                value={filterStatus}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="expired">Expired</option>
              </select>
              
              <select
                value={filterPlan}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterPlan(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="all">All Plans</option>
                <option value="free">Free</option>
                <option value="basic">Basic</option>
                <option value="premium">Premium</option>
                <option value="enterprise">Enterprise</option>
              </select>
              
              <div className="flex items-center space-x-2">
                <HiFilter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {filteredInvitations.length} of {invitations.length} invitations
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invitations Table */}
        <Card>
          <CardHeader>
            <CardTitle>Invitations</CardTitle>
            <CardDescription>Manage wedding invitations and track performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Wedding</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Owner</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Plan</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Event Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">RSVPs</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Views</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Shares</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvitations.map((invitation) => (
                    <tr key={invitation.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900 flex items-center">
                            <HiHeart className="w-4 h-4 text-pink-500 mr-2" />
                            {invitation.title}
                          </div>
                          <div className="text-sm text-gray-600">{invitation.brideName} & {invitation.groomName}</div>
                          <div className="text-xs text-gray-500 flex items-center mt-1">
                            <HiLocationMarker className="w-3 h-3 mr-1" />
                            {invitation.venue}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-900">{invitation.ownerEmail}</div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getPlanBadgeColor(invitation.ownerPlan)}>
                          {invitation.ownerPlan}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusBadgeColor(invitation.status)}>
                          {invitation.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <HiCalendar className="w-4 h-4 mr-1" />
                          {new Date(invitation.eventDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm">
                          <div className="flex items-center text-gray-900">
                            <HiUsers className="w-4 h-4 mr-1 text-green-600" />
                            {invitation.attendingRSVPs} / {invitation.totalRSVPs}
                          </div>
                          <div className="text-xs text-gray-500">
                            {invitation.totalRSVPs > 0 ? Math.round((invitation.attendingRSVPs / invitation.totalRSVPs) * 100) : 0}% attending
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <HiEye className="w-4 h-4 mr-1 text-blue-600" />
                          {invitation.totalViews}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <HiShare className="w-4 h-4 mr-1 text-purple-600" />
                          {invitation.totalShares}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <HiEye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <HiChartBar className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <HiMail className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteInvitation(invitation.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <HiTrash className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredInvitations.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No invitations found matching your criteria.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Invitations</CardTitle>
              <CardDescription>Based on total views and engagement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {invitations
                  .sort((a, b) => b.totalViews - a.totalViews)
                  .slice(0, 5)
                  .map((invitation) => (
                    <div key={invitation.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{invitation.title}</div>
                        <div className="text-sm text-gray-600">{invitation.ownerEmail}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">{invitation.totalViews} views</div>
                        <div className="text-xs text-gray-600">{invitation.totalShares} shares</div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>RSVP Statistics</CardTitle>
              <CardDescription>Response rates across all invitations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total RSVPs Sent</span>
                  <span className="text-lg font-bold text-blue-600">
                    {invitations.reduce((sum, inv) => sum + inv.totalRSVPs, 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Attending</span>
                  <span className="text-lg font-bold text-green-600">
                    {invitations.reduce((sum, inv) => sum + inv.attendingRSVPs, 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Response Rate</span>
                  <span className="text-lg font-bold text-purple-600">
                    {invitations.reduce((sum, inv) => sum + inv.totalRSVPs, 0) > 0
                      ? Math.round((invitations.reduce((sum, inv) => sum + inv.attendingRSVPs, 0) / 
                          invitations.reduce((sum, inv) => sum + inv.totalRSVPs, 0)) * 100)
                      : 0}%
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                  <div 
                    className="bg-green-600 h-2 rounded-full" 
                    style={{ 
                      width: `${invitations.reduce((sum, inv) => sum + inv.totalRSVPs, 0) > 0
                        ? (invitations.reduce((sum, inv) => sum + inv.attendingRSVPs, 0) / 
                           invitations.reduce((sum, inv) => sum + inv.totalRSVPs, 0)) * 100
                        : 0}%` 
                    }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}