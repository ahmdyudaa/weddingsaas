import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface CleanupConfig {
  planType: 'FREE' | 'BASIC' | 'PREMIUM' | 'ENTERPRISE'
  retentionDays: number
  warningDays: number
}

// Retention policies based on user plan
const RETENTION_POLICIES: CleanupConfig[] = [
  { planType: 'FREE', retentionDays: 30, warningDays: 7 },      // 30 days total, warn 7 days before
  { planType: 'BASIC', retentionDays: 90, warningDays: 14 },    // 90 days total, warn 14 days before
  { planType: 'PREMIUM', retentionDays: 365, warningDays: 30 }, // 1 year total, warn 30 days before
  { planType: 'ENTERPRISE', retentionDays: 1095, warningDays: 60 } // 3 years total, warn 60 days before
]

interface CleanupResult {
  deletedInvitations: number
  warningsSent: number
  errors: string[]
}

export class InvitationCleanupService {
  
  /**
   * Main cleanup method that deletes expired invitations and sends warnings
   */
  async runCleanup(): Promise<CleanupResult> {
    const result: CleanupResult = {
      deletedInvitations: 0,
      warningsSent: 0,
      errors: []
    }

    try {
      // Send warnings first
      const warningsResult = await this.sendExpirationWarnings()
      result.warningsSent = warningsResult.warningsSent
      result.errors.push(...warningsResult.errors)

      // Then delete expired invitations
      const deletionResult = await this.deleteExpiredInvitations()
      result.deletedInvitations = deletionResult.deletedInvitations
      result.errors.push(...deletionResult.errors)

      // Log cleanup summary
      console.log('Cleanup completed:', result)
      
      return result
    } catch (error) {
      console.error('Cleanup service error:', error)
      result.errors.push(`Cleanup failed: ${error}`)
      return result
    }
  }

  /**
   * Delete invitations that have passed their retention period
   */
  private async deleteExpiredInvitations(): Promise<{ deletedInvitations: number; errors: string[] }> {
    const result: { deletedInvitations: number; errors: string[] } = { deletedInvitations: 0, errors: [] }

    try {
      for (const policy of RETENTION_POLICIES) {
        const cutoffDate = new Date()
        cutoffDate.setDate(cutoffDate.getDate() - policy.retentionDays)

        // Find expired invitations for this plan type
        const expiredInvitations = await prisma.invitation.findMany({
          where: {
            user: {
              planType: policy.planType
            },
            eventDate: {
              lt: cutoffDate
            },
            status: {
              not: 'archived' // Don't delete already archived invitations
            }
          },
          include: {
            user: {
              select: { id: true, email: true, name: true }
            },
            rsvps: true,
            analytics: true
          }
        })

        // Delete each expired invitation
        for (const invitation of expiredInvitations) {
          try {
            await this.deleteInvitationAndRelatedData(invitation.id)
            result.deletedInvitations++

            // Send deletion notification to user
            await this.sendDeletionNotification(invitation.user, invitation)
            
            console.log(`Deleted expired invitation: ${invitation.id} for user: ${invitation.user.email}`)
          } catch (error) {
            const errorMsg = `Failed to delete invitation ${invitation.id}: ${error}`
            result.errors.push(errorMsg)
            console.error(errorMsg)
          }
        }
      }

      return result
    } catch (error) {
      result.errors.push(`Delete expired invitations failed: ${error}`)
      return result
    }
  }

  /**
   * Send warnings to users whose invitations will be deleted soon
   */
  private async sendExpirationWarnings(): Promise<{ warningsSent: number; errors: string[] }> {
    const result: { warningsSent: number; errors: string[] } = { warningsSent: 0, errors: [] }

    try {
      for (const policy of RETENTION_POLICIES) {
        const warningDate = new Date()
        warningDate.setDate(warningDate.getDate() - (policy.retentionDays - policy.warningDays))

        const deletionDate = new Date()
        deletionDate.setDate(deletionDate.getDate() - policy.retentionDays)

        // Find invitations that need warnings
        const invitationsNeedingWarning = await prisma.invitation.findMany({
          where: {
            user: {
              planType: policy.planType
            },
            eventDate: {
              gte: deletionDate,
              lt: warningDate
            },
            expirationWarningDate: null, // Haven't sent warning yet
            status: {
              not: 'archived'
            }
          },
          include: {
            user: {
              select: { id: true, email: true, name: true }
            }
          }
        })

        // Send warnings
        for (const invitation of invitationsNeedingWarning) {
          try {
            const daysUntilDeletion = policy.warningDays
            await this.sendExpirationWarning(invitation.user, invitation, daysUntilDeletion)
            
            // Mark warning as sent
            await prisma.invitation.update({
              where: { id: invitation.id },
              data: { expirationWarningDate: new Date() }
            })

            result.warningsSent++
            console.log(`Sent expiration warning for invitation: ${invitation.id} to user: ${invitation.user.email}`)
          } catch (error) {
            const errorMsg = `Failed to send warning for invitation ${invitation.id}: ${error}`
            result.errors.push(errorMsg)
            console.error(errorMsg)
          }
        }
      }

      return result
    } catch (error) {
      result.errors.push(`Send expiration warnings failed: ${error}`)
      return result
    }
  }

  /**
   * Delete invitation and all related data
   */
  private async deleteInvitationAndRelatedData(invitationId: string): Promise<void> {
    await prisma.$transaction(async (tx: any) => {
      // Delete analytics records
      await tx.analytics.deleteMany({
        where: { invitationId }
      })

      // Delete RSVP records
      await tx.rSVP.deleteMany({
        where: { invitationId }
      })

      // Finally delete the invitation
      await tx.invitation.delete({
        where: { id: invitationId }
      })
    })
  }

  /**
   * Send expiration warning email to user
   */
  private async sendExpirationWarning(user: any, invitation: any, daysUntilDeletion: number): Promise<void> {
    // TODO: Implement actual email service
    console.log(`Sending expiration warning to ${user.email}:`)
    console.log(`Your invitation "${invitation.title}" will be deleted in ${daysUntilDeletion} days.`)
    console.log(`Event date was: ${invitation.eventDate}`)
    console.log(`To preserve this invitation, please upgrade your plan or archive it manually.`)
    
    // In a real implementation, you would use an email service like:
    // await emailService.send({
    //   to: user.email,
    //   template: 'invitation-expiration-warning',
    //   data: {
    //     userName: user.name,
    //     invitationTitle: invitation.title,
    //     eventDate: invitation.eventDate,
    //     daysUntilDeletion,
    //     upgradeUrl: `${process.env.NEXTAUTH_URL}/dashboard/subscription`,
    //     archiveUrl: `${process.env.NEXTAUTH_URL}/dashboard/invitations/${invitation.id}/archive`
    //   }
    // })
  }

  /**
   * Send deletion notification email to user
   */
  private async sendDeletionNotification(user: any, invitation: any): Promise<void> {
    // TODO: Implement actual email service
    console.log(`Sending deletion notification to ${user.email}:`)
    console.log(`Your invitation "${invitation.title}" has been automatically deleted.`)
    console.log(`Event date was: ${invitation.eventDate}`)
    console.log(`This was done according to your plan's retention policy.`)
    
    // In a real implementation:
    // await emailService.send({
    //   to: user.email,
    //   template: 'invitation-deleted',
    //   data: {
    //     userName: user.name,
    //     invitationTitle: invitation.title,
    //     eventDate: invitation.eventDate,
    //     retentionPolicy: `${this.getRetentionDays(user.planType)} days`,
    //     upgradeUrl: `${process.env.NEXTAUTH_URL}/dashboard/subscription`
    //   }
    // })
  }

  /**
   * Get retention days for a specific plan
   */
  private getRetentionDays(planType: string): number {
    const policy = RETENTION_POLICIES.find(p => p.planType === planType)
    return policy?.retentionDays || 30
  }

  /**
   * Manual cleanup method for specific user or invitation
   */
  async cleanupUserInvitations(userId: string): Promise<CleanupResult> {
    const result: CleanupResult = {
      deletedInvitations: 0,
      warningsSent: 0,
      errors: []
    }

    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          invitations: {
            where: {
              status: { not: 'archived' }
            }
          }
        }
      })

      if (!user) {
        result.errors.push('User not found')
        return result
      }

      const policy = RETENTION_POLICIES.find(p => p.planType === user.planType)
      if (!policy) {
        result.errors.push('No retention policy found for user plan')
        return result
      }

      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - policy.retentionDays)

      for (const invitation of user.invitations) {
        if (new Date(invitation.eventDate) < cutoffDate) {
          try {
            await this.deleteInvitationAndRelatedData(invitation.id)
            result.deletedInvitations++
          } catch (error) {
            result.errors.push(`Failed to delete invitation ${invitation.id}: ${error}`)
          }
        }
      }

      return result
    } catch (error) {
      result.errors.push(`User cleanup failed: ${error}`)
      return result
    }
  }

  /**
   * Archive invitation instead of deleting (premium feature)
   */
  async archiveInvitation(invitationId: string, userId: string): Promise<boolean> {
    try {
      const invitation = await prisma.invitation.findFirst({
        where: {
          id: invitationId,
          userId: userId
        }
      })

      if (!invitation) {
        throw new Error('Invitation not found or unauthorized')
      }

      await prisma.invitation.update({
        where: { id: invitationId },
        data: { 
          status: 'archived',
          archivedAt: new Date()
        }
      })

      return true
    } catch (error) {
      console.error('Archive invitation error:', error)
      return false
    }
  }

  /**
   * Get cleanup statistics
   */
  async getCleanupStats(): Promise<{
    totalInvitations: number
    expiredInvitations: number
    pendingDeletion: number
    archivedInvitations: number
  }> {
    const [total, expired, archived] = await Promise.all([
      prisma.invitation.count(),
      prisma.invitation.count({
        where: {
          eventDate: {
            lt: new Date()
          },
          status: { not: 'archived' }
        }
      }),
      prisma.invitation.count({
        where: {
          status: 'archived'
        }
      })
    ])

    // Calculate pending deletion based on retention policies
    let pendingDeletion = 0
    for (const policy of RETENTION_POLICIES) {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - policy.retentionDays)

      const count = await prisma.invitation.count({
        where: {
          user: {
            planType: policy.planType
          },
          eventDate: {
            lt: cutoffDate
          },
          status: { not: 'archived' }
        }
      })
      
      pendingDeletion += count
    }

    return {
      totalInvitations: total,
      expiredInvitations: expired,
      pendingDeletion,
      archivedInvitations: archived
    }
  }
}

// Export singleton instance
export const cleanupService = new InvitationCleanupService()