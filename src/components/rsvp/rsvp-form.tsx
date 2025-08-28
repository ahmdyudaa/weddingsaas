'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  HiCheck, 
  HiX, 
  HiHeart, 
  HiUsers,
  HiMail,
  HiPhone
} from 'react-icons/hi'

interface RSVPFormData {
  guestName: string
  email: string
  phone: string
  attendance: 'attending' | 'not_attending' | 'maybe'
  guestCount: number
  dietaryRestrictions: string
  message: string
}

interface RSVPFormProps {
  invitationId: string
  brideName: string
  groomName: string
  eventDate: string
  onSuccess?: () => void
}

export default function RSVPForm({ 
  invitationId, 
  brideName, 
  groomName, 
  eventDate,
  onSuccess 
}: RSVPFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<RSVPFormData>({
    defaultValues: {
      guestName: '',
      email: '',
      phone: '',
      attendance: 'attending',
      guestCount: 1,
      dietaryRestrictions: '',
      message: ''
    }
  })

  const attendance = watch('attendance')

  const onSubmit = async (data: RSVPFormData) => {
    try {
      setIsSubmitting(true)
      setSubmitStatus('idle')

      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          invitationId,
          ...data,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to submit RSVP')
      }

      setSubmitStatus('success')
      onSuccess?.()
    } catch (error) {
      console.error('Error submitting RSVP:', error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const attendanceOptions = [
    {
      value: 'attending',
      label: 'Yes, I will attend',
      icon: HiCheck,
      color: 'text-green-600 bg-green-50 border-green-200 hover:bg-green-100',
      selectedColor: 'bg-green-100 border-green-300 text-green-700'
    },
    {
      value: 'not_attending',
      label: 'Sorry, I cannot attend',
      icon: HiX,
      color: 'text-red-600 bg-red-50 border-red-200 hover:bg-red-100',
      selectedColor: 'bg-red-100 border-red-300 text-red-700'
    },
    {
      value: 'maybe',
      label: 'Maybe / Not sure yet',
      icon: HiHeart,
      color: 'text-yellow-600 bg-yellow-50 border-yellow-200 hover:bg-yellow-100',
      selectedColor: 'bg-yellow-100 border-yellow-300 text-yellow-700'
    }
  ]

  if (submitStatus === 'success') {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="text-center p-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HiCheck className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Thank You!
          </h3>
          <p className="text-gray-600 mb-4">
            Your RSVP has been successfully submitted. {brideName} & {groomName} will be notified.
          </p>
          <p className="text-sm text-gray-500">
            You should receive a confirmation email shortly.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl text-gray-900">
          RSVP for {brideName} & {groomName}
        </CardTitle>
        <CardDescription className="text-lg">
          {new Date(eventDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Guest Information */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 border-b pb-2">
              Your Information
            </h4>
            
            <div>
              <Label htmlFor="guestName">Full Name *</Label>
              <Input
                id="guestName"
                placeholder="Enter your full name"
                {...register('guestName', { required: 'Name is required' })}
              />
              {errors.guestName && (
                <p className="text-sm text-red-600 mt-1">{errors.guestName.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Invalid email address'
                    }
                  })}
                />
                {errors.email && (
                  <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1234567890"
                  {...register('phone')}
                />
              </div>
            </div>
          </div>

          {/* Attendance Selection */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 border-b pb-2">
              Will you be attending?
            </h4>
            
            <div className="grid grid-cols-1 gap-3">
              {attendanceOptions.map((option) => {
                const Icon = option.icon
                const isSelected = attendance === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setValue('attendance', option.value as any)}
                    className={`w-full p-4 border-2 rounded-lg text-left transition-colors ${
                      isSelected ? option.selectedColor : option.color
                    }`}
                  >
                    <div className="flex items-center">
                      <Icon className="w-5 h-5 mr-3" />
                      <span className="font-medium">{option.label}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Additional Details for Attending */}
          {attendance === 'attending' && (
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900 border-b pb-2">
                Additional Details
              </h4>
              
              <div>
                <Label htmlFor="guestCount">Number of Guests</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <HiUsers className="w-5 h-5 text-gray-400" />
                  <Input
                    id="guestCount"
                    type="number"
                    min="1"
                    max="10"
                    className="w-20"
                    {...register('guestCount', { 
                      required: 'Guest count is required',
                      min: { value: 1, message: 'At least 1 guest required' },
                      max: { value: 10, message: 'Maximum 10 guests allowed' }
                    })}
                  />
                  <span className="text-sm text-gray-600">including yourself</span>
                </div>
                {errors.guestCount && (
                  <p className="text-sm text-red-600 mt-1">{errors.guestCount.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="dietaryRestrictions">Dietary Restrictions</Label>
                <Input
                  id="dietaryRestrictions"
                  placeholder="e.g., Vegetarian, Gluten-free, Allergies"
                  {...register('dietaryRestrictions')}
                />
              </div>
            </div>
          )}

          {/* Message */}
          <div>
            <Label htmlFor="message">Message for the Couple (Optional)</Label>
            <Textarea
              id="message"
              placeholder="Share your wishes or any special message..."
              rows={3}
              {...register('message')}
            />
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <Button 
              type="submit" 
              className="w-full bg-pink-600 hover:bg-pink-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting RSVP...' : 'Submit RSVP'}
            </Button>
          </div>

          {submitStatus === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600">
                There was an error submitting your RSVP. Please try again.
              </p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}