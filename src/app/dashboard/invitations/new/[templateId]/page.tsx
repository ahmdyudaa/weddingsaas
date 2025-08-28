'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import CountdownTimer, { CompactCountdownTimer } from '@/components/ui/countdown-timer'
import VenueMap, { CompactVenueMap } from '@/components/ui/venue-map'
import { 
  HiArrowLeft, 
  HiEye, 
  HiSave, 
  HiTemplate,
  HiCalendar,
  HiLocationMarker,
  HiHeart,
  HiCamera,
  HiGift,
  HiClock
} from 'react-icons/hi'

interface InvitationFormData {
  title: string
  brideFullName: string
  brideName: string
  brideParents: string
  groomFullName: string
  groomName: string
  groomParents: string
  eventDate: string
  eventTime: string
  venue: string
  address: string
  loveStory: string
  message: string
  whatsappNumber: string
  instagramBride: string
  instagramGroom: string
  giftAccountName: string
  giftAccountNumber: string
  giftBankName: string
}

export default function CreateInvitationPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const params = useParams()
  const router = useRouter()
  const templateId = params.templateId as string
  
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm<InvitationFormData>({
    defaultValues: {
      title: '',
      brideFullName: '',
      brideName: '',
      brideParents: '',
      groomFullName: '',
      groomName: '',
      groomParents: '',
      eventDate: '',
      eventTime: '',
      venue: '',
      address: '',
      loveStory: '',
      message: '',
      whatsappNumber: '',
      instagramBride: '',
      instagramGroom: '',
      giftAccountName: '',
      giftAccountNumber: '',
      giftBankName: ''
    }
  })

  const [activeSection, setActiveSection] = useState('basic')
  
  const onSubmit = async (data: InvitationFormData) => {
    try {
      // TODO: Save invitation to database
      console.log('Saving invitation:', data)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      router.push('/dashboard/invitations')
    } catch (error) {
      console.error('Error saving invitation:', error)
    }
  }

  const sections = [
    { id: 'basic', name: 'Basic Info', icon: HiTemplate },
    { id: 'couple', name: 'Couple Details', icon: HiHeart },
    { id: 'event', name: 'Event Details', icon: HiCalendar },
    { id: 'story', name: 'Love Story', icon: HiHeart },
    { id: 'media', name: 'Photos & Social', icon: HiCamera },
    { id: 'preview', name: 'Preview Features', icon: HiEye },
    { id: 'gift', name: 'Gift Information', icon: HiGift }
  ]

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

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard/invitations/new">
              <Button variant="outline" size="sm">
                <HiArrowLeft className="mr-2 h-4 w-4" />
                Back to Templates
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create Your Invitation</h1>
              <p className="text-gray-600">Fill in your wedding details to personalize your invitation</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline">
              <HiEye className="mr-2 h-4 w-4" />
              Preview
            </Button>
            <Button form="invitation-form" type="submit" disabled={isSubmitting}>
              <HiSave className="mr-2 h-4 w-4" />
              {isSubmitting ? 'Saving...' : 'Save Draft'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Section Navigation */}
          <div className="col-span-12 lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sections</CardTitle>
                <CardDescription>Complete each section to create your invitation</CardDescription>
              </CardHeader>
              <CardContent className="p-3">
                <nav className="space-y-1">
                  {sections.map((section) => {
                    const Icon = section.icon
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => setActiveSection(section.id)}
                        className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          activeSection === section.id
                            ? 'bg-pink-100 text-pink-700'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                      >
                        <Icon className="mr-3 h-4 w-4" />
                        {section.name}
                      </button>
                    )
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Form Content */}
          <div className="col-span-12 lg:col-span-9">
            <form id="invitation-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Information */}
              {activeSection === 'basic' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>General details about your invitation</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="title">Invitation Title *</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Sarah & John Wedding"
                        {...register('title', { required: 'Title is required' })}
                      />
                      {errors.title && (
                        <p className="text-sm text-red-600 mt-1">{errors.title.message}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Couple Details */}
              {activeSection === 'couple' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Couple Details</CardTitle>
                    <CardDescription>Information about the bride and groom</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Bride Information */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 border-b pb-2">Bride Information</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="brideFullName">Full Name *</Label>
                          <Input
                            id="brideFullName"
                            placeholder="Sarah Elizabeth Johnson"
                            {...register('brideFullName', { required: 'Bride full name is required' })}
                          />
                          {errors.brideFullName && (
                            <p className="text-sm text-red-600 mt-1">{errors.brideFullName.message}</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="brideName">Display Name *</Label>
                          <Input
                            id="brideName"
                            placeholder="Sarah"
                            {...register('brideName', { required: 'Bride display name is required' })}
                          />
                          {errors.brideName && (
                            <p className="text-sm text-red-600 mt-1">{errors.brideName.message}</p>
                          )}
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="brideParents">Parents Names</Label>
                        <Input
                          id="brideParents"
                          placeholder="Mr. & Mrs. Robert Johnson"
                          {...register('brideParents')}
                        />
                      </div>
                    </div>

                    {/* Groom Information */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 border-b pb-2">Groom Information</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="groomFullName">Full Name *</Label>
                          <Input
                            id="groomFullName"
                            placeholder="John Michael Smith"
                            {...register('groomFullName', { required: 'Groom full name is required' })}
                          />
                          {errors.groomFullName && (
                            <p className="text-sm text-red-600 mt-1">{errors.groomFullName.message}</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="groomName">Display Name *</Label>
                          <Input
                            id="groomName"
                            placeholder="John"
                            {...register('groomName', { required: 'Groom display name is required' })}
                          />
                          {errors.groomName && (
                            <p className="text-sm text-red-600 mt-1">{errors.groomName.message}</p>
                          )}
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="groomParents">Parents Names</Label>
                        <Input
                          id="groomParents"
                          placeholder="Mr. & Mrs. David Smith"
                          {...register('groomParents')}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Event Details */}
              {activeSection === 'event' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Event Details</CardTitle>
                    <CardDescription>When and where your special day will take place</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="eventDate">Wedding Date *</Label>
                        <Input
                          id="eventDate"
                          type="date"
                          {...register('eventDate', { required: 'Event date is required' })}
                        />
                        {errors.eventDate && (
                          <p className="text-sm text-red-600 mt-1">{errors.eventDate.message}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="eventTime">Time *</Label>
                        <Input
                          id="eventTime"
                          type="time"
                          {...register('eventTime', { required: 'Event time is required' })}
                        />
                        {errors.eventTime && (
                          <p className="text-sm text-red-600 mt-1">{errors.eventTime.message}</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="venue">Venue Name *</Label>
                      <Input
                        id="venue"
                        placeholder="Grand Ballroom, Hotel Magnifico"
                        {...register('venue', { required: 'Venue is required' })}
                      />
                      {errors.venue && (
                        <p className="text-sm text-red-600 mt-1">{errors.venue.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="address">Full Address *</Label>
                      <Textarea
                        id="address"
                        placeholder="123 Wedding Street, Celebration City, State 12345"
                        rows={3}
                        {...register('address', { required: 'Address is required' })}
                      />
                      {errors.address && (
                        <p className="text-sm text-red-600 mt-1">{errors.address.message}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Love Story */}
              {activeSection === 'story' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Love Story & Message</CardTitle>
                    <CardDescription>Share your story and welcome message</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="loveStory">Your Love Story</Label>
                      <Textarea
                        id="loveStory"
                        placeholder="Tell your guests how you met and your journey together..."
                        rows={4}
                        {...register('loveStory')}
                      />
                    </div>
                    <div>
                      <Label htmlFor="message">Welcome Message</Label>
                      <Textarea
                        id="message"
                        placeholder="A special message to your guests..."
                        rows={3}
                        {...register('message')}
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Photos & Social Media */}
              {activeSection === 'media' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Photos & Social Media</CardTitle>
                    <CardDescription>Upload photos and add social media links</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Photo Upload Section */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 border-b pb-2">Photo Gallery</h4>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <HiCamera className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-gray-600 mb-2">Upload your photos</p>
                        <p className="text-sm text-gray-500 mb-4">Drag and drop files here, or click to browse</p>
                        <Button type="button" variant="outline">
                          Choose Files
                        </Button>
                      </div>
                    </div>

                    {/* Social Media Links */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 border-b pb-2">Social Media</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="instagramBride">Bride's Instagram</Label>
                          <Input
                            id="instagramBride"
                            placeholder="@username"
                            {...register('instagramBride')}
                          />
                        </div>
                        <div>
                          <Label htmlFor="instagramGroom">Groom's Instagram</Label>
                          <Input
                            id="instagramGroom"
                            placeholder="@username"
                            {...register('instagramGroom')}
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="whatsappNumber">WhatsApp Number (for RSVP)</Label>
                        <Input
                          id="whatsappNumber"
                          placeholder="+1234567890"
                          {...register('whatsappNumber')}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Preview Features */}
              {activeSection === 'preview' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Preview Features</CardTitle>
                    <CardDescription>See how your countdown timer and venue map will look</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    {/* Countdown Timer Preview */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 border-b pb-2">Countdown Timer</h4>
                      {watch('eventDate') && watch('brideName') && watch('groomName') ? (
                        <CountdownTimer
                          targetDate={watch('eventDate')}
                          brideName={watch('brideName')}
                          groomName={watch('groomName')}
                        />
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                          <HiClock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-600">Fill in event date and couple names to preview countdown timer</p>
                        </div>
                      )}
                    </div>

                    {/* Venue Map Preview */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 border-b pb-2">Venue Map</h4>
                      {watch('venue') && watch('address') ? (
                        <VenueMap
                          venue={watch('venue')}
                          address={watch('address')}
                        />
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                          <HiLocationMarker className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-600">Fill in venue details to preview map integration</p>
                        </div>
                      )}
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-800">
                        <strong>Note:</strong> These interactive features will be automatically included in your published invitation.
                        Guests will see a live countdown timer and interactive Google Maps for your venue.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Gift Information */}
              {activeSection === 'gift' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Gift Information</CardTitle>
                    <CardDescription>Optional: Add bank account details for gifts</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                      <p className="text-sm text-blue-800">
                        <strong>Note:</strong> This information is optional. Only add if you want to include gift account details in your invitation.
                      </p>
                    </div>
                    
                    <div>
                      <Label htmlFor="giftAccountName">Account Holder Name</Label>
                      <Input
                        id="giftAccountName"
                        placeholder="John & Sarah Smith"
                        {...register('giftAccountName')}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="giftBankName">Bank Name</Label>
                        <Input
                          id="giftBankName"
                          placeholder="Bank of America"
                          {...register('giftBankName')}
                        />
                      </div>
                      <div>
                        <Label htmlFor="giftAccountNumber">Account Number</Label>
                        <Input
                          id="giftAccountNumber"
                          placeholder="1234567890"
                          {...register('giftAccountNumber')}
                        />
                      </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-sm text-yellow-800">
                        <strong>Privacy Notice:</strong> This information will be displayed on your invitation. Make sure you're comfortable sharing these details with your guests.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}