'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HiLockClosed, HiCheck, HiExclamationCircle } from 'react-icons/hi'

// Extend window type to include snap
declare global {
  interface Window {
    snap: any;
  }
}

interface CheckoutProps {
  planId: string
  planName: string
  price: number
  billing: 'monthly' | 'yearly'
  onSuccess: (subscriptionId: string) => void
  onCancel: () => void
}

export default function Checkout({ 
  planId, 
  planName, 
  price, 
  billing, 
  onSuccess, 
  onCancel 
}: CheckoutProps) {
  const { data: session } = useSession();
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<'payment' | 'confirmation'>('payment')

  useEffect(() => {
    const snapScript = "https://app.sandbox.midtrans.com/snap/snap.js";
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;

    const script = document.createElement("script");
    script.src = snapScript;
    script.setAttribute("data-client-key", clientKey || '');
    script.async = true;

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePayment = async () => {
    setProcessing(true);
    setError(null);

    try {
      if (!session?.user) {
        throw new Error('You must be logged in to make a payment.');
      }

      const response = await fetch('/api/payment/midtrans-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          amount: price,
          customerDetails: {
            name: session.user.name,
            email: session.user.email,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get payment token.');
      }

      const { token } = await response.json();

      window.snap.pay(token, {
        onSuccess: function (result: any) {
          console.log('Midtrans payment success:', result);
          setStep('confirmation');
          // The actual subscription update should be handled by a webhook
          // for reliability. Here we optimistically call onSuccess.
          setTimeout(() => {
            onSuccess(result.order_id);
          }, 3000);
        },
        onPending: function (result: any) {
          console.log('Midtrans payment pending:', result);
          setError('Payment is pending. Please complete the payment.');
        },
        onError: function (result: any) {
          console.error('Midtrans payment error:', result);
          setError('Payment failed. Please try again.');
        },
        onClose: function () {
          console.log('Customer closed the popup without finishing the payment');
          if (step !== 'confirmation') {
            setError('Payment was not completed.');
          }
        },
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      // Snap.js handles its own loading state, so we can reset ours here
      setProcessing(false);
    }
  };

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
          <p className="text-sm text-gray-500">
            Redirecting to dashboard...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Complete Your Purchase</CardTitle>
          <CardDescription>
            You are subscribing to the {planName} plan.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Order Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>{planName} ({billing})</span>
                  <span>Rp {price.toLocaleString('id-ID')}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-medium">
                  <span>Total</span>
                  <span>Rp {price.toLocaleString('id-ID')}</span>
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
                  <p>All payments are securely processed by Midtrans.</p>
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
                type="button"
                onClick={handlePayment}
                className="flex-1 bg-pink-600 hover:bg-pink-700"
                disabled={processing}
              >
                {processing ? 'Loading...' : `Pay Rp ${price.toLocaleString('id-ID')}`}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}