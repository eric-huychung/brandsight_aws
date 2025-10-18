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
import { Switch } from "@/components/ui/switch";
import UserManagement from './user-management';


interface AdminDashboardProps {
  userId: string;
  defaultBrand?: string;
}

export default function AdminDashboard({ userId, defaultBrand }: AdminDashboardProps) {
  const { getToken } = useAuth();
  
  // Toggle between Analytics Dashboard and User Management
  const [isUserManagementMode, setIsUserManagementMode] = useState(false);
  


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

  // Load available brands on mount
  useEffect(() => {
    loadAvailableBrands();
    loadAvailablePersonas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, getToken]);

  // Load available topics for the selected brand
  useEffect(() => {
    if (selectedBrand) {
      loadAvailableTopics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrand, userId, getToken]);

  // Load dashboard data when brand or timeframe changes
  useEffect(() => {
    if (selectedBrand && !isUserManagementMode) {
      loadDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrand, selectedDays, selectedTopic, selectedPersona, isUserManagementMode]);

  // Load competitive data when timeframe or brand changes
  useEffect(() => {
    if (!isUserManagementMode) {
      loadCompetitiveData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrand, selectedDays, selectedTopic, selectedPersona, isUserManagementMode]);



  const loadAvailableBrands = async () => {
    try {
      // Set auth token before making API calls
      const token = await getToken();
              if (token) {
          apiClient.setAuthToken(token);
        } else {
          throw new Error('Authentication token not available');
        }
      
      const response = await apiClient.getAdminAnalyzedBrands(userId);
      
      if (response.success && response.brands.length > 0) {
        setAvailableBrands(response.brands);
        if (!selectedBrand && response.brands.length > 0) {
          setSelectedBrand(response.brands[0]);
        }
      } else {
        // For users with no analyzed brands, provide AWS as default
        setAvailableBrands(['aws']);
        if (!selectedBrand) {
          setSelectedBrand('aws');
        }
      }
    } catch (err) {
      // Fallback to AWS for non-admin users
      setAvailableBrands(['aws']);
      if (!selectedBrand) {
        setSelectedBrand('aws');
      }
      setError("Using AWS example data");
    }
  };

  const loadAvailableTopics = async () => {
    if (!selectedBrand) return;
    
    try {
      // Set auth token before making API calls
      const token = await getToken();
      if (token) {
        apiClient.setAuthToken(token);
              } else {
          throw new Error('Authentication token not available');
        }
      
      // Get topics specific to the selected brand (ADMIN SERVICE)
      const response = await apiClient.getAdminAvailableTopics(userId, selectedBrand);
      if (response.success && response.topics.length > 0) {
        setAvailableTopics(response.topics);
        // Reset topic filter if current selection is not available for this brand
        if (selectedTopic !== "all" && !response.topics.includes(selectedTopic)) {
          setSelectedTopic("all");
        }
      } else {
        setAvailableTopics([]);
        setSelectedTopic("all");
      }
    } catch (err) {
      setAvailableTopics([]);
      setSelectedTopic("all");
    }
  };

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
    
    setLoading(true);
    setError(null);
    
    try {
      // Set auth token before making API calls
      const token = await getToken();
      if (token) {
        apiClient.setAuthToken(token);
              } else {
          throw new Error('Authentication token not available');
        }
      
      const response = await apiClient.getAdminDashboardAnalytics(
        selectedBrand, 
        userId, 
        selectedDays, 
        selectedTopic === "all" ? undefined : selectedTopic,
        selectedPersona === "all" ? undefined : selectedPersona
      );
      
      if (response.success) {
        // Validate that we actually have data
        if (!response.time_series || response.time_series.length == 0) {
          throw new Error(`Backend returned empty time series data for brand: ${selectedBrand}. This indicates a backend issue that needs to be fixed.`);
        }
        
        setDashboardData(response);
      } else {
        setError("API returned unsuccessful response");
      }
    } catch (err) {
      setError(`Failed to load dashboard data: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const loadCompetitiveData = async () => {
    if (!selectedBrand) {
      return;
    }
    try {
      const token = await getToken();
      if (token) {
        apiClient.setAuthToken(token);
      } else {
        throw new Error('Authentication token not available');
      }
      
      const topicFilter = selectedTopic === "all" ? undefined : selectedTopic;
      const personaFilter = selectedPersona === "all" ? undefined : selectedPersona;
      const response = await apiClient.getAdminCompetitiveMatrix(selectedBrand, userId, topicFilter, personaFilter, selectedDays);

      if (response.success) {
        setCompetitiveData(response);
      }
    } catch (err) {
      // Competitive data error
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
    if (!dashboardData?.time_series || dashboardData.time_series.length === 0) return [];
    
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

  const [visibleSeries, setVisibleSeries] = useState({
    overall_score: true,
    sentiment_score: true,
    visibility_score: true,
    crawlability_score: true,
  });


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

  return (
    <>
      <div className="p-6 space-y-6" data-dashboard="true">
        {/* Mode Toggle Switch */}
        <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg hide-in-print">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Switch
                checked={isUserManagementMode}
                onCheckedChange={setIsUserManagementMode}
              />
              <span className="text-sm font-medium">
                {isUserManagementMode ? 'User Management' : 'Analytics Dashboard'}
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            {isUserManagementMode ? 'Manage users and brand access' : 'View analytics for all brands'}
          </div>
        </div>

        {isUserManagementMode ? (
          <UserManagement userId={userId} />
        ) : (
          /* ANALYTICS DASHBOARD MODE - EXACTLY LIKE ANALYTICS DASHBOARD */
          <div className="space-y-6">
            {/* Header with Controls */}
            <div className="space-y-4">

            {/* Title Section */}
            <div className="mb-2 hide-in-print">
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
            <Select value={selectedTopic} onValueChange={setSelectedTopic}>
              <SelectTrigger className="w-40">
                <BarChart3 className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All topics" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All topics</SelectItem>
                {availableTopics.map((topic) => (
                  <SelectItem key={topic} value={topic}>
                    {topic.charAt(0).toUpperCase() + topic.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Persona Filter */}
            <Select value={selectedPersona} onValueChange={setSelectedPersona}>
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
                <div className="text-2xl font-bold">{Math.round(dashboardData?.quick_stats?.average_score || 0)}</div>
                <p className="text-xs text-muted-foreground">Average overall score</p>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary mt-2">
                  <div 
                    className="h-full transition-all rounded-full"
                    style={{ 
                      width: `${Math.round(dashboardData?.quick_stats?.average_score || 0)}%`,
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
                {dashboardData?.time_series?.length > 0 ? (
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
                {dashboardData?.time_series?.length > 0 ? (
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
                {dashboardData?.time_series?.length > 0 ? (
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
                  
                  if (!dashboardData?.time_series || dashboardData.time_series.length === 0) {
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
                  
                  const allOff = !visibleSeries.overall_score && !visibleSeries.sentiment_score && !visibleSeries.visibility_score && !visibleSeries.crawlability_score;
                  
                  const toggleSeries = (key: keyof typeof visibleSeries) => {
                    // Prevent turning off the last visible series
                    const currentlyOn = Object.entries(visibleSeries).filter(([, v]) => v).map(([k]) => k as keyof typeof visibleSeries);
                    if (currentlyOn.length === 1 && currentlyOn[0] === key) {
                      return; // do nothing to avoid empty chart
                    }
                    setVisibleSeries(prev => ({ ...prev, [key]: !prev[key] }));
                  };
                  
                  const resetSeries = () => {
                    setVisibleSeries({
                      overall_score: true,
                      sentiment_score: true,
                      visibility_score: true,
                      crawlability_score: true
                    });
                  };
                  
                  return (
                      <div className="w-full overflow-x-auto text-center flex flex-col gap-3 print:text-center">
                      {/* Custom Legend - keep in UI, hide in PDF */}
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
                       <div data-chart="score-trends" className="w-full">
                       <ResponsiveContainer width="100%" height={680} className="recharts-responsive-container">
                        <RechartsLineChart
                           data={chartData}
                           margin={{ top: 24, right: 36, left: 24, bottom: 24 }}
                        >
                           <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                           <XAxis dataKey="date" tick={{ fontSize: 20 }} />
                           <YAxis domain={['dataMin - 5', 'dataMax + 5']} tick={{ fontSize: 18 }} />
                           <Tooltip />
                          {visibleSeries.overall_score && (
                             <Line type="monotone" dataKey="overall_score" stroke="#1E3953" strokeWidth={4} name="Overall Score" dot={false} isAnimationActive={false} animationDuration={0} />
                          )}
                          {visibleSeries.sentiment_score && (
                             <Line type="monotone" dataKey="sentiment_score" stroke="#E76F51" strokeWidth={4} name="Sentiment Score" dot={false} isAnimationActive={false} animationDuration={0} />
                          )}
                          {visibleSeries.visibility_score && (
                             <Line type="monotone" dataKey="visibility_score" stroke="#F4A261" strokeWidth={4} name="Visibility Score" dot={false} isAnimationActive={false} animationDuration={0} />
                          )}
                          {visibleSeries.crawlability_score && (
                             <Line type="monotone" dataKey="crawlability_score" stroke="#B469D" strokeWidth={4} name="Crawlability Score" dot={false} isAnimationActive={false} animationDuration={0} />
                          )}
                        </RechartsLineChart>
                        </ResponsiveContainer>
                        </div>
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
                    // FIXED: Use the data directly from the backend without unnecessary processing
                    // The backend already returns only the chosen brand + competitors
                    const matrixData = competitiveData?.competitive_matrix?.matrix_data || [];
                    const mainBrand = competitiveData?.competitive_matrix?.main_brand;

                    if (matrixData.length === 0) {
                      return (
                        <EmptyState
                          title="No competitive data found"
                          description={`No competitive data available for ${selectedBrand}. Try analyzing more brands to see competitive insights.`}
                        />
                      );
                    }

                    // Transform the data for the chart - keep it simple
                    const chartData = matrixData.map(brand => ({
                      name: brand.brand_name.toUpperCase(),
                      fullName: brand.brand_name.toUpperCase(),
                      overall_score: brand.overall_score,
                      sentiment_score: brand.sentiment_score,
                      reports: brand.report_count,
                      isSelected: brand.brand_name.toLowerCase() === selectedBrand.toLowerCase(),
                      isMainBrand: brand.is_main_brand || false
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
                  {dashboardData?.time_series && dashboardData.time_series.length > 0 ? (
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
                <CardContent>
                  {dashboardData?.quick_stats?.top_keywords?.length > 0 ? (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {dashboardData.quick_stats.top_keywords.map((keyword) => (
                        <div key={keyword.keyword} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="font-medium">{keyword.keyword}</span>
                          <Badge variant="outline">{keyword.count}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No keywords"
                      description="No keyword data available for the selected period"
                    />
                  )}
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
                    const apiToneIndicators = dashboardData?.quick_stats?.tone_indicators || [];
                    let tones: string[] = [];
                    if (apiToneIndicators.length > 0) {
                      tones = apiToneIndicators.slice(0, 5);
                    } else {
                      // Fallback to generated tone indicators
                      if (dashboardData?.quick_stats?.dominant_tone) {
                        tones.push(dashboardData.quick_stats.dominant_tone);
                      }
                      const avgSentiment = dashboardData?.time_series?.length > 0 ? 
                        Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.sentiment_score, 0) / dashboardData.time_series.length) : 0;
                      if (avgSentiment >= 80) tones.push('Professional');
                      if (avgSentiment >= 70) tones.push('Reliable');
                      if (dashboardData?.quick_stats?.score_trend === 'improving') tones.push('Innovative');
                      if (avgSentiment >= 60) tones.push('Customer-focused');
                      if (dashboardData?.quick_stats?.average_score >= 75) tones.push('Quality-driven');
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
          <div className="mt-8 hide-in-print">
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
       </div>
         )}
       </div>
       

     </>
   );
 }
 