'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Users, Building2, TrendingUp, Activity } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Filter } from 'lucide-react';
import { apiClient, UserListItem } from '@/lib/api-client';
import { toast } from 'sonner';

interface AdminStats {
  total_users: number;
  total_brands: number;
  total_reports: number;
  active_users_today: number;
  admin_users: number;
  client_users: number;
  pending_access_requests: number;
  brands_list?: string[];
}

interface UserBrandAssignment {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: 'admin' | 'client';
  assigned_brand?: string;
  status: 'active' | 'inactive';
}

interface UserManagementProps {
  userId: string;
}

export default function UserManagement({ userId }: UserManagementProps) {
  const { getToken } = useAuth();
  
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [availableBrandsForAdmin, setAvailableBrandsForAdmin] = useState<string[]>([]);
  const [selectedBrandForAdmin, setSelectedBrandForAdmin] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Users → Brand assignment state (single brand per user)
  const [assignmentUserId, setAssignmentUserId] = useState<string>('');
  const [assignedBrand, setAssignedBrand] = useState<string>('');
  const [assignmentsLoading, setAssignmentsLoading] = useState<boolean>(false);
  const [assignmentsSaving, setAssignmentsSaving] = useState<boolean>(false);
  const [assignmentsMessage, setAssignmentsMessage] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState<string>('');
  const [userOptions, setUserOptions] = useState<UserListItem[]>([]);
  const [userSearchLoading, setUserSearchLoading] = useState<boolean>(false);



  // All Users Table state
  const [userAssignments, setUserAssignments] = useState<UserBrandAssignment[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserBrandAssignment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  // Use the exact same pattern as access-requests-management.tsx
  const getApiUrl = () => {
    const url = process.env.NEXT_PUBLIC_API_URL
    if (!url) {
      throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
    }
    return url
  }

  const makeAuthenticatedRequest = async (url: string, options: RequestInit = {}) => {
    const token = await getToken()
    
    if (!token) {
      throw new Error('Authentication required')
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }))
      throw new Error(errorData.error || `HTTP ${response.status}`)
    }

    return response.json()
  }

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load admin stats, available brands, and all users
      const [statsData, brandsData, usersData] = await Promise.all([
        makeAuthenticatedRequest(`${getApiUrl()}/admin/stats`),
        makeAuthenticatedRequest(`${getApiUrl()}/admin/brands`),
        makeAuthenticatedRequest(`${getApiUrl()}/admin/users`)
      ]);

      // Handle different response formats from user-management vs admin endpoints
      setAdminStats(statsData.stats || statsData || null);
      const brandsRaw = (brandsData && (brandsData.brands || brandsData)) || [];
      const brandsList = Array.isArray(brandsRaw)
        ? brandsRaw
            .map((b: any) => (typeof b === 'string' ? b : (b && (b.brand_name || b.name)) || ''))
            .filter((b: string) => typeof b === 'string' && b.length > 0)
        : [];
      setAvailableBrandsForAdmin(brandsList);

      // Process users data for the table
      const users = usersData.users || [];
      const userAssignments = users.map((user: UserListItem) => ({
        user_id: user.id,
        email: user.email,
        first_name: user.firstName || '',
        last_name: user.lastName || '',
        full_name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
        role: user.role,
        assigned_brand: user.assignedBrand || undefined,
        status: 'active' as const
      }));
      setUserAssignments(userAssignments);
    } catch (err) {
      // Provide better error messages
      let errorMessage = 'Failed to load admin data';
      
      if (err instanceof Error) {
        if (err.message.includes('500')) {
          errorMessage = 'Server error - please try again later';
        } else if (err.message.includes('403')) {
          errorMessage = 'Access denied - please check your permissions';
        } else if (err.message.includes('404')) {
          errorMessage = 'Admin endpoints not found';
        } else {
          errorMessage = err.message;
        }
      } else if (typeof err === 'object' && err !== null) {
        // Handle response error objects
        const errorObj = err as any;
        if (errorObj.status === 500) {
          errorMessage = 'Server error - please try again later';
        } else if (errorObj.status === 403) {
          errorMessage = 'Access denied - please check your permissions';
        } else if (errorObj.message) {
          errorMessage = errorObj.message;
        }
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Load admin data on mount
  useEffect(() => {
    loadAdminData();
  }, []);

  // Filter users based on search term, brand, and role
  useEffect(() => {
    let filtered = userAssignments;

    // Search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(user => 
        user.email.toLowerCase().includes(search) ||
        user.full_name.toLowerCase().includes(search) ||
        user.user_id.toLowerCase().includes(search)
      );
    }

    // Brand filter
    if (brandFilter !== 'all') {
      if (brandFilter === 'unassigned') {
        filtered = filtered.filter(user => !user.assigned_brand);
      } else {
        filtered = filtered.filter(user => user.assigned_brand === brandFilter);
      }
    }

    // Role filter
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  }, [userAssignments, searchTerm, brandFilter, roleFilter]);

  // Autocomplete search for users by email/name
  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      const q = userSearch.trim();
      if (q.length < 2) {
        setUserOptions([]);
        return;
      }
      try {
        setUserSearchLoading(true);
        const token = await getToken();
        if (token) apiClient.setAuthToken(token);
        const res = await apiClient.searchUsers(q, 10);
        const users = Array.isArray(res.users) ? res.users : [];
        setUserOptions(users);
      } catch (e) {
        setUserOptions([]);
      } finally {
        setUserSearchLoading(false);
      }
    };
    const id = setTimeout(run, 250); // debounce
    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [userSearch, getToken]);

  // Load assignments when selected user id changes
  useEffect(() => {
    if (assignmentUserId) {
      // Defer to avoid setState during render warnings
      const id = setTimeout(() => {
        loadUserAssignments();
      }, 0);
      return () => clearTimeout(id);
    }
  }, [assignmentUserId]);

  const loadUserAssignments = async () => {
    if (!assignmentUserId.trim()) {
      setAssignmentsMessage('Enter a user ID');
      return;
    }
    try {
      setAssignmentsLoading(true);
      setAssignmentsMessage(null);
      const res = await makeAuthenticatedRequest(`${getApiUrl()}/admin/assignments/${encodeURIComponent(assignmentUserId)}?status=active`);
      const brands: string[] = res.brands || [];
      // Single brand per user - take the first one
      setAssignedBrand(brands.length > 0 ? brands[0].toLowerCase() : '');
    } catch (e: any) {
      const msg = e?.message || 'Failed to load assignments';
      setAssignmentsMessage(msg);
      toast.error(msg);
      setAssignedBrand('');
    } finally {
      setAssignmentsLoading(false);
    }
  };

  const selectAssignedBrand = (brand: string) => {
    const key = brand.toLowerCase();
    // Single brand selection - toggle between selected and empty
    setAssignedBrand(assignedBrand === key ? '' : key);
  };

  const saveUserAssignments = async () => {
    if (!assignmentUserId.trim()) {
      setAssignmentsMessage('Enter a user ID');
      return;
    }
    try {
      setAssignmentsSaving(true);
      setAssignmentsMessage(null);
      const res = await makeAuthenticatedRequest(
        `${getApiUrl()}/admin/assignments/${encodeURIComponent(assignmentUserId)}`,
        {
          method: 'PUT',
          body: JSON.stringify({ brands: assignedBrand ? [assignedBrand] : [] }),
        }
      );
      setAssignmentsMessage('Assignments saved');
      toast.success('Assignments saved');
      // Optionally refresh to reflect backend state
      await loadUserAssignments();
    } catch (e: any) {
      const msg = e?.message || 'Failed to save assignments';
      setAssignmentsMessage(msg);
      toast.error(msg);
    } finally {
      setAssignmentsSaving(false);
    }
  };



  if (loading && !adminStats) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading user management data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !adminStats) {
    return (
      <div className="p-6 space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <Users className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load data</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={loadAdminData} variant="outline">
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-muted-foreground">Manage users and brand access</p>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="assign">Brand Access</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          {adminStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Users</p>
                      <p className="text-2xl font-bold text-gray-900">{adminStats.total_users}</p>
                    </div>
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Brands</p>
                      <p className="text-2xl font-bold text-purple-600">{adminStats.total_brands}</p>
                    </div>
                    <Building2 className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Admin Users</p>
                      <p className="text-2xl font-bold text-green-600">{adminStats.admin_users}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Client Users</p>
                      <p className="text-2xl font-bold text-orange-600">{adminStats.client_users}</p>
                    </div>
                    <Activity className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* All Users Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
              <p className="text-sm text-muted-foreground">
                View and filter all users with their brand assignments
              </p>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by name, email, or user ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <Select value={brandFilter} onValueChange={setBrandFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {availableBrandsForAdmin.map((brand) => {
                        const userCount = userAssignments.filter(u => u.assigned_brand === brand).length;
                        return (
                          <SelectItem key={brand} value={brand}>
                            {brand.toUpperCase()} ({userCount} users)
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="All Roles" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="client">Client</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Assigned Brand</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.user_id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900">{user.full_name}</p>
                            <p className="text-sm text-gray-500">{user.user_id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{user.email}</span>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={user.role === 'admin' 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-blue-100 text-blue-700'
                            }
                          >
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {user.assigned_brand ? (
                            <Badge variant="outline" className="uppercase">
                              {user.assigned_brand}
                            </Badge>
                          ) : (
                            <span className="text-gray-400">None</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={user.status === 'active' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-700'
                            }
                          >
                            {user.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {filteredUsers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm || brandFilter !== 'all' || roleFilter !== 'all' 
                    ? 'No users found matching your filters.' 
                    : 'No users found.'
                  }
                </div>
              )}

              {/* Results summary */}
              <div className="mt-4 text-sm text-gray-600">
                Showing {filteredUsers.length} of {userAssignments.length} users
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assign">
          <Card>
            <CardHeader>
              <CardTitle>Brand Access</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-3 md:items-end">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700">User (search by email)</label>
                  <Input
                    placeholder="Type to search users by email/name"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                  {/* Options list */}
                  {userSearch.length >= 2 && (
                    <div className="mt-2 max-h-56 overflow-auto rounded border bg-white">
                      {userSearchLoading && (
                        <div className="px-3 py-2 text-sm text-gray-500">Searching…</div>
                      )}
                      {!userSearchLoading && userOptions.length === 0 && (
                        <div className="px-3 py-2 text-sm text-gray-500">No results</div>
                      )}
                      {!userSearchLoading && userOptions.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setAssignmentUserId(u.id);
                            setUserSearch(`${u.email}`);
                          }}
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 ${assignmentUserId === u.id ? 'bg-blue-50' : ''}`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{u.email}</span>
                            <span className="text-xs text-gray-500">{u.role || 'client'}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button onClick={saveUserAssignments} disabled={assignmentsSaving || !assignmentUserId.trim()}>
                    {assignmentsSaving ? 'Saving…' : 'Save'}
                  </Button>
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Brand (One per user)
                </label>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setAssignedBrand('')}
                    className={`flex items-center justify-between w-full rounded border px-3 py-2 text-sm transition ${
                      assignedBrand === '' ? 'bg-red-50 border-red-300' : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <span>No Brand Access</span>
                    {assignedBrand === '' && <Badge variant="destructive">No Access</Badge>}
                  </button>
                  {availableBrandsForAdmin.map((brandItem) => {
                    const brand = typeof brandItem === 'string' ? brandItem : (brandItem as any)?.brand_name || String(brandItem);
                    const key = typeof brand === 'string' ? brand.toLowerCase() : '';
                    const selected = assignedBrand === key;
                    return (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => selectAssignedBrand(brand)}
                        className={`flex items-center justify-between w-full rounded border px-3 py-2 text-sm transition ${
                          selected ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <span className="uppercase">{String(brand)}</span>
                        {selected ? (
                          <Badge variant="default">Selected</Badge>
                        ) : (
                          <Badge variant="outline">Available</Badge>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-gray-600 mb-2">Current assignment:</p>
                <div className="flex flex-wrap gap-2">
                  {assignedBrand ? (
                    <Badge variant="default" className="uppercase">
                      {assignedBrand}
                    </Badge>
                  ) : (
                    <span className="text-sm text-gray-500">No brand assigned</span>
                  )}
                </div>
              </div>
              {assignmentsMessage && (
                <div className="mt-3 text-sm text-gray-700">{assignmentsMessage}</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>



        <TabsContent value="all-users">
          <Card>
            <CardHeader>
              <CardTitle>All Users Table</CardTitle>
              <p className="text-sm text-muted-foreground">
                View and filter all users with their brand assignments
              </p>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by name, email, or user ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <Select value={brandFilter} onValueChange={setBrandFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {availableBrandsForAdmin.map((brand) => {
                        const userCount = userAssignments.filter(u => u.assigned_brand === brand).length;
                        return (
                          <SelectItem key={brand} value={brand}>
                            {brand.toUpperCase()} ({userCount} users)
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="All Roles" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="client">Client</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Assigned Brand</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.user_id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900">{user.full_name}</p>
                            <p className="text-sm text-gray-500">{user.user_id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{user.email}</span>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={user.role === 'admin' 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-blue-100 text-blue-700'
                            }
                          >
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {user.assigned_brand ? (
                            <Badge variant="outline" className="uppercase">
                              {user.assigned_brand}
                            </Badge>
                          ) : (
                            <span className="text-gray-400">None</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={user.status === 'active' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-700'
                            }
                          >
                            {user.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {filteredUsers.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm || brandFilter !== 'all' || roleFilter !== 'all' 
                    ? 'No users found matching your filters.' 
                    : 'No users found.'
                  }
                </div>
              )}

              {/* Results summary */}
              <div className="mt-4 text-sm text-gray-600">
                Showing {filteredUsers.length} of {userAssignments.length} users
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
