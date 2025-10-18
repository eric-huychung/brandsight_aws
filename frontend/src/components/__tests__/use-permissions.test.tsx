import { renderHook } from '@testing-library/react'
import { useUser } from '@clerk/nextjs'
import { usePermissions } from '@/hooks/use-permissions'

// Mock Clerk
jest.mock('@clerk/nextjs', () => ({
  useUser: jest.fn()
}))

const mockUseUser = useUser as jest.MockedFunction<typeof useUser>

describe('usePermissions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns loading state when user data is not loaded', () => {
    mockUseUser.mockReturnValue({
      user: null,
      isLoaded: false,
      isSignedIn: false
    } as any)

    const { result } = renderHook(() => usePermissions())

    expect(result.current).toEqual({
      role: 'client',
      assignedBrand: undefined,
      canAccessBrandAnalysis: false,
      canAccessAllBrands: false,
      displayBrand: 'AWS',
      isLoading: true
    })
  })

  it('returns default client permissions when no user is signed in', () => {
    mockUseUser.mockReturnValue({
      user: null,
      isLoaded: true,
      isSignedIn: false
    } as any)

    const { result } = renderHook(() => usePermissions())

    expect(result.current).toEqual({
      role: 'client',
      assignedBrand: undefined,
      canAccessBrandAnalysis: false,
      canAccessAllBrands: false,
      displayBrand: 'AWS',
      isLoading: false
    })
  })

  it('returns admin permissions for admin user', () => {
    mockUseUser.mockReturnValue({
      user: {
        id: 'admin-user-id',
        publicMetadata: {
          role: 'admin'
        }
      },
      isLoaded: true,
      isSignedIn: true
    } as any)

    const { result } = renderHook(() => usePermissions())

    expect(result.current).toEqual({
      role: 'admin',
      assignedBrand: undefined,
      canAccessBrandAnalysis: true,
      canAccessAllBrands: true,
      displayBrand: 'Analytics Dashboard',
      isLoading: false
    })
  })

  it('returns client permissions with assigned brand', () => {
    mockUseUser.mockReturnValue({
      user: {
        id: 'client-user-id',
        publicMetadata: {
          role: 'client',
          assignedBrand: 'TestBrand'
        }
      },
      isLoaded: true,
      isSignedIn: true
    } as any)

    const { result } = renderHook(() => usePermissions())

    expect(result.current).toEqual({
      role: 'client',
      assignedBrand: 'TestBrand',
      canAccessBrandAnalysis: false,
      canAccessAllBrands: false,
      displayBrand: 'TESTBRAND',
      isLoading: false
    })
  })

  it('returns client permissions without assigned brand (defaults to AWS)', () => {
    mockUseUser.mockReturnValue({
      user: {
        id: 'client-user-id',
        publicMetadata: {
          role: 'client'
        }
      },
      isLoaded: true,
      isSignedIn: true
    } as any)

    const { result } = renderHook(() => usePermissions())

    expect(result.current).toEqual({
      role: 'client',
      assignedBrand: undefined,
      canAccessBrandAnalysis: false,
      canAccessAllBrands: false,
      displayBrand: 'AWS',
      isLoading: false
    })
  })

  it('defaults to client role when no role is specified in metadata', () => {
    mockUseUser.mockReturnValue({
      user: {
        id: 'user-id',
        publicMetadata: {}
      },
      isLoaded: true,
      isSignedIn: true
    } as any)

    const { result } = renderHook(() => usePermissions())

    expect(result.current.role).toBe('client')
    expect(result.current.canAccessBrandAnalysis).toBe(false)
    expect(result.current.canAccessAllBrands).toBe(false)
  })
})