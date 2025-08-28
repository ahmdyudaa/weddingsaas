import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import InvitationForm from '@/components/invitations/invitation-form'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

// Mock NextAuth
jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
}))

// Mock fetch
global.fetch = jest.fn()

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  refresh: jest.fn(),
}

const mockSession = {
  user: {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
  },
}

describe('InvitationForm Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(useRouter as jest.Mock).mockReturnValue(mockRouter)
    ;(useSession as jest.Mock).mockReturnValue({
      data: mockSession,
      status: 'authenticated',
    })
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true, invitation: { id: 'inv-123' } }),
    })
  })

  const defaultProps = {
    templateId: 'template-123',
    template: {
      id: 'template-123',
      name: 'Classic Template',
      config: {
        primaryColor: '#8B4513',
        secondaryColor: '#F5F5DC',
        fontFamily: 'serif',
      },
    },
  }

  it('renders all form sections', () => {
    render(<InvitationForm {...defaultProps} />)
    
    expect(screen.getByText('Basic Info')).toBeInTheDocument()
    expect(screen.getByText('Couple Details')).toBeInTheDocument()
    expect(screen.getByText('Event Details')).toBeInTheDocument()
    expect(screen.getByText('Love Story')).toBeInTheDocument()
    expect(screen.getByText('Photos & Social')).toBeInTheDocument()
    expect(screen.getByText('Preview Features')).toBeInTheDocument()
    expect(screen.getByText('Gift Information')).toBeInTheDocument()
  })

  it('validates required fields', async () => {
    render(<InvitationForm {...defaultProps} />)
    
    const submitButton = screen.getByText('Save Draft')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument()
    })
  })

  it('handles form submission successfully', async () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Fill required fields
    fireEvent.change(screen.getByLabelText(/invitation title/i), {
      target: { value: 'Our Wedding' },
    })

    fireEvent.click(screen.getByText('Couple Details'))
    fireEvent.change(screen.getByLabelText(/bride's full name/i), {
      target: { value: 'Jane Smith' },
    })
    fireEvent.change(screen.getByLabelText(/bride's display name/i), {
      target: { value: 'Jane' },
    })
    fireEvent.change(screen.getByLabelText(/groom's full name/i), {
      target: { value: 'John Doe' },
    })
    fireEvent.change(screen.getByLabelText(/groom's display name/i), {
      target: { value: 'John' },
    })

    fireEvent.click(screen.getByText('Event Details'))
    fireEvent.change(screen.getByLabelText(/wedding date/i), {
      target: { value: '2025-10-26' },
    })
    fireEvent.change(screen.getByLabelText(/time/i), {
      target: { value: '14:00' },
    })
    fireEvent.change(screen.getByLabelText(/venue name/i), {
      target: { value: 'The Grand Hall' },
    })
    fireEvent.change(screen.getByLabelText(/full address/i), {
      target: { value: '123 Main St, Anytown' },
    })
    
    const submitButton = screen.getByText('Save Draft')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/dashboard/invitations')
    })
  })

  it('handles form submission errors', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'An error occurred' }),
    })
    
    render(<InvitationForm {...defaultProps} />)
    
    // Fill and submit form
    fireEvent.change(screen.getByLabelText(/invitation title/i), {
      target: { value: 'Test Wedding' },
    })
    
    const submitButton = screen.getByText('Save Draft')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      // We are not testing for specific error messages here, just that the router was not called
      expect(mockRouter.push).not.toHaveBeenCalled()
    })
  })

  it('toggles between form sections', () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Initially, Basic Information should be expanded
    expect(screen.getByLabelText(/invitation title/i)).toBeVisible()
    
    // Click on Couple Details section
    fireEvent.click(screen.getByText('Couple Details'))
    
    // Couple Details should now be visible
    expect(screen.getByLabelText(/bride's full name/i)).toBeVisible()
    expect(screen.getByLabelText(/groom's full name/i)).toBeVisible()
  })
})