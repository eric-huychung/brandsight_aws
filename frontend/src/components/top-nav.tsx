"use client"

import { Button } from "@/components/ui/button"
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs"
import Link from "next/link"
import Image from "next/image"
import { usePermissions } from "@/hooks/use-permissions"

export function TopNav() {
  const permissions = usePermissions()

  return (
    <nav className="bg-[#232f3e] text-white border-b border-gray-700 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Left side - Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 flex items-center justify-center">
              <Image 
                src="/brandsight_white_logo.png" 
                alt="BrandSight Logo" 
                width={32} 
                height={32}
                className="w-8 h-8 object-contain"
              />
            </div>
            <Link href="/" className="text-xl font-semibold text-white">BrandSight</Link>
          </div>

          {/* Right side - Navigation Links, Contact Us and User Profile */}
          <div className="flex items-center space-x-4">
            {/* Navigation Links - Hide Dashboard for admin users */}
            {!permissions.canAccessBrandAnalysis && (
              <Button 
                variant="ghost" 
                className="text-white hover:bg-[#37475a] hover:text-white text-sm font-medium"
                asChild
              >
                <Link href="/">
                  Dashboard
                </Link>
              </Button>
            )}
            
            {/* Brand Analysis - Only show for admin users */}
            {permissions.canAccessBrandAnalysis && (
              <Button 
                variant="ghost" 
                className="text-white hover:bg-[#37475a] hover:text-white text-sm font-medium"
                asChild
              >
                <Link href="/brand-analysis">
                  Brand Analysis
                </Link>
              </Button>
            )}
            
            {/* Admin - Only show for admin users */}
            {permissions.canAccessBrandAnalysis && (
              <Button 
                variant="ghost" 
                className="text-white hover:bg-[#37475a] hover:text-white text-sm font-medium"
                asChild
              >
                <Link href="/admin">
                  Admin
                </Link>
              </Button>
            )}
            
            <Button 
              variant="ghost" 
              className="text-white hover:bg-[#37475a] hover:text-white text-sm font-medium"
              asChild
            >
              <Link href="/settings">
                Settings
              </Link>
            </Button>
            
            {/* About Us */}
            <Button 
              variant="ghost" 
              className="text-white hover:bg-[#37475a] hover:text-white text-sm font-medium"
              asChild
            >
              <Link href="/about">
                About Us
              </Link>
            </Button>

            <SignedIn>
              <UserButton 
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8"
                  }
                }}
              />
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <Button className="bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium">
                  Sign In
                </Button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      </div>
    </nav>
  )
}
