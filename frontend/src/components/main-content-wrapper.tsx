"use client"

import { SidebarInset } from "@/components/ui/sidebar"

interface MainContentWrapperProps {
  children: React.ReactNode
}

export function MainContentWrapper({ children }: MainContentWrapperProps) {
  return <SidebarInset className="main-content-with-footer flex flex-col">{children}</SidebarInset>
}