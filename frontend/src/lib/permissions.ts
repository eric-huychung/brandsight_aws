/**
 * Centralized Permission System
 * 
 * This module provides a centralized way to define and check permissions
 * across the application. It's designed to be easily extensible for future
 * roles and permissions.
 */

export type UserRole = 'admin' | 'client' | 'viewer' | 'manager'

export interface Permission {
  id: string
  name: string
  description: string
  category: string
}

export interface RolePermissions {
  role: UserRole
  permissions: string[]
  inherits?: UserRole[]
}

// Define all available permissions
export const PERMISSIONS: Record<string, Permission> = {
  // Dashboard permissions
  'dashboard.view': {
    id: 'dashboard.view',
    name: 'View Dashboard',
    description: 'Can view the analytics dashboard',
    category: 'dashboard'
  },
  'dashboard.export': {
    id: 'dashboard.export',
    name: 'Export Dashboard',
    description: 'Can export dashboard reports as PDF',
    category: 'dashboard'
  },
  'dashboard.all_brands': {
    id: 'dashboard.all_brands',
    name: 'View All Brands',
    description: 'Can view data for all brands (not restricted to assigned brand)',
    category: 'dashboard'
  },

  // Brand Analysis permissions
  'brand_analysis.view': {
    id: 'brand_analysis.view',
    name: 'View Brand Analysis',
    description: 'Can access the brand analysis page',
    category: 'brand_analysis'
  },
  'brand_analysis.create': {
    id: 'brand_analysis.create',
    name: 'Create Brand Analysis',
    description: 'Can create new brand analyses',
    category: 'brand_analysis'
  },
  'brand_analysis.edit': {
    id: 'brand_analysis.edit',
    name: 'Edit Brand Analysis',
    description: 'Can edit existing brand analyses',
    category: 'brand_analysis'
  },
  'brand_analysis.delete': {
    id: 'brand_analysis.delete',
    name: 'Delete Brand Analysis',
    description: 'Can delete brand analyses',
    category: 'brand_analysis'
  },

  // User Management permissions
  'users.view': {
    id: 'users.view',
    name: 'View Users',
    description: 'Can view user list and details',
    category: 'user_management'
  },
  'users.create': {
    id: 'users.create',
    name: 'Create Users',
    description: 'Can create new users',
    category: 'user_management'
  },
  'users.edit': {
    id: 'users.edit',
    name: 'Edit Users',
    description: 'Can edit user details and permissions',
    category: 'user_management'
  },
  'users.delete': {
    id: 'users.delete',
    name: 'Delete Users',
    description: 'Can delete users',
    category: 'user_management'
  },
  'users.assign_brands': {
    id: 'users.assign_brands',
    name: 'Assign Brands',
    description: 'Can assign brands to users',
    category: 'user_management'
  },

  // Admin permissions
  'admin.access': {
    id: 'admin.access',
    name: 'Admin Access',
    description: 'Can access admin interface',
    category: 'admin'
  },
  'admin.system_settings': {
    id: 'admin.system_settings',
    name: 'System Settings',
    description: 'Can modify system settings',
    category: 'admin'
  },

  // Brand permissions
  'brands.view_all': {
    id: 'brands.view_all',
    name: 'View All Brands',
    description: 'Can view data for all brands',
    category: 'brands'
  },
  'brands.view_assigned': {
    id: 'brands.view_assigned',
    name: 'View Assigned Brand',
    description: 'Can view data for assigned brand only',
    category: 'brands'
  },
  'brands.manage': {
    id: 'brands.manage',
    name: 'Manage Brands',
    description: 'Can create, edit, and delete brands',
    category: 'brands'
  }
}

// Define role-based permissions
export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  admin: {
    role: 'admin',
    permissions: [
      'dashboard.view',
      'dashboard.export',
      'dashboard.all_brands',
      'brand_analysis.view',
      'brand_analysis.create',
      'brand_analysis.edit',
      'brand_analysis.delete',
      'users.view',
      'users.create',
      'users.edit',
      'users.delete',
      'users.assign_brands',
      'admin.access',
      'admin.system_settings',
      'brands.view_all',
      'brands.manage'
    ]
  },
  
  manager: {
    role: 'manager',
    permissions: [
      'dashboard.view',
      'dashboard.export',
      'dashboard.all_brands',
      'brand_analysis.view',
      'brand_analysis.create',
      'brand_analysis.edit',
      'users.view',
      'users.assign_brands',
      'brands.view_all'
    ]
  },
  
  client: {
    role: 'client',
    permissions: [
      'dashboard.view',
      'dashboard.export',
      'brands.view_assigned'
    ]
  },
  
  viewer: {
    role: 'viewer',
    permissions: [
      'dashboard.view',
      'brands.view_assigned'
    ]
  }
}

/**
 * Permission checker class for centralized permission logic
 */
export class PermissionChecker {
  private userRole: UserRole
  private assignedBrand?: string
  private userPermissions: Set<string>

  constructor(userRole: UserRole, assignedBrand?: string) {
    this.userRole = userRole
    this.assignedBrand = assignedBrand
    this.userPermissions = new Set(this.getRolePermissions(userRole))
  }

  private getRolePermissions(role: UserRole): string[] {
    const roleConfig = ROLE_PERMISSIONS[role]
    if (!roleConfig) {
      return []
    }

    let permissions = [...roleConfig.permissions]

    // Handle role inheritance
    if (roleConfig.inherits) {
      for (const inheritedRole of roleConfig.inherits) {
        permissions.push(...this.getRolePermissions(inheritedRole))
      }
    }

    return Array.from(new Set(permissions)) // Remove duplicates
  }

  /**
   * Check if user has a specific permission
   */
  hasPermission(permissionId: string): boolean {
    return this.userPermissions.has(permissionId)
  }

  /**
   * Check if user has any of the specified permissions
   */
  hasAnyPermission(permissionIds: string[]): boolean {
    return permissionIds.some(id => this.hasPermission(id))
  }

  /**
   * Check if user has all of the specified permissions
   */
  hasAllPermissions(permissionIds: string[]): boolean {
    return permissionIds.every(id => this.hasPermission(id))
  }

  /**
   * Check if user can access brand analysis
   */
  canAccessBrandAnalysis(): boolean {
    return this.hasPermission('brand_analysis.view')
  }

  /**
   * Check if user can access admin interface
   */
  canAccessAdmin(): boolean {
    return this.hasPermission('admin.access')
  }

  /**
   * Check if user can view all brands or just assigned brand
   */
  canAccessAllBrands(): boolean {
    return this.hasPermission('brands.view_all')
  }

  /**
   * Check if user can access a specific brand
   */
  canAccessBrand(brandName: string): boolean {
    // Admin can access all brands
    if (this.canAccessAllBrands()) {
      return true
    }

    // Client can only access assigned brand or AWS example
    if (this.hasPermission('brands.view_assigned')) {
      if (this.assignedBrand) {
        return brandName.toLowerCase() === this.assignedBrand.toLowerCase()
      }
      // Clients without assigned brand can access AWS example
      return brandName.toLowerCase() === 'aws'
    }

    return false
  }

  /**
   * Get the brand name the user should see in the dashboard
   */
  getDisplayBrand(): string {
    if (this.userRole === 'admin') {
      return 'Analytics Dashboard'
    }
    
    if (this.assignedBrand) {
      return this.assignedBrand.toUpperCase()
    }
    
    return 'AWS'
  }

  /**
   * Get allowed brand for API requests
   */
  getAllowedBrand(requestedBrand: string): string {
    if (this.canAccessAllBrands()) {
      return requestedBrand
    }

    if (this.assignedBrand) {
      if (requestedBrand.toLowerCase() === this.assignedBrand.toLowerCase()) {
        return requestedBrand
      }
      throw new Error(`Access denied to brand '${requestedBrand}'. You can only access '${this.assignedBrand}'.`)
    }

    // Clients without assigned brand get AWS example data
    return 'aws'
  }

  /**
   * Get user's permissions as array
   */
  getPermissions(): string[] {
    return Array.from(this.userPermissions)
  }

  /**
   * Get user's role
   */
  getRole(): UserRole {
    return this.userRole
  }

  /**
   * Get assigned brand
   */
  getAssignedBrand(): string | undefined {
    return this.assignedBrand
  }
}

/**
 * Factory function to create permission checker from user data
 */
export function createPermissionChecker(
  role: UserRole,
  assignedBrand?: string
): PermissionChecker {
  return new PermissionChecker(role, assignedBrand)
}

/**
 * Hook-compatible permission interface for backward compatibility
 */
export interface UserPermissions {
  role: UserRole
  assigned_brand?: string  // Keep both for compatibility
  assignedBrand?: string   // Legacy field name
  canAccessBrandAnalysis: boolean
  canAccessAllBrands: boolean
  canAccessAdmin: boolean
  displayBrand: string
  isLoading: boolean
  checker: PermissionChecker
}

/**
 * Convert permission checker to hook-compatible format
 */
export function toUserPermissions(
  checker: PermissionChecker,
  isLoading: boolean = false
): UserPermissions {
  const assignedBrand = checker.getAssignedBrand()
  return {
    role: checker.getRole(),
    assigned_brand: assignedBrand,  // New field name
    assignedBrand: assignedBrand,   // Legacy field name for compatibility
    canAccessBrandAnalysis: checker.canAccessBrandAnalysis(),
    canAccessAllBrands: checker.canAccessAllBrands(),
    canAccessAdmin: checker.canAccessAdmin(),
    displayBrand: checker.getDisplayBrand(),
    isLoading,
    checker
  }
}