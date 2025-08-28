#!/usr/bin/env node

/**
 * Daily cleanup cron job for Wedding SaaS
 * 
 * This script should be run daily to clean up expired invitations
 * and send expiration warnings to users.
 * 
 * Usage:
 * - Add to crontab: 0 2 * * * /path/to/your/project/scripts/cleanup-cron.js
 * - Or run manually: node scripts/cleanup-cron.js
 * 
 * The script runs at 2 AM daily to minimize impact on active users.
 */

import { cleanupService } from '../src/lib/cleanup-service.js'

async function runDailyCleanup() {
  console.log(`[${new Date().toISOString()}] Starting daily cleanup job...`)
  
  try {
    const result = await cleanupService.runCleanup()
    
    console.log(`[${new Date().toISOString()}] Cleanup completed successfully:`)
    console.log(`  - Deleted invitations: ${result.deletedInvitations}`)
    console.log(`  - Warnings sent: ${result.warningsSent}`)
    
    if (result.errors.length > 0) {
      console.log(`  - Errors encountered: ${result.errors.length}`)
      result.errors.forEach(error => {
        console.error(`    Error: ${error}`)
      })
    }

    // Send summary to admin if there were significant actions or errors
    if (result.deletedInvitations > 0 || result.warningsSent > 10 || result.errors.length > 0) {
      await sendAdminSummary(result)
    }

    process.exit(0)
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Cleanup job failed:`, error)
    
    // Send alert to admin about failure
    await sendAdminAlert(error)
    
    process.exit(1)
  }
}

async function sendAdminSummary(result) {
  // TODO: Implement actual email notification to admin
  console.log('Admin summary would be sent:')
  console.log(`Subject: Daily Cleanup Summary - ${new Date().toDateString()}`)
  console.log(`Body: 
    Daily cleanup completed with the following results:
    
    - Invitations deleted: ${result.deletedInvitations}
    - Expiration warnings sent: ${result.warningsSent}
    - Errors: ${result.errors.length}
    
    ${result.errors.length > 0 ? 'Errors:\n' + result.errors.map(e => `- ${e}`).join('\n') : ''}
    
    Time: ${new Date().toISOString()}
  `)
}

async function sendAdminAlert(error) {
  // TODO: Implement actual email notification to admin
  console.log('Admin alert would be sent:')
  console.log(`Subject: ALERT: Cleanup Job Failed - ${new Date().toDateString()}`)
  console.log(`Body:
    The daily cleanup job has failed with the following error:
    
    ${error}
    
    Please check the system logs and resolve the issue.
    
    Time: ${new Date().toISOString()}
  `)
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runDailyCleanup()
}