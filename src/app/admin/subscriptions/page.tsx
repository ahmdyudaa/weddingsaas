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
  HiCreditCard,
  HiTrendingUp,
  HiTrendingDown,
  HiRefresh,
  HiBan,
  HiCheck,
  HiMail,
  HiCalendar,
  HiCurrencyDollar
} from 'react-icons/hi'

interface Subscription {
  id: string
  userEmail: string
  userName: string
  planType: 'FREE' | 'BASIC' | 'PREMIUM' | 'ENTERPRISE'
  status: 'active' | 'cancelled' | 'expired' | 'past_due'
  startDate: string
  endDate: string
  billingCycle: 'monthly' | 'yearly'
  amount: number
  nextBilling?: string
  lastPayment?: string
  paymentMethod: string
  totalSpent: number
}

interface RevenueData {
  monthlyRevenue: number
  yearlyRevenue: number
  totalRevenue: number
  activeSubscriptions: number
  churnRate: number
  averageRevenuePerUser: number
}

export default function SubscriptionsManagementPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [revenueData, setRevenueData] = useState<RevenueData>({
    monthlyRevenue: 0,
    yearlyRevenue: 0,
    totalRevenue: 0,
    activeSubscriptions: 0,
    churnRate: 0,
    averageRevenuePerUser: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPlan, setFilterPlan] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    fetchSubscriptions()
    fetchRevenueData()
  }, [])

  const fetchSubscriptions = async () => {
    try {
      setLoading(true)
      // Mock data - in real app would fetch from API
      const mockSubscriptions: Subscription[] = [
        {
          id: '1',
          userEmail: 'sarah.johnson@email.com',
          userName: 'Sarah Johnson',
          planType: 'PREMIUM',
          status: 'active',
          startDate: '2024-01-15',
          endDate: '2025-01-15',
          billingCycle: 'yearly',
          amount: 299,
          nextBilling: '2025-01-15',
          lastPayment: '2024-01-15',
          paymentMethod: 'Visa ****4242',
          totalSpent: 299
        },
        {
          id: '2',
          userEmail: 'mike.chen@email.com',
          userName: 'Mike Chen',
          planType: 'BASIC',
          status: 'active',
          startDate: '2024-02-20',
          endDate: '2024-12-20',
          billingCycle: 'monthly',
          amount: 9.99,
          nextBilling: '2024-12-20',
          lastPayment: '2024-11-20',
          paymentMethod: 'Mastercard ****5678',
          totalSpent: 99.90
        },
        {
          id: '3',
          userEmail: 'emma.wilson@email.com',
          userName: 'Emma Wilson',
          planType: 'FREE',
          status: 'active',
          startDate: '2024-03-10',
          endDate: '2025-03-10',
          billingCycle: 'monthly',
          amount: 0,
          paymentMethod: 'N/A',
          totalSpent: 0
        },
        {
          id: '4',
          userEmail: 'david.brown@email.com',
          userName: 'David Brown',
          planType: 'ENTERPRISE',
          status: 'active',
          startDate: '2024-01-05',
          endDate: '2025-01-05',
          billingCycle: 'yearly',
          amount: 2999,
          nextBilling: '2025-01-05',
          lastPayment: '2024-01-05',
          paymentMethod: 'Amex ****9012',
          totalSpent: 2999
        },
        {
          id: '5',
          userEmail: 'lisa.anderson@email.com',
          userName: 'Lisa Anderson',
          planType: 'BASIC',
          status: 'cancelled',
          startDate: '2024-04-12',
          endDate: '2024-12-12',
          billingCycle: 'monthly',
          amount: 9.99,
          lastPayment: '2024-10-12',
          paymentMethod: 'Visa ****3456',
          totalSpent: 69.93
        },
        {
          id: '6',
          userEmail: 'john.doe@email.com',
          userName: 'John Doe',
          planType: 'PREMIUM',
          status: 'past_due',
          startDate: '2024-06-01',
          endDate: '2024-12-01',
          billingCycle: 'monthly',
          amount: 29.99,
          nextBilling: '2024-12-01',
          lastPayment: '2024-10-01',
          paymentMethod: 'Visa ****7890',
          totalSpent: 149.95
        }
      ]
      setSubscriptions(mockSubscriptions)
    } catch (error) {
      console.error('Error fetching subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRevenueData = async () => {
    try {
      // Mock revenue data calculation
      const mockRevenue: RevenueData = {
        monthlyRevenue: 2847.50,
        yearlyRevenue: 28475,
        totalRevenue: 156789,
        activeSubscriptions: 4,
        churnRate: 5.2,
        averageRevenuePerUser: 87.34
      }
      setRevenueData(mockRevenue)
    } catch (error) {
      console.error('Error fetching revenue data:', error)
    }
  }

  const handleCancelSubscription = async (subscriptionId: string) => {
    if (!confirm('Are you sure you want to cancel this subscription?')) {
      return
    }
    
    try {
      // TODO: API call to cancel subscription
      setSubscriptions(prev => prev.map(sub => 
        sub.id === subscriptionId ? { ...sub, status: 'cancelled' as const } : sub
      ))
    } catch (error) {
      console.error('Error cancelling subscription:', error)
    }
  }

  const handleReactivateSubscription = async (subscriptionId: string) => {
    try {
      // TODO: API call to reactivate subscription
      setSubscriptions(prev => prev.map(sub => 
        sub.id === subscriptionId ? { ...sub, status: 'active' as const } : sub
      ))
    } catch (error) {
      console.error('Error reactivating subscription:', error)
    }
  }

  const filteredSubscriptions = subscriptions.filter(subscription => {
    const matchesSearch = subscription.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         subscription.userEmail.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPlan = filterPlan === 'all' || subscription.planType === filterPlan.toUpperCase()
    const matchesStatus = filterStatus === 'all' || subscription.status === filterStatus
    
    return matchesSearch && matchesPlan && matchesStatus
  })

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'expired': return 'bg-gray-100 text-gray-800'
      case 'past_due': return 'bg-yellow-100 text-yellow-800'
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
            <h1 className="text-2xl font-bold text-gray-900">Subscription Management</h1>
            <p className="text-gray-600">Monitor subscriptions and revenue</p>
          </div>
          <Button onClick={fetchRevenueData}>
            <HiRefresh className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
        </div>

        {/* Revenue Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiCurrencyDollar className="h-8 w-8 text-green-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">${revenueData.monthlyRevenue.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Monthly Revenue</p>
                  <div className="flex items-center text-xs text-green-600">
                    <HiTrendingUp className="w-3 h-3 mr-1" />
                    +12.5%
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiTrendingUp className="h-8 w-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">${revenueData.totalRevenue.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <div className="flex items-center text-xs text-blue-600">
                    <HiTrendingUp className="w-3 h-3 mr-1" />
                    All time
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiCreditCard className="h-8 w-8 text-purple-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{revenueData.activeSubscriptions}</p>
                  <p className="text-sm text-gray-600">Active Subscriptions</p>
                  <div className="flex items-center text-xs text-purple-600">
                    <HiCheck className="w-3 h-3 mr-1" />
                    Active
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <HiTrendingDown className="h-8 w-8 text-red-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{revenueData.churnRate}%</p>
                  <p className="text-sm text-gray-600">Churn Rate</p>
                  <div className="flex items-center text-xs text-red-600">
                    <HiTrendingDown className="w-3 h-3 mr-1" />
                    This month
                  </div>
                </div>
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
                  placeholder="Search subscriptions..."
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
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
                <option value="past_due">Past Due</option>
              </select>
              
              <div className="flex items-center space-x-2">
                <HiFilter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {filteredSubscriptions.length} of {subscriptions.length} subscriptions
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscriptions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Subscriptions</CardTitle>
            <CardDescription>Manage user subscriptions and billing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">User</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Plan</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Billing</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Amount</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Next Billing</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Total Spent</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubscriptions.map((subscription) => (
                    <tr key={subscription.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">{subscription.userName}</div>
                          <div className="text-sm text-gray-600">{subscription.userEmail}</div>
                          <div className="text-xs text-gray-500">{subscription.paymentMethod}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getPlanBadgeColor(subscription.planType)}>
                          {subscription.planType}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusBadgeColor(subscription.status)}>
                          {subscription.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-sm text-gray-900 capitalize">{subscription.billingCycle}</div>
                        <div className="text-xs text-gray-600">
                          {new Date(subscription.startDate).toLocaleDateString()} - {new Date(subscription.endDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">${subscription.amount}</div>
                        <div className="text-xs text-gray-600">per {subscription.billingCycle === 'yearly' ? 'year' : 'month'}</div>
                      </td>
                      <td className="py-3 px-4">
                        {subscription.nextBilling ? (
                          <div className="flex items-center text-sm text-gray-600">
                            <HiCalendar className="w-4 h-4 mr-1" />
                            {new Date(subscription.nextBilling).toLocaleDateString()}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">${subscription.totalSpent}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <HiMail className="w-4 h-4" />
                          </Button>
                          {subscription.status === 'active' ? (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleCancelSubscription(subscription.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <HiBan className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleReactivateSubscription(subscription.id)}
                              className="text-green-600 hover:text-green-700"
                            >
                              <HiCheck className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredSubscriptions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No subscriptions found matching your criteria.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Plan</CardTitle>
              <CardDescription>Monthly recurring revenue breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['BASIC', 'PREMIUM', 'ENTERPRISE'].map((plan) => {
                  const planSubscriptions = subscriptions.filter(sub => sub.planType === plan && sub.status === 'active')
                  const planRevenue = planSubscriptions.reduce((sum, sub) => {
                    return sum + (sub.billingCycle === 'yearly' ? sub.amount / 12 : sub.amount)
                  }, 0)
                  const percentage = revenueData.monthlyRevenue > 0 ? (planRevenue / revenueData.monthlyRevenue) * 100 : 0
                  
                  return (
                    <div key={plan} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Badge className={getPlanBadgeColor(plan)}>{plan}</Badge>
                        <span className="text-sm text-gray-600">{planSubscriptions.length} subscriptions</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-16 text-right">
                          ${planRevenue.toFixed(0)}/mo
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subscription Health</CardTitle>
              <CardDescription>Key subscription metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Active Subscriptions</span>
                  <span className="text-lg font-bold text-green-600">
                    {subscriptions.filter(sub => sub.status === 'active').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Cancelled This Month</span>
                  <span className="text-lg font-bold text-red-600">
                    {subscriptions.filter(sub => sub.status === 'cancelled').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Past Due</span>
                  <span className="text-lg font-bold text-yellow-600">
                    {subscriptions.filter(sub => sub.status === 'past_due').length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Average Revenue Per User</span>
                  <span className="text-lg font-bold text-purple-600">
                    ${revenueData.averageRevenuePerUser.toFixed(2)}
                  </span>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Retention Rate</span>
                    <span className="text-lg font-bold text-blue-600">94.8%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '94.8%' }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}