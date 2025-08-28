'use client'

import { useAuth, useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { HiPlus, HiTemplate, HiUserGroup, HiEye, HiChartBar } from 'react-icons/hi'

export default function DashboardPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()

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
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-pink-500 to-rose-600 rounded-lg p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Welcome to Your Dashboard!</h1>
          <p className="text-pink-100 mb-4">
            Create beautiful digital wedding invitations in minutes. Start with a template or create from scratch.
          </p>
          <Link href="/dashboard/invitations/new">
            <Button className="bg-white text-pink-600 hover:bg-gray-100">
              <HiPlus className="mr-2 h-4 w-4" />
              Create New Invitation
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Invitations"
            value="0"
            description="Invitations created"
            icon={HiTemplate}
            color="bg-blue-500"
          />
          <StatsCard
            title="Total Views"
            value="0"
            description="People viewed your invitations"
            icon={HiEye}
            color="bg-green-500"
          />
          <StatsCard
            title="RSVP Responses"
            value="0"
            description="Guests have responded"
            icon={HiUserGroup}
            color="bg-purple-500"
          />
          <StatsCard
            title="Active Invitations"
            value="0"
            description="Currently published"
            icon={HiChartBar}
            color="bg-orange-500"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Get started with these common tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/dashboard/invitations/new">
                <Button className="w-full justify-start" variant="outline">
                  <HiPlus className="mr-2 h-4 w-4" />
                  Create New Invitation
                </Button>
              </Link>
              <Link href="/dashboard/invitations">
                <Button className="w-full justify-start" variant="outline">
                  <HiTemplate className="mr-2 h-4 w-4" />
                  Manage Invitations
                </Button>
              </Link>
              <Link href="/dashboard/rsvp">
                <Button className="w-full justify-start" variant="outline">
                  <HiUserGroup className="mr-2 h-4 w-4" />
                  View RSVP Responses
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest invitation activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <HiTemplate className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p>No recent activity</p>
                <p className="text-sm">Create your first invitation to get started</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>Follow these steps to create your first invitation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-pink-600 font-semibold text-sm">1</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Choose a Template</h4>
                  <p className="text-gray-600 text-sm">Select from our collection of beautiful wedding invitation templates</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-pink-600 font-semibold text-sm">2</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Customize Your Details</h4>
                  <p className="text-gray-600 text-sm">Add your wedding details, photos, and personalize the design</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-pink-600 font-semibold text-sm">3</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Share with Guests</h4>
                  <p className="text-gray-600 text-sm">Publish and share your invitation via WhatsApp, email, or social media</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

interface StatsCardProps {
  title: string
  value: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}

function StatsCard({ title, value, description, icon: Icon, color }: StatsCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center">
          <div className={`${color} p-3 rounded-lg`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}