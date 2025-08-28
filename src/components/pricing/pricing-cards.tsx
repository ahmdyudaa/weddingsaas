'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  HiCheck, 
  HiX, 
  HiStar, 
  HiCreditCard,
  HiGift,
  HiLightningBolt
} from 'react-icons/hi'

export interface PricingPlan {
  id: string
  name: string
  price: number
  billing: 'monthly' | 'yearly' | 'lifetime'
  popular?: boolean
  description: string
  features: string[]
  limitations: string[]
  maxInvitations: number
  maxGuests: number
  customDomain: boolean
  analytics: boolean
  priority_support: boolean
  socialIntegration: boolean
  customBranding: boolean
}

const plans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    billing: 'monthly',
    description: 'Perfect for trying out our platform',
    features: [
      '1 wedding invitation',
      'Up to 50 guests',
      'Basic templates',
      'RSVP management',
      'Photo gallery',
      'Basic analytics'
    ],
    limitations: [
      'Wedding SaaS branding',
      'Limited templates',
      'No custom domain'
    ],
    maxInvitations: 1,
    maxGuests: 50,
    customDomain: false,
    analytics: false,
    priority_support: false,
    socialIntegration: true,
    customBranding: false
  },
  {
    id: 'basic',
    name: 'Basic',
    price: 29,
    billing: 'monthly',
    description: 'Great for small weddings',
    features: [
      'Up to 3 wedding events',
      'Up to 150 guests per event',
      'Premium templates',
      'Advanced RSVP features',
      'Custom colors & fonts',
      'Email notifications',
      'Basic analytics'
    ],
    limitations: [
      'No custom domain',
      'Limited social features'
    ],
    maxInvitations: 3,
    maxGuests: 150,
    customDomain: false,
    analytics: true,
    priority_support: false,
    socialIntegration: true,
    customBranding: false
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 59,
    billing: 'monthly',
    popular: true,
    description: 'Most popular choice for couples',
    features: [
      'Unlimited wedding events',
      'Up to 500 guests per event',
      'All premium templates',
      'Custom domain included',
      'Advanced analytics',
      'WhatsApp & SMS notifications',
      'Remove Wedding SaaS branding',
      'Priority email support',
      'Social media integration',
      'Guest management tools'
    ],
    limitations: [],
    maxInvitations: -1, // unlimited
    maxGuests: 500,
    customDomain: true,
    analytics: true,
    priority_support: true,
    socialIntegration: true,
    customBranding: true
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 149,
    billing: 'monthly',
    description: 'For wedding planners and agencies',
    features: [
      'Everything in Premium',
      'Unlimited guests',
      'White-label solution',
      'API access',
      'Advanced integrations',
      'Dedicated account manager',
      'Phone support',
      'Custom features development',
      'Multi-user accounts',
      'Bulk invitation management'
    ],
    limitations: [],
    maxInvitations: -1,
    maxGuests: -1, // unlimited
    customDomain: true,
    analytics: true,
    priority_support: true,
    socialIntegration: true,
    customBranding: true
  }
]

interface PricingCardsProps {
  onSelectPlan: (planId: string) => void
  currentPlan?: string
  className?: string
}

export default function PricingCards({ 
  onSelectPlan, 
  currentPlan,
  className = "" 
}: PricingCardsProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')

  const getDiscountedPrice = (price: number) => {
    return billingCycle === 'yearly' ? Math.round(price * 0.8) : price
  }

  const getYearlySavings = (price: number) => {
    return Math.round(price * 12 * 0.2)
  }

  return (
    <div className={className}>
      {/* Billing Toggle */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-lg">
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              billingCycle === 'monthly'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setBillingCycle('monthly')}
          >
            Monthly
          </button>
          <button
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              billingCycle === 'yearly'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setBillingCycle('yearly')}
          >
            Yearly
            <Badge className="ml-2 bg-green-100 text-green-800">Save 20%</Badge>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const price = getDiscountedPrice(plan.price)
          const yearlyPrice = price * 12
          const savings = getYearlySavings(plan.price)
          
          return (
            <Card 
              key={plan.id} 
              className={`relative transition-shadow hover:shadow-lg ${
                plan.popular 
                  ? 'border-pink-500 border-2 shadow-lg' 
                  : 'border-gray-200'
              } ${
                currentPlan === plan.id ? 'ring-2 ring-pink-500' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-pink-600 text-white px-3 py-1">
                    <HiStar className="w-3 h-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <CardTitle className="text-xl font-bold text-gray-900">
                  {plan.name}
                </CardTitle>
                <CardDescription className="text-sm">
                  {plan.description}
                </CardDescription>
                
                <div className="mt-4">
                  {plan.price === 0 ? (
                    <div className="text-3xl font-bold text-gray-900">Free</div>
                  ) : (
                    <>
                      <div className="text-3xl font-bold text-gray-900">
                        ${price}
                        <span className="text-lg font-normal text-gray-600">
                          /{billingCycle === 'monthly' ? 'mo' : 'yr'}
                        </span>
                      </div>
                      {billingCycle === 'yearly' && plan.price > 0 && (
                        <div className="text-sm text-green-600 font-medium">
                          Save ${savings}/year
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Features */}
                <div className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start">
                      <HiCheck className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                  
                  {plan.limitations.map((limitation, index) => (
                    <div key={index} className="flex items-start opacity-60">
                      <HiX className="w-5 h-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-500">{limitation}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <Button
                  onClick={() => onSelectPlan(plan.id)}
                  className={`w-full ${
                    plan.popular
                      ? 'bg-pink-600 hover:bg-pink-700'
                      : currentPlan === plan.id
                      ? 'bg-gray-600 hover:bg-gray-700'
                      : 'bg-gray-900 hover:bg-gray-800'
                  }`}
                  disabled={currentPlan === plan.id}
                >
                  {currentPlan === plan.id ? (
                    'Current Plan'
                  ) : plan.price === 0 ? (
                    'Get Started Free'
                  ) : (
                    <>
                      <HiCreditCard className="w-4 h-4 mr-2" />
                      Choose Plan
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Feature Comparison */}
      <div className="mt-12">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 text-center">
          Compare Features
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 p-3 text-left font-medium">Feature</th>
                {plans.map(plan => (
                  <th key={plan.id} className="border border-gray-200 p-3 text-center font-medium">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-200 p-3 font-medium">Max Invitations</td>
                {plans.map(plan => (
                  <td key={plan.id} className="border border-gray-200 p-3 text-center">
                    {plan.maxInvitations === -1 ? 'Unlimited' : plan.maxInvitations}
                  </td>
                ))}
              </tr>
              <tr className="bg-gray-50">
                <td className="border border-gray-200 p-3 font-medium">Max Guests</td>
                {plans.map(plan => (
                  <td key={plan.id} className="border border-gray-200 p-3 text-center">
                    {plan.maxGuests === -1 ? 'Unlimited' : plan.maxGuests}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="border border-gray-200 p-3 font-medium">Custom Domain</td>
                {plans.map(plan => (
                  <td key={plan.id} className="border border-gray-200 p-3 text-center">
                    {plan.customDomain ? (
                      <HiCheck className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <HiX className="w-5 h-5 text-gray-400 mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
              <tr className="bg-gray-50">
                <td className="border border-gray-200 p-3 font-medium">Advanced Analytics</td>
                {plans.map(plan => (
                  <td key={plan.id} className="border border-gray-200 p-3 text-center">
                    {plan.analytics ? (
                      <HiCheck className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <HiX className="w-5 h-5 text-gray-400 mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}