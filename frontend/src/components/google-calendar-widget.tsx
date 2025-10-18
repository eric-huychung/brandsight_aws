"use client"

import { useEffect, useRef } from "react"

declare global {
  interface Window {
    calendar: {
      schedulingButton: {
        load: (config: {
          url: string
          color: string
          label: string
          target: any
        }) => void
      }
    }
  }
}

export default function GoogleCalendarWidget() {
  const buttonRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load CSS once
    if (!document.querySelector('link[href*="calendar.google.com"]')) {
      const link = document.createElement('link')
      link.href = 'https://calendar.google.com/calendar/scheduling-button-script.css'
      link.rel = 'stylesheet'
      document.head.appendChild(link)
    }

    // Load script once
    if (!document.querySelector('script[src*="calendar.google.com"]')) {
      const script = document.createElement('script')
      script.src = 'https://calendar.google.com/calendar/scheduling-button-script.js'
      script.async = true
      script.onload = () => {
        if (window.calendar && buttonRef.current) {
          window.calendar.schedulingButton.load({
            url: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ35OnndQRLU1EbbQF_6idKVnb5adz8QRXgNQvFR03gkFaxGkEZcBrmw2O2dzzz5u6pzYvYiAO1W?gv=true',
            color: '#232f3e',
            label: 'Book an appointment',
            target: buttonRef.current,
          })
        }
      }
      document.head.appendChild(script)
    } else if (window.calendar && buttonRef.current) {
      // Script already loaded, create button
      window.calendar.schedulingButton.load({
        url: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ35OnndQRLU1EbbQF_6idKVnb5adz8QRXgNQvFR03gkFaxGkEZcBrmw2O2dzzz5u6pzYvYiAO1W?gv=true',
        color: '#232f3e',
        label: 'Book an appointment',
        target: buttonRef.current,
      })
    }
  }, [])

  return (
    <div ref={buttonRef} className="flex justify-center">
      {/* Google Calendar will inject the button here */}
    </div>
  )
}
