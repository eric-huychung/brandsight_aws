"use client"

import { Button } from "@/components/ui/button"
import { SignInButton, SignUpButton } from "@clerk/nextjs"
import { useState, useEffect } from "react"

// Check if we have valid Clerk keys
const hasValidClerkKeys = () => {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  return publishableKey && 
         publishableKey !== 'pk_test_demo' && 
         publishableKey.startsWith('pk_')
}

interface AuthButtonsProps {
  variant?: 'header' | 'hero' | 'cta'
}

export default function AuthButtons({ variant = 'header' }: AuthButtonsProps) {
  const [isClient, setIsClient] = useState(false)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    setIsClient(true)
    setIsDemo(!hasValidClerkKeys())
  }, [])

  if (!isClient) {
    return null
  }

  const handleDemoClick = () => {
    alert('Demo Mode: Set up Clerk authentication keys to enable sign-in functionality.\n\nGet your keys from: https://dashboard.clerk.com')
  }

  if (isDemo) {
    // Demo mode buttons
    if (variant === 'header') {
      return (
        <>
          <Button
            variant="ghost"
            className="text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200 font-medium"
            onClick={handleDemoClick}
          >
            Sign in to console
          </Button>
          <Button className="aws-button-nav" onClick={handleDemoClick}>Create Account</Button>
        </>
      )
    }

    if (variant === 'hero') {
      return (
        <>
          <Button className="aws-button-large" onClick={handleDemoClick}>Start Monitoring</Button>
          <Button variant="outline" className="aws-button-outline-large bg-transparent" onClick={handleDemoClick}>
            Watch Demo
          </Button>
        </>
      )
    }

    if (variant === 'cta') {
      return (
        <>
          <Button 
            className="aws-button-cta" 
            onClick={() => window.open('https://calendar.google.com/calendar/appointments/schedules/AcZssZ35OnndQRLU1EbbQF_6idKVnb5adz8QRXgNQvFR03gkFaxGkEZcBrmw2O2dzzz5u6pzYvYiAO1W?gv=true', '_blank')}
          >
            Book an appointment
          </Button>
        </>
      )
    }
  }

  // Production mode with Clerk
  if (variant === 'header') {
    return (
      <>
        <SignInButton mode="modal">
          <Button
            variant="ghost"
            className="text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200 font-medium"
          >
            Sign in to console
          </Button>
        </SignInButton>
        <SignUpButton mode="modal">
          <Button className="aws-button-nav">Create Account</Button>
        </SignUpButton>
      </>
    )
  }

  if (variant === 'hero') {
    return (
      <>
        <SignUpButton mode="modal">
          <Button className="aws-button-large">Get Started</Button>
        </SignUpButton>
        <Button variant="outline" className="aws-button-outline-large bg-transparent">
          Watch Demo
        </Button>
      </>
    )
  }

  if (variant === 'cta') {
    return (
      <>
        <Button 
          className="aws-button-cta" 
          onClick={() => window.open('https://calendar.google.com/calendar/appointments/schedules/AcZssZ35OnndQRLU1EbbQF_6idKVnb5adz8QRXgNQvFR03gkFaxGkEZcBrmw2O2dzzz5u6pzYvYiAO1W?gv=true', '_blank')}
        >
          Book an appointment
        </Button>
      </>
    )
  }

  return null
}