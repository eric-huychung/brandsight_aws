/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BrandAnalysisContent from '../brand-analysis-content'
import { apiClient } from '@/lib/api-client'

// Mock the API client
jest.mock('@/lib/api-client')
const mockApiClient = apiClient as jest.Mocked<typeof apiClient>

describe('Focus Topic Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Required Field Validation', () => {
    it('should show error when focus topic is empty', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      // Try to proceed without entering focus topic
      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Focus topic is required for analysis')).toBeInTheDocument()
      })
    })

    it('should show error when focus topic is only whitespace', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, '   ')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Focus topic is required for analysis')).toBeInTheDocument()
      })
    })

    it('should clear error when user starts typing valid input', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      const nextButton = screen.getByText('Next: Review Questions')

      // First trigger error
      await user.click(nextButton)
      await waitFor(() => {
        expect(screen.getByText('Focus topic is required for analysis')).toBeInTheDocument()
      })

      // Then start typing
      await user.type(focusTopicInput, 'sustainability')

      await waitFor(() => {
        expect(screen.queryByText('Focus topic is required for analysis')).not.toBeInTheDocument()
      })
    })
  })

  describe('Minimum Length Validation', () => {
    it('should show error when focus topic is less than 3 characters', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'AI')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Focus topic must be at least 3 characters long')).toBeInTheDocument()
      })
    })

    it('should accept focus topic with exactly 3 characters', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'SEO')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.queryByText('Focus topic must be at least 3 characters long')).not.toBeInTheDocument()
      })
    })

    it('should show suggestions for minimum length error', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'AI')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Use a more descriptive topic')).toBeInTheDocument()
        expect(screen.getByText("Examples: 'AI', 'tech', 'green energy'")).toBeInTheDocument()
      })
    })
  })

  describe('Character Validation', () => {
    it('should show error for invalid characters', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'sustainability@#$')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Focus topic contains invalid characters')).toBeInTheDocument()
      })
    })

    it('should accept valid characters (letters, numbers, spaces, hyphens, underscores)', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'green-energy_2024 sustainability')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.queryByText('Focus topic contains invalid characters')).not.toBeInTheDocument()
      })
    })

    it('should show suggestions for invalid character error', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'sustainability@')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Use only letters, numbers, spaces, hyphens, and underscores')).toBeInTheDocument()
        expect(screen.getByText('Avoid special characters like @, #, $, etc.')).toBeInTheDocument()
      })
    })
  })

  describe('Maximum Length Validation', () => {
    it('should show error when focus topic exceeds 100 characters', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const longTopic = 'a'.repeat(101)
      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, longTopic)

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Focus topic is too long (maximum 100 characters)')).toBeInTheDocument()
      })
    })

    it('should accept focus topic with exactly 100 characters', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const maxTopic = 'a'.repeat(100)
      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, maxTopic)

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.queryByText('Focus topic is too long (maximum 100 characters)')).not.toBeInTheDocument()
      })
    })
  })

  describe('Real-time Validation', () => {
    it('should show validation errors in real-time after user has typed enough', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      
      // Type invalid characters after minimum length
      await user.type(focusTopicInput, 'sus@')

      await waitFor(() => {
        expect(screen.getByText('Focus topic contains invalid characters')).toBeInTheDocument()
      })
    })

    it('should not show validation errors before user has typed minimum length', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      
      // Type only 2 characters
      await user.type(focusTopicInput, 'su')

      // Should not show error yet
      expect(screen.queryByText('Focus topic must be at least 3 characters long')).not.toBeInTheDocument()
    })
  })

  describe('Integration with Question Generation', () => {
    it('should clear generated questions when focus topic changes', async () => {
      const user = userEvent.setup()
      
      // Mock successful question generation
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)

      // Enter valid focus topic and proceed to questions
      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'sustainability')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      // Wait for questions to be generated
      await waitFor(() => {
        expect(screen.getByText('Question 1')).toBeInTheDocument()
      })

      // Go back and change focus topic
      const backButton = screen.getByText('Back')
      await user.click(backButton)

      await user.clear(focusTopicInput)
      await user.type(focusTopicInput, 'innovation')

      // Questions should be cleared
      expect(screen.queryByText('Question 1')).not.toBeInTheDocument()
    })

    it('should prevent API call with invalid focus topic', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      // Enter invalid focus topic
      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'AI')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      // Should not proceed to step 2 or call API
      expect(mockApiClient.generateQuestions).not.toHaveBeenCalled()
      expect(screen.getByText('Focus topic must be at least 3 characters long')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA labels and error associations', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      expect(focusTopicInput).toHaveAttribute('required')

      // Trigger validation error
      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        const errorMessage = screen.getByText('Focus topic is required for analysis')
        expect(errorMessage).toBeInTheDocument()
        
        // Check that input has error styling
        expect(focusTopicInput).toHaveClass('border-red-500')
      })
    })

    it('should show required indicator in label', () => {
      render(<BrandAnalysisContent />)
      
      const requiredIndicator = screen.getByText('*')
      expect(requiredIndicator).toBeInTheDocument()
      expect(requiredIndicator).toHaveClass('text-red-500')
    })
  })

  describe('Form State Management', () => {
    it('should maintain focus topic value across step navigation', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)

      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'sustainability')

      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      // Go back to step 1
      await waitFor(() => {
        const backButton = screen.getByText('Back')
        return user.click(backButton)
      })

      // Focus topic should still be there
      expect(focusTopicInput).toHaveValue('sustainability')
    })

    it('should reset validation errors when starting new analysis', async () => {
      const user = userEvent.setup()
      render(<BrandAnalysisContent />)

      // Trigger validation error
      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(screen.getByText('Focus topic is required for analysis')).toBeInTheDocument()
      })

      // Start new analysis (this would be triggered by a reset action)
      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'sustainability')

      // Error should be cleared
      await waitFor(() => {
        expect(screen.queryByText('Focus topic is required for analysis')).not.toBeInTheDocument()
      })
    })
  })
})