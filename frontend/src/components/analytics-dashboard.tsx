"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  LineChart,
  Calendar,
  Users,
  Target,
  Activity,
  RefreshCw,
  Download,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import { apiClient, DashboardAnalyticsResponse, CompetitiveMatrixResponse } from "@/lib/api-client";
import { generatePDFFromDashboard } from "@/lib/pdf-utils";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Tooltip, ResponsiveContainer, LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, Cell } from 'recharts';
import { useAuth } from '@clerk/nextjs';
import { useBackendPermissions } from '@/hooks/use-backend-permissions';
import { useAccessRequestModal } from '@/hooks/use-access-request-modal';
import AccessRequestModal from './access-request-modal';
import { error } from "console";
import loading from "@/app/loading";


interface AnalyticsDashboardProps {
  userId: string;
  defaultBrand?: string;
}

export default function AnalyticsDashboard({ userId, defaultBrand }: AnalyticsDashboardProps) {
  const { getToken } = useAuth();
  
  // Access request modal integration
  const { permissions, isLoading: permissionsLoading } = useBackendPermissions();
  const {
    shouldShowModal,
    isModalOpen,
    openModal,
    closeModal,
    submitAndClose,
    isSubmitting,
    canCloseModal,
  } = useAccessRequestModal(userId);
  


  const [selectedBrand, setSelectedBrand] = useState(defaultBrand || "");
  const [selectedDays, setSelectedDays] = useState(30);
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedPersona, setSelectedPersona] = useState("all");
  const [dashboardData, setDashboardData] = useState<DashboardAnalyticsResponse | null>(null);
  const [competitiveData, setCompetitiveData] = useState<CompetitiveMatrixResponse | null>(null);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [availableTopics, setAvailableTopics] = useState<string[]>([]);
  const [availablePersonas, setAvailablePersonas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState({
    overall: true,
    sentiment: true,
    visibility: true,
    crawlability: true
  });

  // Legend-controlled visibility for series (match admin behavior)
  const [visibleSeries, setVisibleSeries] = useState({
    overall_score: true,
    sentiment_score: true,
    visibility_score: true,
    crawlability_score: true,
  });

  const hasAssignedBrand = !!(permissions?.assigned_brand && String(permissions.assigned_brand).trim().length > 0)
  // Only consider it an example brand if the user has no assigned brand
  // If user has an assigned brand, never treat any data as "example" data
  const isExampleBrand = !hasAssignedBrand && ((dashboardData?.brand_name || '').toLowerCase() === 'aws' || !!dashboardData?.is_example_data)
  // Only show demo banner if user has no assigned brand AND is viewing AWS example data
  // If user has an assigned brand, never show the banner even if temporarily viewing AWS data
  const showDemoBanner = !hasAssignedBrand && isExampleBrand
  
  // STRICT: Enforce assigned brand for ANY user with an assigned brand (regardless of role)
  useEffect(() => {
    if (!permissionsLoading && permissions?.assigned_brand) {
      const assigned = String(permissions.assigned_brand).toLowerCase();
      if (selectedBrand.toLowerCase() !== assigned) {
        setSelectedBrand(assigned);
        // Clear any existing data that might be for the wrong brand
        setDashboardData(null);
        setCompetitiveData(null);
        setAvailableTopics([]);
      }
    }
  }, [permissionsLoading, permissions?.assigned_brand, selectedBrand]);

  // Load available brands on mount and when permissions change
  useEffect(() => {
    // Only load brands if we have a valid userId and are not in demo mode
    if (userId && userId !== 'default_user') {
      loadAvailableBrands();
      loadAvailablePersonas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, getToken, permissionsLoading, permissions?.assigned_brand]);

  // Retry loading brands when token becomes available
  useEffect(() => {
    if (userId && userId !== 'default_user' && getToken) {
      const checkTokenAndRetry = async () => {
        try {
          const token = await getToken();
          if (token && availableBrands.length === 0) {
            loadAvailableBrands();
          }
        } catch (err) {
          // Silent retry, don't log errors
        }
      };
      
      // Check immediately
      checkTokenAndRetry();
      
      // Also set up a retry mechanism
      const retryInterval = setInterval(checkTokenAndRetry, 2000);
      return () => clearInterval(retryInterval);
    }
  }, [userId, getToken, availableBrands.length]);

  // Load available topics from dashboard data (for filter options)
  useEffect(() => {
    if (dashboardData && selectedBrand) {
      loadAvailableTopics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dashboardData, selectedBrand]);

  // availableTopics state changes

  // Load dashboard data when brand or timeframe changes (but only after permissions are loaded and no modal needed)
  useEffect(() => {
    if (selectedBrand && !permissionsLoading && !(permissions?.needs_access_request && !canCloseModal)) {
      loadDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrand, selectedDays, selectedTopic, selectedPersona, userId, getToken, permissionsLoading, permissions?.needs_access_request, canCloseModal]);

  // Load competitive data when timeframe or brand changes (but only after permissions are loaded and no modal needed)
  useEffect(() => {
    if (!permissionsLoading && !(permissions?.needs_access_request && !canCloseModal)) {
      loadCompetitiveData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrand, selectedDays, selectedTopic, selectedPersona, userId, getToken, permissionsLoading, permissions?.needs_access_request, canCloseModal]);

  const loadAvailableBrands = async () => {
    try {
      // Set auth token before making API calls
      const token = await getToken();
      
      if (!token) {
        // Don't log warning, just wait for token to be available
        return;
      }
      
      apiClient.setAuthToken(token);
      
      // For ANY user with assigned brands, ONLY show their assigned brand (regardless of role)
      if (!permissionsLoading && permissions?.assigned_brand) {
        const assignedBrand = String(permissions.assigned_brand).toLowerCase();
        
        // STRICT: Only show the assigned brand, no other brands
        setAvailableBrands([assignedBrand]);
        if (!selectedBrand || selectedBrand.toLowerCase() !== assignedBrand) {
          setSelectedBrand(assignedBrand);
        }
        return;
      }
      
      // For admin users or clients without assigned brands, use analyzed brands
      const response = await apiClient.getUserAnalyzedBrands(userId);
      
      if (response.success && response.brands.length > 0) {
        setAvailableBrands(response.brands);
        if (!selectedBrand && response.brands.length > 0) {
          setSelectedBrand(response.brands[0]);
        }
      } else {
        // For users with no analyzed brands and no assigned brand, provide AWS as default
        setAvailableBrands(['aws']);
        if (!selectedBrand) {
          setSelectedBrand('aws');
        }
      }
    } catch (err) {
      // STRICT: If user has an assigned brand, NEVER fall back to AWS (regardless of role)
      if (!permissionsLoading && permissions?.assigned_brand) {
        const assignedBrand = String(permissions.assigned_brand).toLowerCase();
        setAvailableBrands([assignedBrand]);
        if (!selectedBrand || selectedBrand.toLowerCase() !== assignedBrand) {
          setSelectedBrand(assignedBrand);
        }
        setError("Failed to load brand data - showing assigned brand only");
      } else {
        // Authentication failed or no permissions - fall back to AWS demo mode
        setAvailableBrands(['aws']);
        if (!selectedBrand || selectedBrand.toLowerCase() !== 'aws') {
          setSelectedBrand('aws');
        }
      }
    }
  };

  const loadAvailableTopics = () => {
    if (!selectedBrand) return;
    
    // Extract real topics from dashboard data for filter options
    if (dashboardData?.topic_frequency && dashboardData.topic_frequency.length > 0) {
      const uniqueTopics = Array.from(new Set(dashboardData.topic_frequency.map(t => t.topic)));
      
      // Filter out 'all' from backend data and add it only once at the front
      const filteredTopics = uniqueTopics.filter(t => t !== 'all' && t !== 'All topics');
      const realTopics = ['all', ...filteredTopics];
      setAvailableTopics(realTopics);
      // Don't reset selectedTopic - keep user's current selection
    } else {
      // Only 'all' if no real data exists
      setAvailableTopics(['all']);
      // Don't reset selectedTopic - keep user's current selection
    }
  };

  // Backend filtering - when topic/persona changes, reload data from backend
  // This ensures all data (time series, keywords, competitors) is properly filtered

  const loadAvailablePersonas = async () => {
    try {
      const personas = ["researcher", "evaluator", "storyteller"];
      setAvailablePersonas(personas);
    } catch (err) {
      // Failed to load personas
    }
  };

  const loadDashboardData = async () => {
    if (!selectedBrand) {
      return;
    }
    
    // Check if user is trying to access a brand they don't have permission for
    if (permissions?.assigned_brand && selectedBrand.toLowerCase() !== permissions.assigned_brand.toLowerCase()) {
      setError(`Access denied. You can only access '${permissions.assigned_brand}' brand.`);
      setDashboardData(null);
      setLoading(false);
      return;
    }
    
    // If no assigned brand, user can still access AWS demo data
    // The backend will handle whether to return real data or demo data
    
    setLoading(true);
    setError(null);
    
    try {
      // Check if user has authentication at all
      const token = await getToken();
      if (!token) {
        setError('Authentication required. Please sign in.');
        setDashboardData(null);
        setLoading(false);
        return;
      }

      // Let the backend handle all data (real data or demo data)
      // No frontend demo data generation

      // Only make API calls for users with proper authentication and assigned brands
      apiClient.setAuthToken(token);
      const effectiveBrand = selectedBrand;
      
      const response = await apiClient.getDashboardAnalytics(
        effectiveBrand, 
        userId, 
        selectedDays, 
        selectedTopic === "all" ? undefined : selectedTopic,
        selectedPersona === "all" ? undefined : selectedPersona
      );
      
      if (response.success) {
        setDashboardData(response);
      } else {
        setError('Failed to load analytics');
      }
    } catch (err) {
      // Let the backend handle all data - no frontend demo data generation
      setError('Failed to load analytics data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadCompetitiveData = async () => {
    try {
      // Determine effective brand for competitive matrix
      const assigned = permissions?.assigned_brand
      const effectiveBrand = assigned ? String(assigned) : selectedBrand
      
      if (!effectiveBrand || String(effectiveBrand).trim().length === 0) {
        return;
      }

      // Set auth token before making API calls
      const token = await getToken();
      if (token) {
        apiClient.setAuthToken(token);
      } else {
        setCompetitiveData(null);
        setError('Authentication required to load competitive data');
        return;
      }

      const topicFilter = selectedTopic === "all" ? undefined : selectedTopic;
      
      const response = await apiClient.getCompetitiveMatrix(String(effectiveBrand), userId, topicFilter, undefined, selectedDays);
      
      if (response?.success) {
        setCompetitiveData(response);
      } else {
        setError('Failed to load competitive analytics');
      }
    } catch (err) {
      // PRODUCTION: Proper error handling - no demo data
      setCompetitiveData(null);
      setError(`Failed to load competitive data: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const refreshAll = async () => {
    setRefreshing(true);
    await Promise.all([
      loadDashboardData(),
      loadCompetitiveData(),
      loadAvailableBrands(),
      loadAvailablePersonas(),
    ]);
    // Load topics after brands are loaded and selectedBrand is set
    if (selectedBrand) {
      await loadAvailableTopics();
    }
    setRefreshing(false);
  };

  const handlePDFDownload = async () => {
    if (!selectedBrand) return;
    
    setPdfLoading(true);
    try {
      // Use client-side PDF generation
      const dashboardElement = document.querySelector('[data-dashboard="true"]') as HTMLElement;
      
      if (!dashboardElement) {
        throw new Error('Dashboard element not found');
      }

      const { generatePDFFromDashboard } = await import('@/lib/pdf-utils');
      
      // Get properly formatted display names from the frontend
      const topicDisplayName = getTopicDisplayName(selectedTopic);
      const personaDisplayName = getPersonaDisplayName(selectedPersona);
      
      await generatePDFFromDashboard(dashboardElement, {
        filename: `brandsight-${selectedBrand.toLowerCase()}-dashboard-report.pdf`,
        orientation: 'portrait',
        quality: 0.95,
        brandName: selectedBrand,
        reportTopic: topicDisplayName,
        reportPersona: personaDisplayName
      });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`PDF generation failed: ${errorMessage}`);
    } finally {
      setPdfLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="h-4 w-4" style={{ color: '#F4A261' }} />;
      case 'declining':
        return <TrendingDown className="h-4 w-4" style={{ color: '#E76F51' }} />;
      default:
        return <Minus className="h-4 w-4" style={{ color: '#595475' }} />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving':
        return 'text-orange-600 bg-orange-50';
      case 'declining':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const generateRadarData = () => {
    if (!dashboardData || dashboardData.time_series.length === 0) return [];
    
    const latestData = dashboardData.time_series[dashboardData.time_series.length - 1];
    return [
      { subject: 'Overall', score: Math.round(latestData.overall_score) },
      { subject: 'Sentiment', score: Math.round(latestData.sentiment_score) },
      { subject: 'Visibility', score: Math.round(latestData.visibility_score) },
      { subject: 'Crawlability', score: Math.round(latestData.crawlability_score) }
    ];
  };

  const toggleMetric = (metric: keyof typeof selectedMetrics) => {
    setSelectedMetrics(prev => ({
      ...prev,
      [metric]: !prev[metric]
    }));
  };

  // Helper functions to get display names
  const getTopicDisplayName = (topic: string) => {
    if (topic === "all") return "all topics";
    return topic.charAt(0).toUpperCase() + topic.slice(1);
  };

  const getPersonaDisplayName = (persona: string) => {
    if (persona === "all") return "all personas";
    return persona.charAt(0).toUpperCase() + persona.slice(1);
  };

  // FIRST: Show loading while waiting for authentication token
  if (userId && userId !== 'default_user' && availableBrands.length === 0 && !permissionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Setting up your dashboard...</p>
          <p className="text-sm text-gray-500 mt-2">Please wait while we authenticate your session</p>
        </div>
      </div>
    );
  }

  // SECOND: Show loading while checking permissions (centered on screen)
  if (permissionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking your access permissions...</p>
        </div>
      </div>
    );
  }

  // Note: Admin users are now redirected at the page level in /app/page.tsx
  // This prevents them from seeing the client dashboard at all

  // THIRD: If user needs access and hasn't submitted yet, show modal immediately
  if (permissions?.needs_access_request && !canCloseModal) {
    return (
      <AccessRequestModal
        isOpen={true}
        onClose={closeModal}
        onSubmit={submitAndClose}
        isSubmitting={isSubmitting}
        canClose={false} // Can't close until submitted
        isLoading={false}
      />
    );
  }

  if (loading && !dashboardData) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error && !dashboardData) {
    return (
      <EmptyState
        title="Failed to load analytics"
        description={error}
        actionButton={
          <Button onClick={refreshAll} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        }
      />
    );
  }

  // Show message when no brands are available
  if (availableBrands.length === 0 && !permissionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Brands Available</h2>
          <p className="text-gray-600 mb-4">
            You don't have access to any brands yet. Please contact your administrator to get brand access.
          </p>
          <Button onClick={refreshAll} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  // Use dashboard data directly - filtering is now handled by backend

  return (
    <>
      <div className="p-6 space-y-6" data-dashboard="true">
        {/* Example Data Banner - show when user has no assigned brand and viewing demo data */}
        {showDemoBanner && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <p className="text-sm text-blue-700">
                <span className="font-medium">Demo Mode:</span> You're viewing sample AWS data. Submit an access request to view your brand's analytics.
              </p>
            </div>
          </div>
        )}

        {/* Header with Controls */}
        <div className="space-y-4">
          {/* Title Section */}
          <div className="mb-2">
            <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
            <p className="text-muted-foreground">
              Track brand performance and competitive positioning over time
            </p>
          </div>

          {/* Filters Row + PDF Button */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="flex items-center gap-3 hide-in-print">
              {/* Brand Selector */}
              <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                <SelectTrigger className="w-48">
                  <Target className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  {availableBrands.map((brand) => (
                    <SelectItem key={brand} value={brand}>
                      {brand.toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Topic Filter */}
              <Select value={selectedTopic} onValueChange={async (topic) => {
                setSelectedTopic(topic);
                // Reload dashboard data with new topic filter
                if (selectedBrand) {
                  // Small delay to ensure state is updated
                  setTimeout(() => {
                    loadDashboardData();
                  }, 100);
                }
              }}>
                <SelectTrigger className="w-40">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All topics" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All topics</SelectItem>
                  {availableTopics.filter(topic => topic !== 'all').map((topic) => (
                    <SelectItem key={topic} value={topic}>
                      {topic.charAt(0).toUpperCase() + topic.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Persona Filter */}
              <Select value={selectedPersona} onValueChange={async (persona) => {
                setSelectedPersona(persona);
                // Reload dashboard data with new persona filter
                if (selectedBrand) {
                  // Small delay to ensure state is updated
                  setTimeout(() => {
                    loadDashboardData();
                  }, 100);
                }
              }}>
                <SelectTrigger className="w-40">
                  <Users className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All personas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All personas</SelectItem>
                  {availablePersonas.map((persona) => (
                    <SelectItem key={persona} value={persona}>
                      {persona.charAt(0).toUpperCase() + persona.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Time Range Selector */}
              <Select value={selectedDays.toString()} onValueChange={(value) => setSelectedDays(parseInt(value))}>
                <SelectTrigger className="w-32">
                  <Calendar className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 days</SelectItem>
                  <SelectItem value="30">30 days</SelectItem>
                  <SelectItem value="90">90 days</SelectItem>
                  <SelectItem value="180">6 months</SelectItem>
                </SelectContent>
              </Select>

              {/* Refresh Button */}
              <Button
                onClick={refreshAll}
                variant="outline"
                size="sm"
                disabled={refreshing}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            <div className="flex items-center hide-in-print mt-2 md:mt-0">
              <Button
                onClick={handlePDFDownload}
                disabled={!selectedBrand || !dashboardData || pdfLoading}
                size="sm"
                className="aws-button flex items-center gap-2"
              >
                <Download className={`h-4 w-4 ${pdfLoading ? 'animate-spin' : ''}`} />
                {pdfLoading ? 'Generating PDF...' : 'Generate PDF Report'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {dashboardData && (
        <>
          {/* Score Average Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Overall Score */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Score</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round(dashboardData.quick_stats.average_score || 0)}</div>
                <p className="text-xs text-muted-foreground">Average overall score</p>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary mt-2">
                  <div 
                    className="h-full transition-all rounded-full"
                    style={{ 
                      width: `${Math.round(dashboardData.quick_stats.average_score || 0)}%`,
                      backgroundColor: '#1E3953'
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sentiment Score */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sentiment Score</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {dashboardData.time_series.length > 0 ? (
                  <>
                    <div className="text-2xl font-bold">
                      {Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.sentiment_score, 0) / dashboardData.time_series.length)}
                    </div>
                    <p className="text-xs text-muted-foreground">Average sentiment</p>
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary mt-2">
                      <div 
                        className="h-full transition-all rounded-full"
                        style={{ 
                          width: `${Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.sentiment_score, 0) / dashboardData.time_series.length)}%`,
                          backgroundColor: '#E76F51'
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-2xl font-bold">--</div>
                    <p className="text-xs text-muted-foreground">No data</p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Visibility Score */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Visibility Score</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {dashboardData.time_series.length > 0 ? (
                  <>
                    <div className="text-2xl font-bold">
                      {Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.visibility_score, 0) / dashboardData.time_series.length)}
                    </div>
                    <p className="text-xs text-muted-foreground">Average visibility</p>
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary mt-2">
                      <div 
                        className="h-full transition-all rounded-full"
                        style={{ 
                          width: `${Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.visibility_score, 0) / dashboardData.time_series.length)}%`,
                          backgroundColor: '#F4A261'
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-2xl font-bold">--</div>
                    <p className="text-xs text-muted-foreground">No data</p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Crawlability Score */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Website Crawlability</CardTitle>
                <LineChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {dashboardData.time_series.length > 0 ? (
                  <>
                    <div className="text-2xl font-bold">
                      {Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.crawlability_score, 0) / dashboardData.time_series.length)}
                    </div>
                    <p className="text-xs text-muted-foreground">Average crawlability</p>
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary mt-2">
                      <div 
                        className="h-full transition-all rounded-full"
                        style={{ 
                          width: `${Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.crawlability_score, 0) / dashboardData.time_series.length)}%`,
                          backgroundColor: '#B4699D'
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-2xl font-bold">--</div>
                    <p className="text-xs text-muted-foreground">No data</p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {/* Score Trends Over Time - Line Chart */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Score Trends Over Time</CardTitle>
                    <CardDescription>
                      Track performance metrics over time
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {(() => {
                  if (!dashboardData) {
                    return (
                      <EmptyState
                        title="No data loaded"
                        description="Dashboard data is not available"
                      />
                    );
                  }
                  
                  if (!dashboardData.time_series || dashboardData.time_series.length === 0) {
                    return (
                      <EmptyState
                        title="No trend data"
                        description="No time series data available for the selected period"
                      />
                    );
                  }
                  
                  // Transform data for chart
                  const chartData = dashboardData.time_series.map(point => ({
                    ...point,
                    date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    overall_score: Math.round(point.overall_score),
                    sentiment_score: Math.round(point.sentiment_score),
                    visibility_score: Math.round(point.visibility_score),
                    crawlability_score: Math.round(point.crawlability_score)
                  }));
                  
                  const seriesMeta = [
                    { key: 'overall_score', label: 'Overall', color: '#1E3953' },
                    { key: 'sentiment_score', label: 'Sentiment', color: '#E76F51' },
                    { key: 'visibility_score', label: 'Visibility', color: '#F4A261' },
                    { key: 'crawlability_score', label: 'Crawlability', color: '#B4699D' }
                  ] as const;
                  const toggleSeries = (key: keyof typeof visibleSeries) => {
                    // Prevent turning off the last visible series
                    const currentlyOn = Object.entries(visibleSeries).filter(([, v]) => v).map(([k]) => k as keyof typeof visibleSeries);
                    if (currentlyOn.length === 1 && currentlyOn[0] === key) {
                      return;
                    }
                    setVisibleSeries(prev => ({ ...prev, [key]: !prev[key] }));
                  };
                  const resetSeries = () => {
                    setVisibleSeries({
                      overall_score: true,
                      sentiment_score: true,
                      visibility_score: true,
                      crawlability_score: true,
                    });
                  };
                  
                  return (
                    <div className="w-full overflow-x-auto text-center flex flex-col gap-3 justify-center print:text-center">
                      <div className="flex flex-wrap items-center justify-center gap-2 hide-in-print">
                        {seriesMeta.map(s => (
                          <button
                            key={s.key}
                            type="button"
                            onClick={() => toggleSeries(s.key)}
                            className={`px-2.5 py-1.5 text-xs rounded border transition-colors flex items-center gap-2 ${visibleSeries[s.key] ? 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50' : 'bg-gray-100 border-gray-200 text-gray-400 hover:bg-gray-100'}`}
                            aria-pressed={visibleSeries[s.key]}
                            title={`Toggle ${s.label}`}
                          >
                            <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: s.color }} />
                            <span>{s.label}</span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={resetSeries}
                          className="px-2.5 py-1.5 text-xs rounded border border-gray-300 bg-white text-gray-800 hover:bg-gray-50"
                          title="Reset all"
                        >
                          Reset
                        </button>
                      </div>
                      <ResponsiveContainer width="100%" height={400}>
                        <RechartsLineChart
                          data={chartData}
                          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis dataKey="date" />
                          <YAxis domain={['dataMin - 5', 'dataMax + 5']} />
                          <Tooltip />
                          {visibleSeries.overall_score && (
                            <Line type="monotone" dataKey="overall_score" stroke="#1E3953" strokeWidth={3} name="Overall Score" dot={{ fill: '#1E3953', strokeWidth: 2, r: 4 }} />
                          )}
                          {visibleSeries.sentiment_score && (
                            <Line type="monotone" dataKey="sentiment_score" stroke="#E76F51" strokeWidth={3} name="Sentiment Score" dot={{ fill: '#E76F51', strokeWidth: 2, r: 4 }} />
                          )}
                          {visibleSeries.visibility_score && (
                            <Line type="monotone" dataKey="visibility_score" stroke="#F4A261" strokeWidth={3} name="Visibility Score" dot={{ fill: '#F4A261', strokeWidth: 2, r: 4 }} />
                          )}
                          {visibleSeries.crawlability_score && (
                            <Line type="monotone" dataKey="crawlability_score" stroke="#B4699D" strokeWidth={3} name="Crawlability Score" dot={{ fill: '#B4699D', strokeWidth: 2, r: 4 }} />
                          )}
                        </RechartsLineChart>
                      </ResponsiveContainer>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>

            {/* Brand Performance Comparison - Full Width Row */}
            <Card>
              <CardHeader>
                <CardTitle>Competitive Performance Comparison</CardTitle>
                <CardDescription>
                  Compare {selectedBrand.toUpperCase()} against its key competitors
                </CardDescription>
              </CardHeader>
              <CardContent>
                {(() => {
                  return competitiveData?.competitive_matrix?.matrix_data && competitiveData.competitive_matrix.matrix_data.length > 0;
                })() ? (
                  <div className="space-y-4 w-full text-center flex justify-center print:text-center">
                    {(() => {
                      // Normalize brand names to group similar brands together
                      const normalizeBrandName = (brandName: string): string => {
                        const name = brandName.trim().toLowerCase();
                        
                        // Normalize Microsoft variations
                        if (name.includes('microsoft azure') || name.includes('microsoft') && name.includes('azure')) {
                          return 'microsoft azure';
                        }
                        
                        // Normalize Google Cloud variations
                        if (name.includes('google cloud') || name.includes('google')) {
                          return 'google cloud';
                        }
                        
                        // Normalize IBM Cloud variations
                        if (name.includes('ibm cloud') || name.includes('ibm') && name.includes('cloud')) {
                          return 'ibm cloud';
                        }
                        
                        // Normalize AWS variations
                        if (name.includes('amazon web services') || name === 'aws') {
                          return 'aws';
                        }
                        
                        return name;
                      };

                      // Use all brands from matrix data without industry filtering
                      const competitorData = competitiveData?.competitive_matrix?.matrix_data || [];

                      // If no competitors found, don't show the chart
                      if (competitorData.length === 0) {
                        return (
                          <EmptyState
                            title="No competitors found"
                            description={`No competitive data available for ${selectedBrand}. Try analyzing more brands to see competitive insights.`}
                          />
                        );
                      }

                      // Deduplicate brands by grouping and aggregating data
                      const brandMap = new Map<string, {
                        brand_name: string;
                        overall_score: number;
                        sentiment_score: number;
                        report_count: number;
                        count: number;
                      }>();

                      competitorData.forEach(brand => {
                        // Use normalized brand name as key for better deduplication
                        const key = normalizeBrandName(brand.brand_name);
                        if (brandMap.has(key)) {
                          const existing = brandMap.get(key)!;
                          // Average the scores and sum the report counts
                          existing.overall_score = (existing.overall_score * existing.count + brand.overall_score) / (existing.count + 1);
                          existing.sentiment_score = (existing.sentiment_score * existing.count + brand.sentiment_score) / (existing.count + 1);
                          existing.report_count += brand.report_count;
                          existing.count += 1;
                        } else {
                          brandMap.set(key, {
                            brand_name: key, // Use normalized name
                            overall_score: brand.overall_score,
                            sentiment_score: brand.sentiment_score,
                            report_count: brand.report_count,
                            count: 1
                          });
                        }
                      });

                      // Convert to chart data
                      const selectedBrandNormalized = normalizeBrandName(selectedBrand);
                      const chartData = Array.from(brandMap.values())
                        .sort((a, b) => b.overall_score - a.overall_score)
                        .slice(0, 8)
                        .map(brand => ({
                          name: (brand.brand_name.length > 10 ? brand.brand_name.substring(0, 10) + '...' : brand.brand_name).toUpperCase(),
                          fullName: brand.brand_name.toUpperCase(),
                          overall_score: Math.round(brand.overall_score || 0),
                          sentiment_score: Math.round(brand.sentiment_score || 0),
                          reports: brand.report_count || 0,
                          isSelected: normalizeBrandName(brand.brand_name) === selectedBrandNormalized
                        }));

                      return (
                        <div className="w-full overflow-x-auto text-center flex justify-center print:text-center">
                          <BarChart 
                            width={900}
                            height={400}
                            data={chartData}
                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                              dataKey="name" 
                            />
                            <YAxis domain={[0, 100]} />
                            <Tooltip 
                              formatter={(value, name) => [value, name === 'overall_score' ? 'Overall Score' : name]}
                              labelFormatter={(label) => {
                                const matchedBrand = chartData.find(d => d.name === label);
                                return matchedBrand ? `${matchedBrand.fullName} (${matchedBrand.reports} reports)` : label;
                              }}
                            />
                            <Bar 
                              dataKey="overall_score" 
                              name="Overall Score"
                            >
                              {chartData.map((entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={entry.isSelected ? '#F4A261' : '#595475'}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <EmptyState
                    title="No competitive data"
                    description="No other brands found for comparison. Analyze more brands to see competitive insights."
                  />
                )}
              </CardContent>
            </Card>

            {/* Secondary Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Performance Radar */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance Radar</CardTitle>
                  <CardDescription>
                    Overall performance metrics visualization
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {dashboardData.time_series && dashboardData.time_series.length > 0 ? (
                    <div className="flex justify-center">
                      <RadarChart 
                        width={350}
                        height={450}
                        data={generateRadarData()} 
                        margin={{ top: 60, right: 60, bottom: 60, left: 60 }}
                        outerRadius={120}
                      >
                        <PolarGrid />
                        <PolarAngleAxis 
                          dataKey="subject" 
                          tick={{ fontSize: 11, textAnchor: 'middle', dy: 4 }}
                          tickFormatter={(value) => value}
                          tickSize={25}
                          axisLineType="polygon"
                        />
                        <PolarRadiusAxis angle={0} domain={[0, 100]} tickCount={6} />
                        <Radar name="Score" dataKey="score" stroke="#595475" fill="#595475" fillOpacity={0.3} strokeWidth={2} />
                        <Tooltip />
                      </RadarChart>
                    </div>
                  ) : (
                    <EmptyState
                      title="No radar data"
                      description="No performance data available"
                    />
                  )}
                </CardContent>
              </Card>

              {/* Top Keywords */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Keywords</CardTitle>
                  <CardDescription>
                    Most frequently mentioned keywords for {selectedBrand}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 pb-4">
                  {/* Keywords List Style */}
                  {(() => {
                    const apiKeywords = dashboardData.quick_stats?.top_keywords || [];
                    if (apiKeywords.length > 0) {
                      return (
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                          {apiKeywords.slice(0, 10).map((keyword, idx) => (
                            <div key={keyword.keyword + idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="font-medium">{keyword.keyword}</span>
                              <span className="text-sm text-muted-foreground">({keyword.count})</span>
                            </div>
                          ))}
                        </div>
                      );
                    } else {
                      return (
                        <div className="text-xs text-muted-foreground">No keywords found for the selected period</div>
                      );
                    }
                  })()}
                </CardContent>
              </Card>

              {/* Tone Analysis - Brand Report Style */}
              <Card className="h-fit">
                <CardHeader className="pb-2">
                  <CardTitle>Tone Indicators</CardTitle>
                  <CardDescription className="text-xs">
                    Tone characteristics for {selectedBrand}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 pb-4">
                  {/* Tone Indicators List Style */}
                  {(() => {
                    // Use tone indicators from API if available, otherwise generate contextual ones
                    const apiToneIndicators = dashboardData.quick_stats?.tone_indicators || [];
                    let tones: string[] = [];
                    if (apiToneIndicators.length > 0) {
                      tones = apiToneIndicators.slice(0, 5);
                    } else {
                      // Fallback to generated tone indicators
                      if (dashboardData.quick_stats?.dominant_tone) {
                        tones.push(dashboardData.quick_stats.dominant_tone);
                      }
                      const avgSentiment = dashboardData.time_series.length > 0 ? 
                        Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.sentiment_score, 0) / dashboardData.time_series.length) : 0;
                      if (avgSentiment >= 80) tones.push('Professional');
                      if (avgSentiment >= 70) tones.push('Reliable');
                      if (dashboardData.quick_stats?.score_trend === 'improving') tones.push('Innovative');
                      if (avgSentiment >= 60) tones.push('Customer-focused');
                      if ((dashboardData.quick_stats?.average_score || 0) >= 75) tones.push('Quality-driven');
                      tones = Array.from(new Set(tones)).slice(0, 5);
                    }
                    return (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {tones.length > 0 ? tones.map((tone, idx) => (
                          <div key={tone + idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="font-medium capitalize">{tone}</span>
                          </div>
                        )) : (
                          <div className="text-xs text-muted-foreground">No tone data available for the selected period</div>
                        )}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recommendations Section */}
          <div className="mt-8">
            <Card className="aws-static-card">
              <CardHeader>
                <CardTitle>Improve AI Visibility</CardTitle>
                <CardDescription>
                  Tailored suggestions to enhance your brand&apos;s presence in
                  AI search results.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-start text-gray-700">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-1 shrink-0" />
                    <span>
                      <strong>Optimize content for AI readability:</strong>{" "}
                      Ensure your website content is structured and semantically
                      rich for better AI comprehension.
                    </span>
                  </li>
                  <li className="flex items-start text-gray-700">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-1 shrink-0" />
                    <span>
                      <strong>Monitor new AI platforms:</strong> Regularly check
                      emerging AI tools like ChatGPT, Gemini, and Perplexity for brand mentions and adjust strategy.
                    </span>
                  </li>
                </ul>
                <Button variant="default" className="aws-button mt-6" asChild>
                  <Link href="/about">
                    Contact Us <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
