'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import SocialShare from '@/components/social/social-share'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  HiShare, 
  HiSave, 
  HiEye, 
  HiRefresh,
  HiHashtag,
  HiPhotograph
} from 'react-icons/hi'
import { FaInstagram, FaFacebook, FaTwitter } from 'react-icons/fa'

interface SocialMediaSettings {
  shareMessage: string
  weddingHashtag: string
  instagramHandle: string
  facebookPage: string
  twitterHandle: string
  enableSocialWall: boolean
}

export default function SocialMediaPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const params = useParams()
  const invitationId = params.invitationId as string
  
  const [settings, setSettings] = useState<SocialMediaSettings>({
    shareMessage: "You're invited to our special day! 💒✨",
    weddingHashtag: "#SarahAndJohnWedding",
    instagramHandle: "",
    facebookPage: "",
    twitterHandle: "",
    enableSocialWall: true
  })
  
  const [saving, setSaving] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)

  // Mock invitation data - in real app would come from API
  const mockInvitation = {
    id: invitationId,
    brideName: "Sarah",
    groomName: "John",
    eventDate: "2025-06-15",
    title: "Sarah & John Wedding"
  }

  const invitationUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/rsvp/${invitationId}`

  const handleSave = async () => {
    setSaving(true)
    try {
      // TODO: Save settings to API
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
      console.log('Saving social media settings:', settings)
      // Show success message
    } catch (error) {
      console.error('Error saving settings:', error)
    } finally {
      setSaving(false)
    }
  }

  const generateHashtag = () => {
    const hashtag = `#${mockInvitation.brideName}And${mockInvitation.groomName}Wedding${new Date(mockInvitation.eventDate).getFullYear()}`
    setSettings(prev => ({ ...prev, weddingHashtag: hashtag }))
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

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Social Media & Sharing</h1>
            <p className="text-gray-600">Configure how your invitation is shared on social media</p>
          </div>
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              onClick={() => setPreviewMode(!previewMode)}
            >
              <HiEye className="mr-2 h-4 w-4" />
              {previewMode ? 'Edit Settings' : 'Preview Sharing'}
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <HiSave className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>

        {previewMode ? (
          /* Preview Mode */
          <SocialShare
            invitationUrl={invitationUrl}
            brideName={mockInvitation.brideName}
            groomName={mockInvitation.groomName}
            eventDate={mockInvitation.eventDate}
            message={settings.shareMessage}
          />
        ) : (
          /* Settings Mode */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sharing Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Sharing Message</CardTitle>
                <CardDescription>
                  Customize the message that appears when your invitation is shared
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="shareMessage">Default Share Message</Label>
                  <Textarea
                    id="shareMessage"
                    placeholder="You're invited to our special day! 💒✨"
                    value={settings.shareMessage}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSettings(prev => ({ 
                      ...prev, 
                      shareMessage: e.target.value 
                    }))}
                    rows={3}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    This message will be included when guests share your invitation
                  </p>
                </div>

                <div>
                  <Label htmlFor="weddingHashtag">Wedding Hashtag</Label>
                  <div className="flex space-x-2">
                    <Input
                      id="weddingHashtag"
                      placeholder="#YourWeddingHashtag"
                      value={settings.weddingHashtag}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSettings(prev => ({ 
                        ...prev, 
                        weddingHashtag: e.target.value 
                      }))}
                    />
                    <Button variant="outline" onClick={generateHashtag}>
                      <HiRefresh className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Encourage guests to use this hashtag when posting about your wedding
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Social Media Accounts */}
            <Card>
              <CardHeader>
                <CardTitle>Social Media Accounts</CardTitle>
                <CardDescription>
                  Link your social media accounts to enhance sharing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="instagramHandle" className="flex items-center">
                    <FaInstagram className="w-4 h-4 mr-2 text-pink-500" />
                    Instagram Handle
                  </Label>
                  <Input
                    id="instagramHandle"
                    placeholder="@yourusername"
                    value={settings.instagramHandle}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSettings(prev => ({ 
                      ...prev, 
                      instagramHandle: e.target.value 
                    }))}
                  />
                </div>

                <div>
                  <Label htmlFor="facebookPage" className="flex items-center">
                    <FaFacebook className="w-4 h-4 mr-2 text-blue-600" />
                    Facebook Page
                  </Label>
                  <Input
                    id="facebookPage"
                    placeholder="https://facebook.com/yourpage"
                    value={settings.facebookPage}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSettings(prev => ({ 
                      ...prev, 
                      facebookPage: e.target.value 
                    }))}
                  />
                </div>

                <div>
                  <Label htmlFor="twitterHandle" className="flex items-center">
                    <FaTwitter className="w-4 h-4 mr-2 text-sky-500" />
                    Twitter Handle
                  </Label>
                  <Input
                    id="twitterHandle"
                    placeholder="@yourusername"
                    value={settings.twitterHandle}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSettings(prev => ({ 
                      ...prev, 
                      twitterHandle: e.target.value 
                    }))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sharing Analytics */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Sharing Analytics</CardTitle>
                <CardDescription>
                  Track how your invitation is being shared
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">45</div>
                    <div className="text-sm text-gray-600">Total Shares</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">23</div>
                    <div className="text-sm text-gray-600">WhatsApp</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">12</div>
                    <div className="text-sm text-gray-600">Facebook</div>
                  </div>
                  <div className="text-center p-4 bg-pink-50 rounded-lg">
                    <div className="text-2xl font-bold text-pink-600">10</div>
                    <div className="text-sm text-gray-600">Other</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Social Media Wall */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <HiPhotograph className="w-6 h-6 text-pink-600 mr-2" />
                  Social Media Wall
                </CardTitle>
                <CardDescription>
                  Display posts from guests using your wedding hashtag (Coming Soon)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center p-8 bg-gray-50 rounded-lg">
                  <HiPhotograph className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">Social Media Wall</p>
                  <p className="text-sm text-gray-500 mb-4">
                    Collect and display photos and posts from your guests using your wedding hashtag
                  </p>
                  <Button variant="outline" disabled>
                    Coming Soon
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Sharing Tips */}
        <Card>
          <CardHeader>
            <CardTitle>Sharing Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Best Practices</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Share your invitation 6-8 weeks before the wedding</li>
                  <li>• Include a personal message when sharing</li>
                  <li>• Use your wedding hashtag consistently</li>
                  <li>• Encourage guests to share and tag friends</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Platform Specific</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• WhatsApp: Perfect for family groups and close friends</li>
                  <li>• Facebook: Great for event pages and wider reach</li>
                  <li>• Instagram: Add link to bio and create stories</li>
                  <li>• Email: For formal invitations and older relatives</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}