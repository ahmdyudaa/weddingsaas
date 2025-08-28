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
  HiUserAdd,
  HiTrash,
  HiPencil,
  HiBan,
  HiCheck,
  HiMail,
  HiCalendar,
  HiCreditCard
} from 'react-icons/hi'

interface User {
  id: string
  name: string
  email: string
  planType: 'FREE' | 'BASIC' | 'PREMIUM' | 'ENTERPRISE'
  status: 'active' | 'suspended' | 'pending'
  joinDate: string
  lastLogin: string
  invitationsCount: number
  totalSpent: number
}

export default function UsersManagementPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPlan, setFilterPlan] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      // Mock data - in real app would fetch from API
      const mockUsers: User[] = [
        {
          id: '1',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@email.com',
          planType: 'PREMIUM',
          status: 'active',
          joinDate: '2024-01-15',
          lastLogin: '2024-12-20',
          invitationsCount: 3,
          totalSpent: 299
        },
        {
          id: '2',
          name: 'Mike Chen',
          email: 'mike.chen@email.com',
          planType: 'BASIC',
          status: 'active',
          joinDate: '2024-02-20',
          lastLogin: '2024-12-19',
          invitationsCount: 1,
          totalSpent: 99
        },
        {
          id: '3',
          name: 'Emma Wilson',
          email: 'emma.wilson@email.com',
          planType: 'FREE',
          status: 'active',
          joinDate: '2024-03-10',
          lastLogin: '2024-12-18',
          invitationsCount: 1,
          totalSpent: 0
        },
        {
          id: '4',
          name: 'David Brown',
          email: 'david.brown@email.com',
          planType: 'ENTERPRISE',
          status: 'active',
          joinDate: '2024-01-05',
          lastLogin: '2024-12-20',
          invitationsCount: 15,
          totalSpent: 2999
        },
        {
          id: '5',
          name: 'Lisa Anderson',
          email: 'lisa.anderson@email.com',
          planType: 'BASIC',
          status: 'suspended',
          joinDate: '2024-04-12',
          lastLogin: '2024-12-10',
          invitationsCount: 2,
          totalSpent: 198
        }
      ]
      setUsers(mockUsers)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSuspendUser = async (userId: string) => {
    try {
      // TODO: API call to suspend user
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, status: 'suspended' as const } : user
      ))
    } catch (error) {
      console.error('Error suspending user:', error)
    }
  }

  const handleActivateUser = async (userId: string) => {
    try {
      // TODO: API call to activate user
      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, status: 'active' as const } : user
      ))
    } catch (error) {
      console.error('Error activating user:', error)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }
    
    try {
      // TODO: API call to delete user
      setUsers(prev => prev.filter(user => user.id !== userId))
    } catch (error) {
      console.error('Error deleting user:', error)
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPlan = filterPlan === 'all' || user.planType === filterPlan.toUpperCase()
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus
    
    return matchesSearch && matchesPlan && matchesStatus
  })

  const getPlanBadgeColor = (plan: string) => {
    switch (plan) {
      case 'FREE': return 'bg-gray-100 text-gray-800'
      case 'BASIC': return 'bg-blue-100 text-blue-800'
      case 'PREMIUM': return 'bg-pink-100 text-pink-800'
      case 'ENTERPRISE': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'suspended': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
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
            <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600">Manage platform users and their accounts</p>
          </div>
          <Button>
            <HiUserAdd className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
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
              
              <select
                value={filterStatus}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="pending">Pending</option>
              </select>
              
              <div className="flex items-center space-x-2">
                <HiFilter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {filteredUsers.length} of {users.length} users
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
            <CardDescription>Manage user accounts and subscriptions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">User</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Plan</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Join Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Last Login</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Invitations</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Total Spent</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-600">{user.email}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getPlanBadgeColor(user.planType)}>
                          {user.planType}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusBadgeColor(user.status)}>
                          {user.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <HiCalendar className="w-4 h-4 mr-1" />
                          {new Date(user.joinDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-600">
                          {new Date(user.lastLogin).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-900">{user.invitationsCount}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center text-sm text-gray-900">
                          <HiCreditCard className="w-4 h-4 mr-1 text-green-600" />
                          ${user.totalSpent}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <HiPencil className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <HiMail className="w-4 h-4" />
                          </Button>
                          {user.status === 'active' ? (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleSuspendUser(user.id)}
                            >
                              <HiBan className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleActivateUser(user.id)}
                            >
                              <HiCheck className="w-4 h-4" />
                            </Button>
                          )}
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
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
            
            {filteredUsers.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No users found matching your criteria.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{users.filter(u => u.status === 'active').length}</div>
                <div className="text-sm text-gray-600">Active Users</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{users.filter(u => u.status === 'suspended').length}</div>
                <div className="text-sm text-gray-600">Suspended Users</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{users.filter(u => u.planType !== 'FREE').length}</div>
                <div className="text-sm text-gray-600">Paid Users</div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  ${users.reduce((sum, user) => sum + user.totalSpent, 0).toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Total Revenue</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}