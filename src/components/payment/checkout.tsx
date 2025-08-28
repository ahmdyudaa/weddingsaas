'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  HiCreditCard, 
  HiLockClosed, 
  HiCheck,
  HiExclamationCircle
} from 'react-icons/hi'

interface CheckoutProps {
  planId: string
  planName: string
  price: number
  billing: 'monthly' | 'yearly'
  onSuccess: (subscriptionId: string) => void
  onCancel: () => void
}

interface PaymentForm {
  email: string
  cardNumber: string
  expiryDate: string
  cvv: string
  cardName: string
  billingAddress: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
}

export default function Checkout({ 
  planId, 
  planName, 
  price, 
  billing, 
  onSuccess, 
  onCancel 
}: CheckoutProps) {
  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    email: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
    billingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States'
    }
  })
  
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<'payment' | 'confirmation'>('payment')

  const totalPrice = price
  const taxes = Math.round(totalPrice * 0.08 * 100) / 100 // 8% tax
  const finalTotal = totalPrice + taxes

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)
    setError(null)

    try {
      // Validate form
      if (!paymentForm.email || !paymentForm.cardNumber || !paymentForm.expiryDate || !paymentForm.cvv) {
        throw new Error('Please fill in all required fields')
      }

      // TODO: Integrate with Stripe or other payment processor
      // This is a simplified version for demonstration
      const response = await fetch('/api/payment/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId,
          paymentDetails: paymentForm,
          amount: finalTotal,
          billing
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Payment failed')
      }

      const result = await response.json()
      
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setStep('confirmation')
      setTimeout(() => {
        onSuccess(result.subscriptionId)
      }, 3000)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed')
    } finally {
      setProcessing(false)
    }
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\D/g, '')
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4)
    }
    return v
  }

  if (step === 'confirmation') {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="text-center p-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HiCheck className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Payment Successful!
          </h3>
          <p className="text-gray-600 mb-4">
            Welcome to {planName}! Your subscription is now active.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Plan:</span>
                <span className="font-medium">{planName}</span>
              </div>
              <div className="flex justify-between">
                <span>Billing:</span>
                <span className="font-medium">{billing}</span>
              </div>
              <div className="flex justify-between">
                <span>Amount:</span>
                <span className="font-medium">${finalTotal}</span>
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Redirecting to dashboard...
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <HiCreditCard className="w-6 h-6 text-pink-600 mr-2" />
            Complete Your Purchase
          </CardTitle>
          <CardDescription>
            Subscribe to {planName} - ${price}/{billing}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Order Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Order Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>{planName} ({billing})</span>
                  <span>${totalPrice}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax</span>
                  <span>${taxes}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-medium">
                  <span>Total</span>
                  <span>${finalTotal}</span>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Contact Information</h4>
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={paymentForm.email}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="your@email.com"
                />
              </div>
            </div>

            {/* Payment Information */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Payment Information</h4>
              
              <div>
                <Label htmlFor="cardName">Name on Card *</Label>
                <Input
                  id="cardName"
                  required
                  value={paymentForm.cardName}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, cardName: e.target.value }))}
                  placeholder="John Doe"
                />
              </div>

              <div>
                <Label htmlFor="cardNumber">Card Number *</Label>
                <Input
                  id="cardNumber"
                  required
                  value={paymentForm.cardNumber}
                  onChange={(e) => setPaymentForm(prev => ({ 
                    ...prev, 
                    cardNumber: formatCardNumber(e.target.value) 
                  }))}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="expiryDate">Expiry Date *</Label>
                  <Input
                    id="expiryDate"
                    required
                    value={paymentForm.expiryDate}
                    onChange={(e) => setPaymentForm(prev => ({ 
                      ...prev, 
                      expiryDate: formatExpiryDate(e.target.value) 
                    }))}
                    placeholder="MM/YY"
                    maxLength={5}
                  />
                </div>
                <div>
                  <Label htmlFor="cvv">CVV *</Label>
                  <Input
                    id="cvv"
                    required
                    value={paymentForm.cvv}
                    onChange={(e) => setPaymentForm(prev => ({ 
                      ...prev, 
                      cvv: e.target.value.replace(/\D/g, '') 
                    }))}
                    placeholder="123"
                    maxLength={4}
                  />
                </div>
              </div>
            </div>

            {/* Billing Address */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Billing Address</h4>
              
              <div>
                <Label htmlFor="street">Street Address *</Label>
                <Input
                  id="street"
                  required
                  value={paymentForm.billingAddress.street}
                  onChange={(e) => setPaymentForm(prev => ({ 
                    ...prev, 
                    billingAddress: { ...prev.billingAddress, street: e.target.value }
                  }))}
                  placeholder="123 Main Street"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    required
                    value={paymentForm.billingAddress.city}
                    onChange={(e) => setPaymentForm(prev => ({ 
                      ...prev, 
                      billingAddress: { ...prev.billingAddress, city: e.target.value }
                    }))}
                    placeholder="New York"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    required
                    value={paymentForm.billingAddress.state}
                    onChange={(e) => setPaymentForm(prev => ({ 
                      ...prev, 
                      billingAddress: { ...prev.billingAddress, state: e.target.value }
                    }))}
                    placeholder="NY"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="zipCode">ZIP Code *</Label>
                  <Input
                    id="zipCode"
                    required
                    value={paymentForm.billingAddress.zipCode}
                    onChange={(e) => setPaymentForm(prev => ({ 
                      ...prev, 
                      billingAddress: { ...prev.billingAddress, zipCode: e.target.value }
                    }))}
                    placeholder="10001"
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country *</Label>
                  <Input
                    id="country"
                    required
                    value={paymentForm.billingAddress.country}
                    onChange={(e) => setPaymentForm(prev => ({ 
                      ...prev, 
                      billingAddress: { ...prev.billingAddress, country: e.target.value }
                    }))}
                    placeholder="United States"
                  />
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <HiExclamationCircle className="w-5 h-5 text-red-600 mr-2" />
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
            )}

            {/* Security Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex">
                <HiLockClosed className="w-5 h-5 text-blue-600 mr-2" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Secure Payment</p>
                  <p>Your payment information is encrypted and secure. We use industry-standard SSL encryption.</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1"
                disabled={processing}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-pink-600 hover:bg-pink-700"
                disabled={processing}
              >
                {processing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <HiLockClosed className="w-4 h-4 mr-2" />
                    Pay ${finalTotal}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}