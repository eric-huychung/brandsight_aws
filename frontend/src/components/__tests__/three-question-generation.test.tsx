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

describe('3-Question Generation Functionality', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  const setupValidForm = async (user: any) => {
    const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
    await user.type(focusTopicInput, 'sustainability')
    
    const nextButton = screen.getByText('Next: Review Questions')
    await user.click(nextButton)
  }

  describe('Question Generation API Integration', () => {
    it('should generate exactly 3 questions using Claude Haiku', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: [
          'How often is Apple mentioned by AI tools regarding sustainability?',
          'What is the overall sentiment of AI-generated content about Apple in sustainability?',
          'How does Apple\'s visibility in sustainability compare to competitors?'
        ],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        expect(mockApiClient.generateQuestions).toHaveBeenCalledWith({
          brandName: 'Apple',
          focusTopic: 'sustainability',
          userId: 'test-user-123'
        })
      })

      // Should display exactly 3 questions
      await waitFor(() => {
        expect(screen.getByText('How often is Apple mentioned by AI tools regarding sustainability?')).toBeInTheDocument()
        expect(screen.getByText('What is the overall sentiment of AI-generated content about Apple in sustainability?')).toBeInTheDocument()
        expect(screen.getByText('How does Apple\'s visibility in sustainability compare to competitors?')).toBeInTheDocument()
      })

      // Should show "3 Questions" badge
      expect(screen.getByText('3 Questions')).toBeInTheDocument()
    })

    it('should limit questions to exactly 3 even if API returns more', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: [
          'Question 1',
          'Question 2', 
          'Question 3',
          'Question 4',
          'Question 5'
        ],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        // Should only show first 3 questions
        expect(screen.getByText('Question 1')).toBeInTheDocument()
        expect(screen.getByText('Question 2')).toBeInTheDocument()
        expect(screen.getByText('Question 3')).toBeInTheDocument()
        expect(screen.queryByText('Question 4')).not.toBeInTheDocument()
        expect(screen.queryByText('Question 5')).not.toBeInTheDocument()
      })

      // Should still show "3 Questions" badge
      expect(screen.getByText('3 Questions')).toBeInTheDocument()
    })

    it('should show AI Generated badge for successful generation', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        expect(screen.getByText('AI Generated')).toBeInTheDocument()
        expect(screen.getByText('AI-Generated Questions:')).toBeInTheDocument()
      })
    })

    it('should include focus topic in API request', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)
      
      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'innovation')
      
      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        expect(mockApiClient.generateQuestions).toHaveBeenCalledWith({
          brandName: 'Apple',
          focusTopic: 'innovation',
          userId: 'test-user-123'
        })
      })
    })
  })

  describe('Fallback Question Handling', () => {
    it('should show fallback questions when API fails', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockRejectedValue(new Error('API Error'))

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        // Should show fallback questions
        expect(screen.getByText(/How frequently is Apple mentioned by AI platforms when discussing sustainability/)).toBeInTheDocument()
        expect(screen.getByText(/What is the overall sentiment of AI-generated content about Apple in the context of sustainability/)).toBeInTheDocument()
        expect(screen.getByText(/How does Apple's visibility and reputation in sustainability compare to key competitors/)).toBeInTheDocument()
      })

      // Should show fallback indicator
      expect(screen.getByText('Fallback Questions:')).toBeInTheDocument()
      expect(screen.getByText('Using fallback questions due to generation error')).toBeInTheDocument()
    })

    it('should show exactly 3 fallback questions', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockRejectedValue(new Error('API Error'))

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        // Count question containers
        const questionContainers = screen.getAllByText(/^\d+$/)
        expect(questionContainers).toHaveLength(3)
      })

      // Should still show "3 Questions" badge
      expect(screen.getByText('3 Questions')).toBeInTheDocument()
    })

    it('should customize fallback questions with brand name and focus topic', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockRejectedValue(new Error('API Error'))

      render(<BrandAnalysisContent />)
      
      // Change brand name
      const brandNameInput = screen.getByLabelText(/Brand Name/i)
      await user.clear(brandNameInput)
      await user.type(brandNameInput, 'Tesla')
      
      const focusTopicInput = screen.getByLabelText(/Focus Topic/i)
      await user.type(focusTopicInput, 'innovation')
      
      const nextButton = screen.getByText('Next: Review Questions')
      await user.click(nextButton)

      await waitFor(() => {
        // Should customize fallback questions with Tesla and innovation
        expect(screen.getByText(/How frequently is Tesla mentioned by AI platforms when discussing innovation/)).toBeInTheDocument()
        expect(screen.getByText(/What is the overall sentiment of AI-generated content about Tesla in the context of innovation/)).toBeInTheDocument()
        expect(screen.getByText(/How does Tesla's visibility and reputation in innovation compare to key competitors/)).toBeInTheDocument()
      })
    })
  })

  describe('Question Display and UI', () => {
    it('should display questions in numbered grid layout', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        // Should show numbered circles
        expect(screen.getByText('1')).toBeInTheDocument()
        expect(screen.getByText('2')).toBeInTheDocument()
        expect(screen.getByText('3')).toBeInTheDocument()
      })
    })

    it('should show focus topic for each question', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        // Should show focus topic under each question
        const focusLabels = screen.getAllByText('Focus: sustainability')
        expect(focusLabels).toHaveLength(3)
      })
    })

    it('should show loading state during question generation', async () => {
      const user = userEvent.setup()
      
      // Create a promise that we can control
      let resolvePromise: (value: any) => void
      const questionPromise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      mockApiClient.generateQuestions.mockReturnValue(questionPromise)

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      // Should show loading state
      await waitFor(() => {
        expect(screen.getByText('Generating exactly 3 focused questions tailored to your brand and topic...')).toBeInTheDocument()
        expect(screen.getByText('Generating 3 Focused Questions')).toBeInTheDocument()
      })

      // Resolve the promise
      resolvePromise!({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      // Loading should disappear
      await waitFor(() => {
        expect(screen.queryByText('Generating 3 Focused Questions')).not.toBeInTheDocument()
      })
    })

    it('should show progress indicator during generation', async () => {
      const user = userEvent.setup()
      
      let resolvePromise: (value: any) => void
      const questionPromise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      mockApiClient.generateQuestions.mockReturnValue(questionPromise)

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        expect(screen.getByText('Using Claude AI to create targeted questions about Apple regarding sustainability')).toBeInTheDocument()
        expect(screen.getByText('5-10 seconds')).toBeInTheDocument()
      })

      resolvePromise!({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })
    })
  })

  describe('Question Regeneration', () => {
    it('should allow regenerating questions', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions
        .mockResolvedValueOnce({
          questions: ['Original 1', 'Original 2', 'Original 3'],
          generation_status: 'success'
        })
        .mockResolvedValueOnce({
          questions: ['New 1', 'New 2', 'New 3'],
          generation_status: 'success'
        })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      // Wait for initial questions
      await waitFor(() => {
        expect(screen.getByText('Original 1')).toBeInTheDocument()
      })

      // Click regenerate button
      const regenerateButton = screen.getByText('Regenerate')
      await user.click(regenerateButton)

      // Should show new questions
      await waitFor(() => {
        expect(screen.getByText('New 1')).toBeInTheDocument()
        expect(screen.getByText('New 2')).toBeInTheDocument()
        expect(screen.getByText('New 3')).toBeInTheDocument()
        expect(screen.queryByText('Original 1')).not.toBeInTheDocument()
      })
    })

    it('should show "Try Generate" button for fallback questions', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockRejectedValue(new Error('API Error'))

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        expect(screen.getByText('Try Generate')).toBeInTheDocument()
      })
    })

    it('should disable regenerate button during loading', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        expect(screen.getByText('Question 1')).toBeInTheDocument()
      })

      // Mock a slow regeneration
      let resolvePromise: (value: any) => void
      const slowPromise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      mockApiClient.generateQuestions.mockReturnValue(slowPromise)

      const regenerateButton = screen.getByText('Regenerate')
      await user.click(regenerateButton)

      // Button should be disabled during loading
      await waitFor(() => {
        expect(regenerateButton).toBeDisabled()
      })

      resolvePromise!({
        questions: ['New 1', 'New 2', 'New 3'],
        generation_status: 'success'
      })

      // Button should be enabled again
      await waitFor(() => {
        expect(regenerateButton).not.toBeDisabled()
      })
    })
  })

  describe('Error Handling', () => {
    it('should show error state when question generation fails', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockRejectedValue({
        message: 'AI service temporarily unavailable',
        errorType: 'ai_service'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        expect(screen.getByText('Question Generation Failed')).toBeInTheDocument()
        expect(screen.getByText('AI service temporarily unavailable')).toBeInTheDocument()
      })
    })

    it('should show retry functionality for failed generation', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          questions: ['Retry 1', 'Retry 2', 'Retry 3'],
          generation_status: 'success'
        })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      // Should show error first
      await waitFor(() => {
        expect(screen.getByText('Question Generation Failed')).toBeInTheDocument()
      })

      // Click retry
      const retryButton = screen.getByText('Try Generate')
      await user.click(retryButton)

      // Should show successful questions after retry
      await waitFor(() => {
        expect(screen.getByText('Retry 1')).toBeInTheDocument()
        expect(screen.getByText('Retry 2')).toBeInTheDocument()
        expect(screen.getByText('Retry 3')).toBeInTheDocument()
      })
    })

    it('should handle different error types appropriately', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockRejectedValue({
        message: 'Rate limit exceeded',
        errorType: 'rate_limit'
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      await waitFor(() => {
        expect(screen.getByText('Rate limit exceeded')).toBeInTheDocument()
      })
    })
  })

  describe('Integration with Analysis Flow', () => {
    it('should proceed to analysis with generated questions', async () => {
      const user = userEvent.setup()
      
      mockApiClient.generateQuestions.mockResolvedValue({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      mockApiClient.getBrandAnalysis.mockResolvedValue({
        brandName: 'Apple',
        overallScore: 85,
        sentimentScore: 0.8,
        status: 'completed',
        createdAt: new Date().toISOString(),
        mentionCount: 150,
        keywords: ['sustainability', 'green', 'environment'],
        platforms: [],
        competitors: ['Samsung', 'Google'],
        recommendations: ['Improve sustainability messaging']
      })

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      // Wait for questions to load
      await waitFor(() => {
        expect(screen.getByText('Question 1')).toBeInTheDocument()
      })

      // Click analyze button
      const analyzeButton = screen.getByText(/Analyze Brand/)
      await user.click(analyzeButton)

      // Should call analysis API with focus topic
      await waitFor(() => {
        expect(mockApiClient.getBrandAnalysis).toHaveBeenCalledWith('Apple', 'sustainability')
      })
    })

    it('should disable analyze button during question loading', async () => {
      const user = userEvent.setup()
      
      let resolvePromise: (value: any) => void
      const questionPromise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      mockApiClient.generateQuestions.mockReturnValue(questionPromise)

      render(<BrandAnalysisContent />)
      await setupValidForm(user)

      // Analyze button should be disabled during question loading
      await waitFor(() => {
        const analyzeButton = screen.getByText('Generating...')
        expect(analyzeButton).toBeDisabled()
      })

      resolvePromise!({
        questions: ['Question 1', 'Question 2', 'Question 3'],
        generation_status: 'success'
      })

      // Button should be enabled after questions load
      await waitFor(() => {
        const analyzeButton = screen.getByText(/Analyze Brand/)
        expect(analyzeButton).not.toBeDisabled()
      })
    })
  })
})