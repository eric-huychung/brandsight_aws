/**
 * Comprehensive tests for the centralized permission system
 */

import { describe, it, expect } from '@jest/globals'
import { 
  PermissionChecker, 
  createPermissionChecker, 
  PERMISSIONS, 
  ROLE_PERMISSIONS,
  UserRole 
} from '../permissions'

describe('PermissionChecker', () => {
  describe('Admin Role', () => {
    let adminChecker: PermissionChecker

    beforeEach(() => {
      adminChecker = createPermissionChecker('admin')
    })

    it('should have all admin permissions', () => {
      const adminPermissions = ROLE_PERMISSIONS.admin.permissions
      
      adminPermissions.forEach(permission => {
        expect(adminChecker.hasPermission(permission)).toBe(true)
      })
    })

    it('should be able to access brand analysis', () => {
      expect(adminChecker.canAccessBrandAnalysis()).toBe(true)
    })

    it('should be able to access admin interface', () => {
      expect(adminChecker.canAccessAdmin()).toBe(true)
    })

    it('should be able to access all brands', () => {
      expect(adminChecker.canAccessAllBrands()).toBe(true)
    })

    it('should be able to access any specific brand', () => {
      expect(adminChecker.canAccessBrand('Apple')).toBe(true)
      expect(adminChecker.canAccessBrand('Tesla')).toBe(true)
      expect(adminChecker.canAccessBrand('RandomBrand')).toBe(true)
    })

    it('should display "Analytics Dashboard" as display brand', () => {
      expect(adminChecker.getDisplayBrand()).toBe('Analytics Dashboard')
    })

    it('should return requested brand for getAllowedBrand', () => {
      expect(adminChecker.getAllowedBrand('Apple')).toBe('Apple')
      expect(adminChecker.getAllowedBrand('Tesla')).toBe('Tesla')
    })
  })

  describe('Client Role with Assigned Brand', () => {
    let clientChecker: PermissionChecker

    beforeEach(() => {
      clientChecker = createPermissionChecker('client', 'Apple')
    })

    it('should have only client permissions', () => {
      const clientPermissions = ROLE_PERMISSIONS.client.permissions
      
      clientPermissions.forEach(permission => {
        expect(clientChecker.hasPermission(permission)).toBe(true)
      })

      // Should not have admin permissions
      expect(clientChecker.hasPermission('admin.access')).toBe(false)
      expect(clientChecker.hasPermission('users.create')).toBe(false)
      expect(clientChecker.hasPermission('brand_analysis.view')).toBe(false)
    })

    it('should not be able to access brand analysis', () => {
      expect(clientChecker.canAccessBrandAnalysis()).toBe(false)
    })

    it('should not be able to access admin interface', () => {
      expect(clientChecker.canAccessAdmin()).toBe(false)
    })

    it('should not be able to access all brands', () => {
      expect(clientChecker.canAccessAllBrands()).toBe(false)
    })

    it('should only be able to access assigned brand', () => {
      expect(clientChecker.canAccessBrand('Apple')).toBe(true)
      expect(clientChecker.canAccessBrand('apple')).toBe(true) // Case insensitive
      expect(clientChecker.canAccessBrand('Tesla')).toBe(false)
      expect(clientChecker.canAccessBrand('RandomBrand')).toBe(false)
    })

    it('should display assigned brand in uppercase', () => {
      expect(clientChecker.getDisplayBrand()).toBe('APPLE')
    })

    it('should return assigned brand for getAllowedBrand when requesting assigned brand', () => {
      expect(clientChecker.getAllowedBrand('Apple')).toBe('Apple')
    })

    it('should throw error when requesting non-assigned brand', () => {
      expect(() => clientChecker.getAllowedBrand('Tesla')).toThrow(
        "Access denied to brand 'Tesla'. You can only access 'Apple'."
      )
    })
  })

  describe('Client Role without Assigned Brand', () => {
    let clientChecker: PermissionChecker

    beforeEach(() => {
      clientChecker = createPermissionChecker('client')
    })

    it('should have basic client permissions', () => {
      expect(clientChecker.hasPermission('dashboard.view')).toBe(true)
      expect(clientChecker.hasPermission('dashboard.export')).toBe(true)
      expect(clientChecker.hasPermission('brands.view_assigned')).toBe(true)
    })

    it('should not be able to access brand analysis', () => {
      expect(clientChecker.canAccessBrandAnalysis()).toBe(false)
    })

    it('should not be able to access admin interface', () => {
      expect(clientChecker.canAccessAdmin()).toBe(false)
    })

    it('should only be able to access AWS example data', () => {
      expect(clientChecker.canAccessBrand('AWS')).toBe(true)
      expect(clientChecker.canAccessBrand('aws')).toBe(true) // Case insensitive
      expect(clientChecker.canAccessBrand('Apple')).toBe(false)
      expect(clientChecker.canAccessBrand('Tesla')).toBe(false)
    })

    it('should display "AWS" as display brand', () => {
      expect(clientChecker.getDisplayBrand()).toBe('AWS')
    })

    it('should return "aws" for any getAllowedBrand request', () => {
      expect(clientChecker.getAllowedBrand('Apple')).toBe('aws')
      expect(clientChecker.getAllowedBrand('Tesla')).toBe('aws')
      expect(clientChecker.getAllowedBrand('RandomBrand')).toBe('aws')
    })
  })

  describe('Manager Role', () => {
    let managerChecker: PermissionChecker

    beforeEach(() => {
      managerChecker = createPermissionChecker('manager')
    })

    it('should have manager permissions', () => {
      const managerPermissions = ROLE_PERMISSIONS.manager.permissions
      
      managerPermissions.forEach(permission => {
        expect(managerChecker.hasPermission(permission)).toBe(true)
      })
    })

    it('should be able to access brand analysis', () => {
      expect(managerChecker.canAccessBrandAnalysis()).toBe(true)
    })

    it('should not be able to access admin interface', () => {
      expect(managerChecker.canAccessAdmin()).toBe(false)
    })

    it('should be able to access all brands', () => {
      expect(managerChecker.canAccessAllBrands()).toBe(true)
    })

    it('should not have full admin permissions', () => {
      expect(managerChecker.hasPermission('admin.system_settings')).toBe(false)
      expect(managerChecker.hasPermission('users.delete')).toBe(false)
    })
  })

  describe('Viewer Role', () => {
    let viewerChecker: PermissionChecker

    beforeEach(() => {
      viewerChecker = createPermissionChecker('viewer', 'Apple')
    })

    it('should have minimal permissions', () => {
      expect(viewerChecker.hasPermission('dashboard.view')).toBe(true)
      expect(viewerChecker.hasPermission('brands.view_assigned')).toBe(true)
      
      // Should not have export permission
      expect(viewerChecker.hasPermission('dashboard.export')).toBe(false)
    })

    it('should not be able to access brand analysis', () => {
      expect(viewerChecker.canAccessBrandAnalysis()).toBe(false)
    })

    it('should not be able to access admin interface', () => {
      expect(viewerChecker.canAccessAdmin()).toBe(false)
    })

    it('should only access assigned brand', () => {
      expect(viewerChecker.canAccessBrand('Apple')).toBe(true)
      expect(viewerChecker.canAccessBrand('Tesla')).toBe(false)
    })
  })

  describe('Permission Utility Methods', () => {
    let adminChecker: PermissionChecker
    let clientChecker: PermissionChecker

    beforeEach(() => {
      adminChecker = createPermissionChecker('admin')
      clientChecker = createPermissionChecker('client', 'Apple')
    })

    it('should check multiple permissions with hasAnyPermission', () => {
      expect(adminChecker.hasAnyPermission(['admin.access', 'users.create'])).toBe(true)
      expect(clientChecker.hasAnyPermission(['admin.access', 'users.create'])).toBe(false)
      expect(clientChecker.hasAnyPermission(['dashboard.view', 'admin.access'])).toBe(true)
    })

    it('should check multiple permissions with hasAllPermissions', () => {
      expect(adminChecker.hasAllPermissions(['admin.access', 'users.create'])).toBe(true)
      expect(clientChecker.hasAllPermissions(['dashboard.view', 'dashboard.export'])).toBe(true)
      expect(clientChecker.hasAllPermissions(['dashboard.view', 'admin.access'])).toBe(false)
    })

    it('should return correct role and assigned brand', () => {
      expect(adminChecker.getRole()).toBe('admin')
      expect(adminChecker.getAssignedBrand()).toBeUndefined()
      
      expect(clientChecker.getRole()).toBe('client')
      expect(clientChecker.getAssignedBrand()).toBe('Apple')
    })

    it('should return permissions as array', () => {
      const adminPermissions = adminChecker.getPermissions()
      const clientPermissions = clientChecker.getPermissions()
      
      expect(Array.isArray(adminPermissions)).toBe(true)
      expect(Array.isArray(clientPermissions)).toBe(true)
      expect(adminPermissions.length).toBeGreaterThan(clientPermissions.length)
    })
  })

  describe('Edge Cases', () => {
    it('should handle unknown role gracefully', () => {
      const unknownChecker = createPermissionChecker('unknown' as UserRole)
      
      // Should have no permissions for unknown role
      expect(unknownChecker.hasPermission('dashboard.view')).toBe(false)
      expect(unknownChecker.canAccessBrandAnalysis()).toBe(false)
      expect(unknownChecker.canAccessAdmin()).toBe(false)
    })

    it('should handle empty permission arrays', () => {
      const checker = createPermissionChecker('client')
      
      expect(checker.hasAnyPermission([])).toBe(false)
      expect(checker.hasAllPermissions([])).toBe(true) // Vacuous truth
    })

    it('should handle case-insensitive brand matching', () => {
      const checker = createPermissionChecker('client', 'Apple')
      
      expect(checker.canAccessBrand('APPLE')).toBe(true)
      expect(checker.canAccessBrand('apple')).toBe(true)
      expect(checker.canAccessBrand('ApPlE')).toBe(true)
    })
  })
})

describe('Permission Constants', () => {
  it('should have valid permission definitions', () => {
    Object.values(PERMISSIONS).forEach(permission => {
      expect(permission.id).toBeTruthy()
      expect(permission.name).toBeTruthy()
      expect(permission.description).toBeTruthy()
      expect(permission.category).toBeTruthy()
    })
  })

  it('should have valid role definitions', () => {
    Object.values(ROLE_PERMISSIONS).forEach(roleConfig => {
      expect(roleConfig.role).toBeTruthy()
      expect(Array.isArray(roleConfig.permissions)).toBe(true)
      expect(roleConfig.permissions.length).toBeGreaterThan(0)
      
      // All permissions should exist in PERMISSIONS
      roleConfig.permissions.forEach(permissionId => {
        expect(PERMISSIONS[permissionId]).toBeDefined()
      })
    })
  })

  it('should have consistent role hierarchy', () => {
    const adminPermissions = new Set(ROLE_PERMISSIONS.admin.permissions)
    const managerPermissions = new Set(ROLE_PERMISSIONS.manager.permissions)
    const clientPermissions = new Set(ROLE_PERMISSIONS.client.permissions)
    const viewerPermissions = new Set(ROLE_PERMISSIONS.viewer.permissions)

    // Admin should have more permissions than manager
    expect(adminPermissions.size).toBeGreaterThan(managerPermissions.size)
    
    // Manager should have more permissions than client
    expect(managerPermissions.size).toBeGreaterThan(clientPermissions.size)
    
    // Client should have more permissions than viewer
    expect(clientPermissions.size).toBeGreaterThan(viewerPermissions.size)
  })
})