'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  HiLocationMarker, 
  HiExternalLink, 
  HiPhone, 
  HiClipboardCopy 
} from 'react-icons/hi'

interface VenueMapProps {
  venue: string
  address: string
  coordinates?: {
    lat: number
    lng: number
  }
  phone?: string
  website?: string
  className?: string
}

export default function VenueMap({ 
  venue, 
  address, 
  coordinates,
  phone,
  website,
  className = "" 
}: VenueMapProps) {
  const [mapLoaded, setMapLoaded] = useState(false)

  // Generate Google Maps URLs
  const mapsUrl = coordinates 
    ? `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`
    : `https://www.google.com/maps/search/?q=${encodeURIComponent(`${venue} ${address}`)}`
  
  const directionsUrl = coordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${coordinates.lat},${coordinates.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${venue} ${address}`)}`

  const embedUrl = coordinates
    ? `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${coordinates.lat},${coordinates.lng}&zoom=15`
    : `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(`${venue} ${address}`)}&zoom=15`

  const copyAddress = useCallback(() => {
    navigator.clipboard.writeText(address)
    // Could add a toast notification here
    alert('Address copied to clipboard!')
  }, [address])

  const openInMaps = useCallback(() => {
    window.open(mapsUrl, '_blank')
  }, [mapsUrl])

  const getDirections = useCallback(() => {
    window.open(directionsUrl, '_blank')
  }, [directionsUrl])

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <HiLocationMarker className="w-6 h-6 text-pink-600 mr-2" />
          Venue Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Venue Info */}
        <div>
          <h3 className="font-semibold text-lg text-gray-900">{venue}</h3>
          <p className="text-gray-600 mt-1">{address}</p>
          
          <div className="flex flex-wrap gap-2 mt-3">
            <Button 
              size="sm" 
              onClick={getDirections}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <HiLocationMarker className="w-4 h-4 mr-1" />
              Get Directions
            </Button>
            
            <Button 
              size="sm" 
              variant="outline" 
              onClick={openInMaps}
            >
              <HiExternalLink className="w-4 h-4 mr-1" />
              Open in Maps
            </Button>
            
            <Button 
              size="sm" 
              variant="outline" 
              onClick={copyAddress}
            >
              <HiClipboardCopy className="w-4 h-4 mr-1" />
              Copy Address
            </Button>
          </div>

          {/* Contact Info */}
          {(phone || website) && (
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
              {phone && (
                <a 
                  href={`tel:${phone}`}
                  className="flex items-center hover:text-pink-600 transition-colors"
                >
                  <HiPhone className="w-4 h-4 mr-1" />
                  {phone}
                </a>
              )}
              {website && (
                <a 
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center hover:text-pink-600 transition-colors"
                >
                  <HiExternalLink className="w-4 h-4 mr-1" />
                  Website
                </a>
              )}
            </div>
          )}
        </div>

        {/* Google Maps Embed */}
        <div className="relative">
          {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? (
            <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
              <iframe
                src={embedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                onLoad={() => setMapLoaded(true)}
                className="w-full h-full"
              />
              {!mapLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
                </div>
              )}
            </div>
          ) : (
            <div className="aspect-video rounded-lg bg-gray-100 flex items-center justify-center">
              <div className="text-center p-6">
                <HiLocationMarker className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-3">Map preview not available</p>
                <Button 
                  size="sm" 
                  onClick={openInMaps}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  View on Google Maps
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Alternative Map Links */}
        <div className="text-center">
          <p className="text-sm text-gray-500 mb-2">Or open in your preferred map app:</p>
          <div className="flex justify-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const appleMapsUrl = coordinates
                  ? `http://maps.apple.com/?q=${coordinates.lat},${coordinates.lng}`
                  : `http://maps.apple.com/?q=${encodeURIComponent(`${venue} ${address}`)}`
                window.open(appleMapsUrl, '_blank')
              }}
            >
              Apple Maps
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const wazeUrl = coordinates
                  ? `https://waze.com/ul?ll=${coordinates.lat},${coordinates.lng}&navigate=yes`
                  : `https://waze.com/ul?q=${encodeURIComponent(`${venue} ${address}`)}&navigate=yes`
                window.open(wazeUrl, '_blank')
              }}
            >
              Waze
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Compact version for inline use
export function CompactVenueMap({ 
  venue, 
  address,
  coordinates,
  className = "" 
}: {
  venue: string
  address: string
  coordinates?: { lat: number; lng: number }
  className?: string
}) {
  const directionsUrl = coordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${coordinates.lat},${coordinates.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${venue} ${address}`)}`

  return (
    <div className={`flex items-start space-x-3 ${className}`}>
      <HiLocationMarker className="w-5 h-5 text-pink-600 mt-1 flex-shrink-0" />
      <div className="flex-1">
        <p className="font-medium text-gray-900">{venue}</p>
        <p className="text-sm text-gray-600">{address}</p>
        <Button
          size="sm"
          className="mt-2 bg-blue-600 hover:bg-blue-700"
          onClick={() => window.open(directionsUrl, '_blank')}
        >
          Get Directions
        </Button>
      </div>
    </div>
  )
}