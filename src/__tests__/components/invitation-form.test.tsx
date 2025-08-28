import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import InvitationForm from '@/components/forms/invitation-form'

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
    
    expect(screen.getByText('Basic Information')).toBeInTheDocument()
    expect(screen.getByText('Couple Details')).toBeInTheDocument()
    expect(screen.getByText('Event Details')).toBeInTheDocument()
    expect(screen.getByText('Love Story')).toBeInTheDocument()
    expect(screen.getByText('Media & Social')).toBeInTheDocument()
    expect(screen.getByText('Preview & Publish')).toBeInTheDocument()
  })

  it('validates required fields', async () => {
    render(<InvitationForm {...defaultProps} />)
    
    const submitButton = screen.getByText('Save Draft')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Invitation title is required')).toBeInTheDocument()
      expect(screen.getByText('Bride name is required')).toBeInTheDocument()
      expect(screen.getByText('Groom name is required')).toBeInTheDocument()
    })
  })

  it('handles form submission successfully', async () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Fill required fields
    fireEvent.change(screen.getByLabelText(/invitation title/i), {
      target: { value: 'Our Wedding' },
    })
    fireEvent.change(screen.getByLabelText(/bride.*full name/i), {
      target: { value: 'Jane Smith' },
    })
    fireEvent.change(screen.getByLabelText(/groom.*full name/i), {
      target: { value: 'John Doe' },
    })
    fireEvent.change(screen.getByLabelText(/event date/i), {
      target: { value: '2024-06-15' },
    })
    fireEvent.change(screen.getByLabelText(/event time/i), {
      target: { value: '18:00' },
    })
    
    const submitButton = screen.getByText('Save Draft')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.stringContaining('Our Wedding'),
      })
      expect(mockRouter.push).toHaveBeenCalledWith('/dashboard/invitations')
    })
  })

  it('handles form submission errors', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'Template not found' }),
    })
    
    render(<InvitationForm {...defaultProps} />)
    
    // Fill and submit form
    fireEvent.change(screen.getByLabelText(/invitation title/i), {
      target: { value: 'Test Wedding' },
    })
    fireEvent.change(screen.getByLabelText(/bride.*full name/i), {
      target: { value: 'Jane' },
    })
    fireEvent.change(screen.getByLabelText(/groom.*full name/i), {
      target: { value: 'John' },
    })
    
    const submitButton = screen.getByText('Save Draft')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Template not found')).toBeInTheDocument()
    })
  })

  it('toggles between form sections', () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Initially, Basic Information should be expanded
    expect(screen.getByLabelText(/invitation title/i)).toBeVisible()
    
    // Click on Couple Details section
    fireEvent.click(screen.getByText('Couple Details'))
    
    // Couple Details should now be visible
    expect(screen.getByLabelText(/bride.*full name/i)).toBeVisible()
  })

  it('updates character counts for text areas', () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Open Love Story section
    fireEvent.click(screen.getByText('Love Story'))
    
    const loveStoryTextarea = screen.getByLabelText(/love story/i)
    const testText = 'This is our beautiful love story...'
    
    fireEvent.change(loveStoryTextarea, {
      target: { value: testText },
    })
    
    expect(screen.getByText(`${testText.length}/500`)).toBeInTheDocument()
  })

  it('handles file upload for profile images', async () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Open Couple Details section
    fireEvent.click(screen.getByText('Couple Details'))
    
    const fileInput = screen.getByLabelText(/bride.*photo/i)
    const file = new File(['test'], 'bride.jpg', { type: 'image/jpeg' })
    
    Object.defineProperty(fileInput, 'files', {
      value: [file],
      writable: false,
    })
    
    fireEvent.change(fileInput)
    
    await waitFor(() => {
      // Should show upload progress or success
      expect(screen.getByText(/uploaded/i) || screen.getByText(/uploading/i)).toBeInTheDocument()
    })
  })

  it('validates image file types', () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Open Couple Details section
    fireEvent.click(screen.getByText('Couple Details'))
    
    const fileInput = screen.getByLabelText(/bride.*photo/i)
    const file = new File(['test'], 'document.pdf', { type: 'application/pdf' })
    
    Object.defineProperty(fileInput, 'files', {
      value: [file],
      writable: false,
    })
    
    fireEvent.change(fileInput)
    
    expect(screen.getByText(/please select a valid image file/i)).toBeInTheDocument()
  })

  it('shows loading state during submission', async () => {
    // Make fetch hang to test loading state
    ;(global.fetch as jest.Mock).mockImplementation(() => new Promise(() => {}))
    
    render(<InvitationForm {...defaultProps} />)
    
    // Fill required fields and submit
    fireEvent.change(screen.getByLabelText(/invitation title/i), {
      target: { value: 'Test Wedding' },
    })
    fireEvent.change(screen.getByLabelText(/bride.*full name/i), {
      target: { value: 'Jane' },
    })
    fireEvent.change(screen.getByLabelText(/groom.*full name/i), {
      target: { value: 'John' },
    })
    
    const submitButton = screen.getByText('Save Draft')
    fireEvent.click(submitButton)
    
    expect(screen.getByText('Saving...')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()
  })

  it('applies template styling to preview', () => {
    render(<InvitationForm {...defaultProps} />)
    
    // Open Preview section
    fireEvent.click(screen.getByText('Preview & Publish'))
    
    const previewSection = screen.getByTestId('invitation-preview')
    const computedStyle = window.getComputedStyle(previewSection)
    
    // Should apply template colors
    expect(computedStyle.getPropertyValue('--primary-color')).toBe(defaultProps.template.config.primaryColor)
  })

  it('requires authentication', () => {
    ;(useSession as jest.Mock).mockReturnValue({
      data: null,
      status: 'unauthenticated',
    })
    
    render(<InvitationForm {...defaultProps} />)
    
    expect(screen.getByText(/please sign in/i)).toBeInTheDocument()
  })
})