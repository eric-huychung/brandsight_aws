import { useState, useEffect } from 'react'

export interface DeviceInfo {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  isLandscape: boolean
  isPortrait: boolean
  screenWidth: number
  screenHeight: number
  userAgent: string
  isLoaded: boolean
}

export function useDeviceDetection(): DeviceInfo {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isLandscape: false,
    isPortrait: false,
    screenWidth: 0,
    screenHeight: 0,
    userAgent: '',
    isLoaded: false
  })

  useEffect(() => {
    const checkDevice = () => {
      const userAgent = navigator.userAgent.toLowerCase()
      const screenWidth = window.innerWidth
      const screenHeight = window.innerHeight
      
      // Check for mobile phones specifically
      const isMobilePhone = /mobile|android|iphone|phone|blackberry|opera mini|windows phone|webos|ipod/i.test(userAgent)
      
      // Check for tablet specifically (iPad, Android tablets)
      const isTabletUA = /ipad|android(?=.*\b(mobile|phone|tablet)\b)|tablet|playbook|silk/i.test(userAgent)
      
      // Screen size based detection
      const isSmallScreen = screenWidth < 768
      const isMediumScreen = screenWidth >= 768 && screenWidth < 1024
      const isLargeScreen = screenWidth >= 1024
      
      // Touch capability
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      
      // Orientation detection
      const isLandscape = screenWidth > screenHeight
      const isPortrait = screenHeight > screenWidth
      
      // Determine device type - NO PHONES ALLOWED
      let isMobile = false
      let isTablet = false
      let isDesktop = false
      
      // Block ALL phones regardless of screen size
      if (isMobilePhone) {
        isMobile = true
        isTablet = false
        isDesktop = false
      } else if (isTabletUA || (isMediumScreen && hasTouch)) {
        // Tablets are fine - treat as desktop
        isTablet = true
        isDesktop = true
      } else {
        // Everything else is desktop (including tablets, laptops, etc.)
        isDesktop = true
      }
      
      // Override: Small screens with mobile user agent are always mobile (blocked)
      if (isSmallScreen && isMobilePhone) {
        isMobile = true
        isTablet = false
        isDesktop = false
      }
      
      // Override: Medium screens and up are always desktop (including tablets)
      if (screenWidth >= 768 && !isMobilePhone) {
        isDesktop = true
        isMobile = false
        isTablet = false
      }

      setDeviceInfo({
        isMobile,
        isTablet,
        isDesktop,
        isLandscape,
        isPortrait,
        screenWidth,
        screenHeight,
        userAgent: navigator.userAgent,
        isLoaded: true
      })
    }

    checkDevice()
    
    // Re-check on resize and orientation change
    window.addEventListener('resize', checkDevice)
    window.addEventListener('orientationchange', checkDevice)
    
    return () => {
      window.removeEventListener('resize', checkDevice)
      window.removeEventListener('orientationchange', checkDevice)
    }
  }, [])

  return deviceInfo
}

// Convenience hook for just mobile detection
export function useIsMobile() {
  const { isMobile, isLoaded } = useDeviceDetection()
  return { isMobile, isLoaded }
}
