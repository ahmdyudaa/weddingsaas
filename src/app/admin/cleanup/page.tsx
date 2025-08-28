'use client'

import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/admin-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  HiTrash,
  HiRefresh,
  HiClock,
  HiExclamationCircle,
  HiCheckCircle,
  HiPlay,
  HiEye,
  HiArchive
} from 'react-icons/hi'

interface CleanupStats {
  totalInvitations: number
  expiredInvitations: number
  pendingDeletion: number
  archivedInvitations: number
}

interface CleanupHistory {
  id: string
  timestamp: string
  data: {
    deletedInvitations: number
    warningsSent: number
    errors: string[]
  }
}

export default function AdminCleanupPage() {
  const [stats, setStats] = useState<CleanupStats | null>(null)
  const [history, setHistory] = useState<CleanupHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    fetchCleanupData()
  }, [])

  const fetchCleanupData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/cleanup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'get_stats'
        })
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
        setHistory(data.recentCleanups || [])
      } else {
        console.error('Failed to fetch cleanup data')
      }
    } catch (error) {
      console.error('Error fetching cleanup data:', error)
    } finally {
      setLoading(false)
    }
  }

  const runCleanup = async () => {
    if (!confirm('Are you sure you want to run the cleanup process now? This will delete expired invitations and cannot be undone.')) {
      return
    }

    setRunning(true)
    try {
      const response = await fetch('/api/cleanup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'run_cleanup'
        })
      })

      if (response.ok) {
        const data = await response.json()
        alert(`Cleanup completed successfully!\n\nDeleted: ${data.result.deletedInvitations} invitations\nWarnings sent: ${data.result.warningsSent}\nErrors: ${data.result.errors.length}`)
        
        // Refresh data
        await fetchCleanupData()
      } else {
        const error = await response.json()
        alert(`Cleanup failed: ${error.error}`)
      }
    } catch (error) {
      console.error('Error running cleanup:', error)
      alert('Failed to run cleanup')
    } finally {
      setRunning(false)
    }
  }

  if (loading || !stats) {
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
            <h1 className="text-2xl font-bold text-gray-900">Cleanup Management</h1>
            <p className="text-gray-600">Monitor and manage invitation cleanup system</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={fetchCleanupData}>
              <HiRefresh className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button 
              onClick={runCleanup} 
              disabled={running}
              className="bg-red-600 hover:bg-red-700"
            >
              <HiPlay className="w-4 h-4 mr-2" />
              {running ? 'Running...' : 'Run Cleanup Now'}
            </Button>
          </div>
        </div>

        {/* Cleanup Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiEye className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalInvitations.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Invitations</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiClock className="h-8 w-8 text-yellow-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.expiredInvitations.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Expired Invitations</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiTrash className="h-8 w-8 text-red-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.pendingDeletion.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Pending Deletion</p>
                  {stats.pendingDeletion > 0 && (
                    <p className="text-xs text-red-600">Ready for cleanup</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiArchive className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.archivedInvitations.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Archived</p>
                  <p className="text-xs text-green-600">Protected from deletion</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cleanup Status */}
        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
            <CardDescription>Current cleanup system health and configuration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Retention Policies</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm font-medium">Free Plan</span>
                    <Badge className="bg-gray-100 text-gray-800">30 days</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                    <span className="text-sm font-medium">Basic Plan</span>
                    <Badge className="bg-blue-100 text-blue-800">90 days</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-pink-50 rounded">
                    <span className="text-sm font-medium">Premium Plan</span>
                    <Badge className="bg-pink-100 text-pink-800">365 days</Badge>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-purple-50 rounded">
                    <span className="text-sm font-medium">Enterprise Plan</span>
                    <Badge className="bg-purple-100 text-purple-800">1095 days</Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Cleanup Schedule</h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <HiCheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    <span className="text-sm text-gray-700">Daily cleanup at 2:00 AM</span>
                  </div>
                  <div className="flex items-center">
                    <HiCheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    <span className="text-sm text-gray-700">Warning emails 7-60 days before deletion</span>
                  </div>
                  <div className="flex items-center">
                    <HiCheckCircle className="w-5 h-5 text-green-600 mr-2" />
                    <span className="text-sm text-gray-700">Admin notifications for significant events</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Last automated cleanup: {history.length > 0 
                      ? new Date(history[0].timestamp).toLocaleString()
                      : 'Never'
                    }
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Cleanup History */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Cleanup History</CardTitle>
            <CardDescription>Last 10 cleanup operations</CardDescription>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="text-center py-8">
                <HiClock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No cleanup history found</p>
                <p className="text-sm text-gray-400">Cleanup operations will appear here once they start running</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Date & Time</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Deletions</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Warnings</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Errors</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((record) => (
                      <tr key={record.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="text-sm text-gray-900">
                            {new Date(record.timestamp).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(record.timestamp).toLocaleTimeString()}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center text-sm">
                            <HiTrash className="w-4 h-4 text-red-600 mr-1" />
                            {record.data.deletedInvitations}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center text-sm">
                            <HiExclamationCircle className="w-4 h-4 text-yellow-600 mr-1" />
                            {record.data.warningsSent}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm">
                            {record.data.errors.length === 0 ? (
                              <span className="text-green-600">None</span>
                            ) : (
                              <span className="text-red-600">{record.data.errors.length}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {record.data.errors.length === 0 ? (
                            <Badge className="bg-green-100 text-green-800">
                              <HiCheckCircle className="w-3 h-3 mr-1" />
                              Success
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800">
                              <HiExclamationCircle className="w-3 h-3 mr-1" />
                              Errors
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Warnings and Recommendations */}
        {stats.pendingDeletion > 100 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800">
                <HiExclamationCircle className="w-5 h-5 inline mr-2" />
                High Pending Deletions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-yellow-700">
                There are {stats.pendingDeletion} invitations pending deletion. 
                Consider running the cleanup process to free up storage space.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card>
          <CardHeader>
            <CardTitle>Cleanup System Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">How It Works</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Automated daily cleanup at 2:00 AM server time</li>
                  <li>• Warning emails sent before deletion</li>
                  <li>• Retention period based on user's subscription plan</li>
                  <li>• Archived invitations are never deleted</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Manual Operations</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Run cleanup immediately using the button above</li>
                  <li>• Monitor system health through statistics</li>
                  <li>• Review cleanup history for troubleshooting</li>
                  <li>• Adjust retention policies if needed</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
