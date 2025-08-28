'use client'

import { useState, useEffect } from 'react'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  HiClock,
  HiExclamationCircle,
  HiArchive,
  HiTrash,
  HiInformationCircle,
  HiRefresh,
  HiCalendar,
  HiShieldCheck
} from 'react-icons/hi'

interface InvitationStatus {
  id: string
  title: string
  brideName: string
  groomName: string
  eventDate: string
  daysSinceEvent: number
  daysUntilDeletion: number
  status: 'active' | 'warning' | 'expired' | 'pending_deletion'
  isArchived: boolean
}

interface RetentionInfo {
  user: {
    planType: string
    retentionPolicy: {
      retentionDays: number
      warningDays: number
    }
  }
  invitations: InvitationStatus[]
  summary: {
    totalInvitations: number
    activeInvitations: number
    warningInvitations: number
    pendingDeletion: number
  }
}

export default function DataRetentionPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const [retentionInfo, setRetentionInfo] = useState<RetentionInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [archiving, setArchiving] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (isAuthenticated) {
      fetchRetentionInfo()
    }
  }, [isAuthenticated])

  const fetchRetentionInfo = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/cleanup?type=user')
      if (response.ok) {
        const data = await response.json()
        setRetentionInfo(data)
      } else {
        console.error('Failed to fetch retention info')
      }
    } catch (error) {
      console.error('Error fetching retention info:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleArchiveInvitation = async (invitationId: string) => {
    if (!retentionInfo?.user || retentionInfo.user.planType === 'FREE') {
      alert('Archiving is available for paid plans only. Please upgrade your subscription.')
      return
    }

    setArchiving(prev => new Set(prev).add(invitationId))
    
    try {
      const response = await fetch('/api/cleanup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'archive_invitation',
          invitationId
        })
      })

      if (response.ok) {
        // Refresh the data
        await fetchRetentionInfo()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to archive invitation')
      }
    } catch (error) {
      console.error('Error archiving invitation:', error)
      alert('Failed to archive invitation')
    } finally {
      setArchiving(prev => {
        const newSet = new Set(prev)
        newSet.delete(invitationId)
        return newSet
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'warning': return 'bg-yellow-100 text-yellow-800'
      case 'expired': return 'bg-red-100 text-red-800'
      case 'pending_deletion': return 'bg-red-200 text-red-900'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <HiShieldCheck className="w-4 h-4" />
      case 'warning': return <HiExclamationCircle className="w-4 h-4" />
      case 'expired': 
      case 'pending_deletion': return <HiTrash className="w-4 h-4" />
      default: return <HiClock className="w-4 h-4" />
    }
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

  if (loading || !retentionInfo) {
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
            <h1 className="text-2xl font-bold text-gray-900">Data Retention</h1>
            <p className="text-gray-600">Manage your invitation retention and archiving</p>
          </div>
          <Button onClick={fetchRetentionInfo}>
            <HiRefresh className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Retention Policy Info */}
        <Card>
          <CardHeader>
            <CardTitle>Your Retention Policy</CardTitle>
            <CardDescription>
              Based on your {retentionInfo.user.planType} plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <HiClock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">
                  {retentionInfo.user.retentionPolicy.retentionDays} days
                </div>
                <div className="text-sm text-gray-600">Retention Period</div>
                <div className="text-xs text-gray-500 mt-1">
                  Invitations are kept for this long after the event date
                </div>
              </div>
              
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <HiExclamationCircle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-yellow-600">
                  {retentionInfo.user.retentionPolicy.warningDays} days
                </div>
                <div className="text-sm text-gray-600">Warning Period</div>
                <div className="text-xs text-gray-500 mt-1">
                  You'll be notified this many days before deletion
                </div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <HiArchive className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">
                  {retentionInfo.user.planType === 'FREE' ? 'No' : 'Yes'}
                </div>
                <div className="text-sm text-gray-600">Archiving Available</div>
                <div className="text-xs text-gray-500 mt-1">
                  {retentionInfo.user.planType === 'FREE' 
                    ? 'Upgrade to enable archiving'
                    : 'Save invitations permanently'
                  }
                </div>
              </div>
            </div>

            {retentionInfo.user.planType === 'FREE' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <div className="flex">
                  <HiInformationCircle className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-800">Upgrade for Better Retention</p>
                    <p className="text-blue-700">
                      Paid plans offer longer retention periods and the ability to archive important invitations permanently.
                    </p>
                    <Button variant="outline" size="sm" className="mt-2">
                      Upgrade Plan
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{retentionInfo.summary.totalInvitations}</div>
                <div className="text-sm text-gray-600">Total Invitations</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{retentionInfo.summary.activeInvitations}</div>
                <div className="text-sm text-gray-600">Active</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{retentionInfo.summary.warningInvitations}</div>
                <div className="text-sm text-gray-600">Need Attention</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{retentionInfo.summary.pendingDeletion}</div>
                <div className="text-sm text-gray-600">Pending Deletion</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invitations List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Invitations</CardTitle>
            <CardDescription>Manage retention status for each invitation</CardDescription>
          </CardHeader>
          <CardContent>
            {retentionInfo.invitations.length === 0 ? (
              <div className="text-center py-12">
                <HiArchive className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No invitations found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Invitation</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Event Date</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Days Until Deletion</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {retentionInfo.invitations.map((invitation) => (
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
                          <div className="flex items-center text-sm text-gray-600">
                            <HiCalendar className="w-4 h-4 mr-1" />
                            {new Date(invitation.eventDate).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {invitation.daysSinceEvent >= 0 
                              ? `${invitation.daysSinceEvent} days ago`
                              : `In ${Math.abs(invitation.daysSinceEvent)} days`
                            }
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={getStatusColor(invitation.status)}>
                            <span className="flex items-center">
                              {getStatusIcon(invitation.status)}
                              <span className="ml-1 capitalize">
                                {invitation.status.replace('_', ' ')}
                              </span>
                            </span>
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm">
                            {invitation.status === 'pending_deletion' ? (
                              <span className="text-red-600 font-medium">Overdue</span>
                            ) : invitation.daysUntilDeletion <= 0 ? (
                              <span className="text-red-600">0 days</span>
                            ) : (
                              <span className="text-gray-900">{invitation.daysUntilDeletion} days</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            {!invitation.isArchived && retentionInfo.user.planType !== 'FREE' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleArchiveInvitation(invitation.id)}
                                disabled={archiving.has(invitation.id)}
                              >
                                <HiArchive className="w-4 h-4 mr-1" />
                                {archiving.has(invitation.id) ? 'Archiving...' : 'Archive'}
                              </Button>
                            )}
                            
                            {invitation.isArchived && (
                              <Badge className="bg-green-100 text-green-800">
                                <HiArchive className="w-3 h-3 mr-1" />
                                Archived
                              </Badge>
                            )}
                            
                            {invitation.status === 'warning' && (
                              <div className="text-xs text-yellow-600">
                                ⚠️ Will be deleted soon
                              </div>
                            )}
                            
                            {invitation.status === 'pending_deletion' && (
                              <div className="text-xs text-red-600">
                                🚨 Scheduled for deletion
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Help Section */}
        <Card>
          <CardHeader>
            <CardTitle>Retention Policy Help</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">How It Works</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Invitations are automatically deleted after the retention period</li>
                  <li>• You'll receive email warnings before deletion</li>
                  <li>• Archived invitations are kept permanently</li>
                  <li>• The retention period starts after your event date</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Plan Benefits</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• <strong>Free:</strong> 30 days retention, no archiving</li>
                  <li>• <strong>Basic:</strong> 90 days retention, unlimited archiving</li>
                  <li>• <strong>Premium:</strong> 1 year retention, unlimited archiving</li>
                  <li>• <strong>Enterprise:</strong> 3 years retention, unlimited archiving</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}