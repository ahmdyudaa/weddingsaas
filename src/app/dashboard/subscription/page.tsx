'use client'

import { useState, useEffect } from 'react'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import PricingCards from '@/components/pricing/pricing-cards'
import Checkout from '@/components/payment/checkout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  HiCreditCard, 
  HiCalendar, 
  HiRefresh,
  HiDownload,
  HiExclamationCircle,
  HiCheck,
  HiX
} from 'react-icons/hi'

interface Subscription {
  id: string
  planType: string
  status: 'active' | 'cancelled' | 'expired' | 'past_due'
  startDate: string
  endDate: string
  amount: number
  billing: 'monthly' | 'yearly'
  nextBillingDate?: string
}

interface Transaction {
  id: string
  date: string
  amount: number
  status: 'completed' | 'pending' | 'failed'
  planType: string
  paymentMethod: string
  transactionId: string
}

export default function SubscriptionPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [showPricing, setShowPricing] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<{
    id: string
    name: string
    price: number
    billing: 'monthly' | 'yearly'
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isAuthenticated) {
      fetchSubscriptionData()
    }
  }, [isAuthenticated])

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true)
      
      // Fetch current subscription
      const subResponse = await fetch('/api/subscription')
      if (subResponse.ok) {
        const subData = await subResponse.json()
        setCurrentSubscription(subData.subscription)
      }

      // Fetch transaction history
      const transResponse = await fetch('/api/transactions')
      if (transResponse.ok) {
        const transData = await transResponse.json()
        setTransactions(transData.transactions)
      }
    } catch (error) {
      console.error('Error fetching subscription data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectPlan = (planId: string) => {
    const planMap = {
      free: { id: 'free', name: 'Free', price: 0, billing: 'monthly' as const },
      basic: { id: 'basic', name: 'Basic', price: 29, billing: 'monthly' as const },
      premium: { id: 'premium', name: 'Premium', price: 59, billing: 'monthly' as const },
      enterprise: { id: 'enterprise', name: 'Enterprise', price: 149, billing: 'monthly' as const }
    }

    const plan = planMap[planId as keyof typeof planMap]
    if (plan && plan.price > 0) {
      setSelectedPlan(plan)
      setShowCheckout(true)
      setShowPricing(false)
    } else if (plan?.id === 'free') {
      // Handle free plan downgrade
      handleDowngradeToFree()
    }
  }

  const handleDowngradeToFree = async () => {
    try {
      const response = await fetch('/api/subscription/downgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: 'free' })
      })

      if (response.ok) {
        await fetchSubscriptionData()
        setShowPricing(false)
      }
    } catch (error) {
      console.error('Error downgrading subscription:', error)
    }
  }

  const handlePaymentSuccess = async (subscriptionId: string) => {
    setShowCheckout(false)
    setSelectedPlan(null)
    await fetchSubscriptionData()
  }

  const handleCancelSubscription = async () => {
    if (confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      try {
        const response = await fetch('/api/subscription/cancel', {
          method: 'POST'
        })

        if (response.ok) {
          await fetchSubscriptionData()
        }
      } catch (error) {
        console.error('Error cancelling subscription:', error)
      }
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>
      case 'expired':
        return <Badge className="bg-gray-100 text-gray-800">Expired</Badge>
      case 'past_due':
        return <Badge className="bg-yellow-100 text-yellow-800">Past Due</Badge>
      default:
        return <Badge>Unknown</Badge>
    }
  }

  const getTransactionStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <HiCheck className="w-4 h-4 text-green-600" />
      case 'pending':
        return <HiRefresh className="w-4 h-4 text-yellow-600 animate-spin" />
      case 'failed':
        return <HiX className="w-4 h-4 text-red-600" />
      default:
        return null
    }
  }

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (showCheckout && selectedPlan) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto">
          <Checkout
            planId={selectedPlan.id}
            planName={selectedPlan.name}
            price={selectedPlan.price}
            billing={selectedPlan.billing}
            onSuccess={handlePaymentSuccess}
            onCancel={() => {
              setShowCheckout(false)
              setSelectedPlan(null)
            }}
          />
        </div>
      </DashboardLayout>
    )
  }

  if (showPricing) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Choose Your Plan</h1>
              <p className="text-gray-600">Select the perfect plan for your wedding needs</p>
            </div>
            <Button variant="outline" onClick={() => setShowPricing(false)}>
              Back to Subscription
            </Button>
          </div>
          
          <PricingCards
            onSelectPlan={handleSelectPlan}
            currentPlan={currentSubscription?.planType.toLowerCase()}
          />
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
            <h1 className="text-2xl font-bold text-gray-900">Subscription & Billing</h1>
            <p className="text-gray-600">Manage your subscription and view billing history</p>
          </div>
          <Button onClick={() => setShowPricing(true)}>
            {currentSubscription ? 'Change Plan' : 'Choose Plan'}
          </Button>
        </div>

        {/* Current Subscription */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Current Subscription</span>
              {currentSubscription && getStatusBadge(currentSubscription.status)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentSubscription ? (
              <div className="space-y-4">
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900">Plan</h4>
                    <p className="text-2xl font-bold text-pink-600 capitalize">
                      {currentSubscription.planType.toLowerCase()}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Amount</h4>
                    <p className="text-lg font-semibold text-gray-900">
                      ${currentSubscription.amount}/{currentSubscription.billing}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Next Billing</h4>
                    <p className="text-gray-700">
                      {new Date(currentSubscription.endDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {currentSubscription.status === 'active' && (
                  <div className="flex space-x-3">
                    <Button variant="outline" onClick={() => setShowPricing(true)}>
                      <HiRefresh className="w-4 h-4 mr-2" />
                      Change Plan
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleCancelSubscription}
                      className="text-red-600 hover:text-red-700"
                    >
                      Cancel Subscription
                    </Button>
                  </div>
                )}

                {currentSubscription.status === 'past_due' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex">
                      <HiExclamationCircle className="w-5 h-5 text-yellow-600 mr-2" />
                      <div>
                        <h5 className="font-medium text-yellow-800">Payment Required</h5>
                        <p className="text-sm text-yellow-700">
                          Your subscription is past due. Please update your payment method to continue using premium features.
                        </p>
                        <Button size="sm" className="mt-2">
                          Update Payment Method
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <HiCreditCard className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Subscription</h3>
                <p className="text-gray-600 mb-4">
                  You're currently on the free plan. Upgrade to unlock premium features.
                </p>
                <Button onClick={() => setShowPricing(true)}>
                  View Plans
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Billing History</span>
              <Button variant="outline" size="sm">
                <HiDownload className="w-4 h-4 mr-2" />
                Download
              </Button>
            </CardTitle>
            <CardDescription>
              View your payment history and download invoices
            </CardDescription>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      {getTransactionStatusIcon(transaction.status)}
                      <div>
                        <p className="font-medium text-gray-900">
                          {transaction.planType} Plan
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(transaction.date).toLocaleDateString()} • {transaction.paymentMethod}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${transaction.amount}</p>
                      <Button variant="outline" size="sm">
                        <HiDownload className="w-4 h-4 mr-1" />
                        Invoice
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <HiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No billing history yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}