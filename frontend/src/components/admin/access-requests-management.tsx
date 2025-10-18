'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@clerk/nextjs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  User, 
  Building, 
  Calendar,
  Search,
  Filter,
  UserPlus
} from 'lucide-react'
import { toast } from 'sonner'

interface AccessRequest {
  user_id: string
  user_email: string
  name: string
  brand: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

const getApiUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_API_URL environment variable is required but not set. Please check your configuration.')
  }
  return url
}

export default function AccessRequestsManagement() {
  const { getToken } = useAuth()
  const [requests, setRequests] = useState<AccessRequest[]>([])
  const [filteredRequests, setFilteredRequests] = useState<AccessRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  
  // Modal state
  const [selectedRequest, setSelectedRequest] = useState<AccessRequest | null>(null)
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false)
  const [selectedBrand, setSelectedBrand] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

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
        ...options.headers,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }))
      throw new Error(errorData.error || `HTTP ${response.status}`)
    }

    return response.json()
  }

  const fetchAccessRequests = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const API_BASE_URL = getApiUrl()
      const response = await fetch(`${API_BASE_URL}/admin/access-requests`, {
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_API_KEY}`
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch access requests: ${response.status}`)
      }

      const data = await response.json()
      setRequests(data.access_requests || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch access requests')
    } finally {
      setIsLoading(false)
    }
  }

  const approveRequest = async (request: AccessRequest, assignedBrand: string) => {
    try {
      setIsProcessing(true)

      // First, assign the brand to the user
      await makeAuthenticatedRequest(
        `${getApiUrl()}/admin/users/${request.user_id}/brand`,
        {
          method: 'PUT',
          body: JSON.stringify({ assignedBrand }),
        }
      )

      // Update the request status in the access requests table
      await makeAuthenticatedRequest(
        `${getApiUrl()}/admin/access-requests/${request.user_id}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({ status: 'approved' }),
        }
      )

      // Update local state
      setRequests(prev => prev.map(r => 
        r.user_id === request.user_id 
          ? { ...r, status: 'approved' as const }
          : r
      ))

      toast.success(`Access request approved for ${request.name}`)
      setIsApprovalModalOpen(false)
      setSelectedRequest(null)
      setSelectedBrand('')

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to approve request'
      toast.error(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  const rejectRequest = async (request: AccessRequest) => {
    try {
      setIsProcessing(true)

      // Update the request status in the access requests table
      await makeAuthenticatedRequest(
        `${getApiUrl()}/admin/access-requests/${request.user_id}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({ status: 'rejected' }),
        }
      )

      // Update local state
      setRequests(prev => prev.map(r => 
        r.user_id === request.user_id 
          ? { ...r, status: 'rejected' as const }
          : r
      ))

      toast.success(`Access request rejected for ${request.name}`)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reject request'
      toast.error(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  // Filter requests based on status and search term
  useEffect(() => {
    let filtered = requests

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter)
    }

    // Filter by search term (name, email, or brand)
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(request => 
        request.name.toLowerCase().includes(term) ||
        request.user_email.toLowerCase().includes(term) ||
        request.brand.toLowerCase().includes(term)
      )
    }

    setFilteredRequests(filtered)
  }, [requests, statusFilter, searchTerm])

  useEffect(() => {
    fetchAccessRequests()
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>
      case 'approved':
        return <Badge className="bg-green-100 text-green-700">Approved</Badge>
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700">Rejected</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-700">Unknown</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading access requests...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <XCircle className="w-8 h-8 mx-auto mb-2" />
            <p>Failed to load access requests: {error}</p>
            <Button 
              onClick={fetchAccessRequests} 
              className="mt-4"
              variant="outline"
            >
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Access Requests Management
          </CardTitle>
          <CardDescription>
            Review and approve user access requests for brand analytics
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Label htmlFor="search" className="sr-only">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="search"
                  placeholder="Search by name, email, or brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <Label htmlFor="status-filter" className="sr-only">Filter by status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Requests</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-900">
                {requests.length}
              </div>
              <div className="text-sm text-gray-600">Total Requests</div>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-yellow-700">
                {requests.filter(r => r.status === 'pending').length}
              </div>
              <div className="text-sm text-yellow-600">Pending</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-700">
                {requests.filter(r => r.status === 'approved').length}
              </div>
              <div className="text-sm text-green-600">Approved</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-700">
                {requests.filter(r => r.status === 'rejected').length}
              </div>
              <div className="text-sm text-red-600">Rejected</div>
            </div>
          </div>

          {/* Requests Table */}
          {filteredRequests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <UserPlus className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No access requests found</p>
              {searchTerm || statusFilter !== 'all' ? (
                <p className="text-sm">Try adjusting your filters</p>
              ) : null}
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Brand</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.user_id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">{request.name}</div>
                            <div className="text-sm text-gray-500">{request.user_email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">{request.brand}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(request.status)}
                          {getStatusBadge(request.status)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar className="w-4 h-4" />
                          {formatDate(request.created_at)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {request.status === 'pending' ? (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedRequest(request)
                                setSelectedBrand(request.brand)
                                setIsApprovalModalOpen(true)
                              }}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => rejectRequest(request)}
                              disabled={isProcessing}
                              className="border-red-300 text-red-600 hover:bg-red-50"
                            >
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">
                            {request.status === 'approved' ? 'Approved' : 'Rejected'}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approval Modal */}
      <Dialog open={isApprovalModalOpen} onOpenChange={setIsApprovalModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Access Request</DialogTitle>
            <DialogDescription>
              Assign a brand to {selectedRequest?.name} and approve their access request.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="brand-select">Assign Brand</Label>
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a brand" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Apple">Apple</SelectItem>
                  <SelectItem value="Tesla">Tesla</SelectItem>
                  <SelectItem value="MyBrand">MyBrand</SelectItem>
                  <SelectItem value="TechBrand">TechBrand</SelectItem>
                  <SelectItem value="TestBrand">TestBrand</SelectItem>
                  <SelectItem value="NewBrand">NewBrand</SelectItem>
                  {selectedRequest?.brand && (
                    <SelectItem value={selectedRequest.brand}>
                      {selectedRequest.brand} (Requested)
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsApprovalModalOpen(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              onClick={() => selectedRequest && approveRequest(selectedRequest, selectedBrand)}
              disabled={!selectedBrand || isProcessing}
              className="bg-green-600 hover:bg-green-700"
            >
              {isProcessing ? 'Approving...' : 'Approve & Assign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}