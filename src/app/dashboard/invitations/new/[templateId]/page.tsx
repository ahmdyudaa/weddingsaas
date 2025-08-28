'use client'

import { useParams } from 'next/navigation'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { HiArrowLeft, HiEye, HiSave } from 'react-icons/hi'
import InvitationForm from '@/components/invitations/invitation-form'

export default function CreateInvitationPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const params = useParams()
  const templateId = params.templateId as string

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
          {/* The form component now includes the action buttons */}
        </div>

        <InvitationForm templateId={templateId} />
      </div>
    </DashboardLayout>
  )
}