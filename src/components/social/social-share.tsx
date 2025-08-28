'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  HiShare, 
  HiClipboardCopy, 
  HiCheck 
} from 'react-icons/hi'
import { 
  FaFacebook, 
  FaTwitter, 
  FaWhatsapp, 
  FaInstagram, 
  FaTelegram, 
  FaLinkedin 
} from 'react-icons/fa'

interface SocialShareProps {
  invitationUrl: string
  brideName: string
  groomName: string
  eventDate: string
  message?: string
  className?: string
}

export default function SocialShare({ 
  invitationUrl, 
  brideName, 
  groomName, 
  eventDate,
  message,
  className = ""
}: SocialShareProps) {
  const [copied, setCopied] = useState(false)

  const shareText = message || `You're invited to ${brideName} & ${groomName}'s wedding on ${new Date(eventDate).toLocaleDateString()}! 💒✨`
  const shareUrl = invitationUrl

  const socialPlatforms = [
    {
      name: 'Facebook',
      icon: FaFacebook,
      color: 'bg-blue-600 hover:bg-blue-700',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`
    },
    {
      name: 'Twitter',
      icon: FaTwitter,
      color: 'bg-sky-500 hover:bg-sky-600',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`
    },
    {
      name: 'WhatsApp',
      icon: FaWhatsapp,
      color: 'bg-green-500 hover:bg-green-600',
      url: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`
    },
    {
      name: 'Instagram',
      icon: FaInstagram,
      color: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600',
      url: '', // Instagram doesn't support direct sharing via URL
      note: 'Copy link to share in bio or stories'
    },
    {
      name: 'Telegram',
      icon: FaTelegram,
      color: 'bg-blue-500 hover:bg-blue-600',
      url: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`
    },
    {
      name: 'LinkedIn',
      icon: FaLinkedin,
      color: 'bg-blue-700 hover:bg-blue-800',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`
    }
  ]

  const handleShare = (platform: typeof socialPlatforms[0]) => {
    if (platform.url) {
      window.open(platform.url, '_blank', 'width=600,height=400')
    } else {
      // For Instagram, just copy the link
      copyToClipboard()
    }
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${brideName} & ${groomName}'s Wedding`,
          text: shareText,
          url: shareUrl,
        })
      } catch (err) {
        console.error('Error sharing:', err)
      }
    } else {
      copyToClipboard()
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <HiShare className="w-6 h-6 text-pink-600 mr-2" />
          Share Your Invitation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Share Message Preview */}
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-2">Preview message:</p>
          <p className="text-gray-900 italic">"{shareText}"</p>
        </div>

        {/* Quick Actions */}
        <div className="flex space-x-2">
          <Button 
            onClick={handleNativeShare}
            className="flex-1 bg-pink-600 hover:bg-pink-700"
          >
            <HiShare className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button 
            variant="outline"
            onClick={copyToClipboard}
            className="flex-1"
          >
            {copied ? (
              <>
                <HiCheck className="w-4 h-4 mr-2 text-green-600" />
                Copied!
              </>
            ) : (
              <>
                <HiClipboardCopy className="w-4 h-4 mr-2" />
                Copy Link
              </>
            )}
          </Button>
        </div>

        {/* Social Media Platforms */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Share on social media:</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {socialPlatforms.map((platform) => {
              const Icon = platform.icon
              return (
                <Button
                  key={platform.name}
                  variant="outline"
                  onClick={() => handleShare(platform)}
                  className={`${platform.color} text-white border-0 hover:text-white justify-start`}
                  title={platform.note || `Share on ${platform.name}`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {platform.name}
                </Button>
              )
            })}
          </div>
        </div>

        {/* Direct Link */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Direct invitation link:
          </label>
          <div className="flex">
            <input
              type="text"
              value={shareUrl}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md bg-gray-50 text-sm"
            />
            <Button
              onClick={copyToClipboard}
              variant="outline"
              className="rounded-l-none border-l-0"
            >
              {copied ? <HiCheck className="w-4 h-4 text-green-600" /> : <HiClipboardCopy className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Share Tips */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h5 className="font-medium text-blue-900 mb-2">Sharing Tips:</h5>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Share early to give guests time to plan</li>
            <li>• Include a personal message when sharing</li>
            <li>• For Instagram, copy the link and add to your bio or stories</li>
            <li>• Consider creating a wedding hashtag for social media</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

// Compact sharing component for smaller spaces
export function CompactSocialShare({ 
  invitationUrl, 
  brideName, 
  groomName,
  className = ""
}: {
  invitationUrl: string
  brideName: string
  groomName: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  const shareOnWhatsApp = () => {
    const message = `You're invited to ${brideName} & ${groomName}'s wedding! 💒✨ ${invitationUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank')
  }

  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(invitationUrl)}`, '_blank')
  }

  return (
    <div className={`flex space-x-2 ${className}`}>
      <Button size="sm" onClick={shareOnWhatsApp} className="bg-green-500 hover:bg-green-600">
        <FaWhatsapp className="w-4 h-4" />
      </Button>
      <Button size="sm" onClick={shareOnFacebook} className="bg-blue-600 hover:bg-blue-700">
        <FaFacebook className="w-4 h-4" />
      </Button>
      <Button size="sm" variant="outline" onClick={copyToClipboard}>
        {copied ? <HiCheck className="w-4 h-4 text-green-600" /> : <HiClipboardCopy className="w-4 h-4" />}
      </Button>
    </div>
  )
}