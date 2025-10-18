"use client"

import Link from "next/link"
import { Shield, Settings, LayoutDashboard, LineChart } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarRail,
} from "@/components/ui/sidebar"

export function DashboardSidebar() {
  return (
    <Sidebar collapsible="icon" className="group/sidebar hover-expand">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="sidebar-text">Main Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="space-y-1">
              <Link href="/" className="flex items-center space-x-2 p-2 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                <LayoutDashboard className="sidebar-icon" />
                <span className="sidebar-text">Overview</span>
              </Link>
              <Link href="/brand-analysis" className="flex items-center space-x-2 p-2 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                <LineChart className="sidebar-icon" />
                <span className="sidebar-text">Brand Analysis</span>
              </Link>
              <Link href="/settings" className="flex items-center space-x-2 p-2 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                <Settings className="sidebar-icon" />
                <span className="sidebar-text">Settings</span>
              </Link>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Link href="/help" className="flex items-center space-x-2 p-2 rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
          <Shield className="sidebar-icon" />
          <span className="sidebar-text">Help & Support</span>
        </Link>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}