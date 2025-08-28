'use client'

import { useState } from 'react'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import {
  HiPlus,
  HiTemplate,
  HiEye,
  HiPencil,
  HiShare,
  HiDuplicate,
  HiTrash,
  HiSearch,
  HiUsers
} from 'react-icons/hi'

// Mock data - in real app this would come from API
const mockInvitations = [
  {
    id: '1',
    title: 'Sarah & John Wedding',
    status: 'published',
    views: 125,
    rsvpCount: 45,
    eventDate: '2025-06-15',
    createdAt: '2025-01-15',
    thumbnail: '/placeholder-invitation.jpg'
  },
  {
    id: '2',
    title: 'Mike & Lisa Engagement',
    status: 'draft',
    views: 0,
    rsvpCount: 0,
    eventDate: '2025-03-20',
    createdAt: '2025-01-10',
    thumbnail: '/placeholder-invitation.jpg'
  }
]

export default function InvitationsPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [invitations] = useState(mockInvitations)

  const filteredInvitations = invitations.filter(invitation =>
    invitation.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Invitations</h1>
            <p className="text-gray-600">Manage your wedding invitations and track their performance</p>
          </div>
          <Link href="/dashboard/invitations/new">
            <Button>
              <HiPlus className="mr-2 h-4 w-4" />
              Create New
            </Button>
          </Link>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search invitations..."
                    value={searchTerm}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button variant="outline">Filter</Button>
              <Button variant="outline">Sort</Button>
            </div>
          </CardContent>
        </Card>

        {/* Invitations Grid */}
        {filteredInvitations.length === 0 ? (
          <Card>
            <CardContent className="p-12">
              <div className="text-center">
                <HiTemplate className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? 'No invitations found' : 'No invitations yet'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {searchTerm 
                    ? 'Try adjusting your search terms'
                    : 'Create your first beautiful wedding invitation to get started'
                  }
                </p>
                <Link href="/dashboard/invitations/new">
                  <Button>
                    <HiPlus className="mr-2 h-4 w-4" />
                    Create Your First Invitation
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInvitations.map((invitation) => (
              <InvitationCard key={invitation.id} invitation={invitation} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

interface InvitationCardProps {
  invitation: {
    id: string
    title: string
    status: string
    views: number
    rsvpCount: number
    eventDate: string
    createdAt: string
    thumbnail: string
  }
}

function InvitationCard({ invitation }: InvitationCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800'
      case 'draft': return 'bg-yellow-100 text-yellow-800'
      case 'archived': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="aspect-video bg-gradient-to-br from-pink-100 to-rose-200 rounded-lg mb-3 flex items-center justify-center">
          <HiTemplate className="h-12 w-12 text-pink-400" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg truncate">{invitation.title}</CardTitle>
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(invitation.status)}`}>
              {invitation.status}
            </span>
          </div>
          <CardDescription>
            Event: {formatDate(invitation.eventDate)}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{invitation.views}</div>
            <div className="text-xs text-gray-600">Views</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{invitation.rsvpCount}</div>
            <div className="text-xs text-gray-600">RSVPs</div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-2 mb-3">
          <Link href={`/dashboard/invitations/${invitation.id}/edit`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              <HiPencil className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
          <Button variant="outline" size="sm">
            <HiEye className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm">
            <HiShare className="h-4 w-4" />
          </Button>
        </div>

        {/* RSVP Management Link */}
        <Link href={`/dashboard/invitations/${invitation.id}/rsvp`} className="block mb-2">
          <Button variant="outline" size="sm" className="w-full">
            <HiUsers className="h-4 w-4 mr-2" />
            Manage RSVPs
          </Button>
        </Link>

        {/* Social Media Management Link */}
        <Link href={`/dashboard/invitations/${invitation.id}/social`} className="block">
          <Button variant="outline" size="sm" className="w-full">
            <HiShare className="h-4 w-4 mr-2" />
            Social & Sharing
          </Button>
        </Link>

        <div className="mt-3 text-xs text-gray-500">
          Created {formatDate(invitation.createdAt)}
        </div>
      </CardContent>
    </Card>
  )
}