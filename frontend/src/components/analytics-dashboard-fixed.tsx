"use client";

import { useState, useEffect } from "react";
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
} from "lucide-react";
import { apiClient, DashboardAnalyticsResponse, CompetitiveMatrixResponse, CompetitiveAnalysisResponse } from "@/lib/api-client";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Tooltip, ResponsiveContainer, LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, Cell } from 'recharts';

interface AnalyticsDashboardProps {
  userId: string;
  defaultBrand?: string;
}

export default function AnalyticsDashboard({ userId, defaultBrand }: AnalyticsDashboardProps) {
  const [selectedBrand, setSelectedBrand] = useState(defaultBrand || "");
  const [selectedDays, setSelectedDays] = useState(30);
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedPersona, setSelectedPersona] = useState("all");
  const [dashboardData, setDashboardData] = useState<DashboardAnalyticsResponse | null>(null);
  const [competitiveData, setCompetitiveData] = useState<CompetitiveAnalysisResponse | null>(null);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [availableTopics, setAvailableTopics] = useState<string[]>([]);
  const [availablePersonas, setAvailablePersonas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState({
    overall: true,
    sentiment: true,
    visibility: true,
    crawlability: true
  });

  const handleDownloadPDF = async () => {
    if (!selectedBrand || !dashboardData) return;

    try {
      setRefreshing(true);
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;

      const pdfResponse = await apiClient.generatePDFReport(selectedBrand, year, month);
      alert(pdfResponse.message || 'PDF generation initiated. You will receive an email when ready.');
    } catch (err) {
      alert('Failed to generate PDF report');
    } finally {
      setRefreshing(false);
    }
  };

  // Load available brands on mount
  useEffect(() => {
    loadAvailableBrands();
    loadAvailableTopics();
    loadAvailablePersonas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Load dashboard data when brand or timeframe changes
  useEffect(() => {
    if (selectedBrand) {
      loadDashboardData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrand, selectedDays, selectedTopic, selectedPersona, userId]);

  // Load competitive data when timeframe changes
  useEffect(() => {
    loadCompetitiveData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDays, selectedTopic, userId]);

  const loadAvailableBrands = async () => {
    try {
      const response = await apiClient.getUserAnalyzedBrands(userId);
      if (response.success && response.brands.length > 0) {
        setAvailableBrands(response.brands);
        if (!selectedBrand && response.brands.length > 0) {
          setSelectedBrand(response.brands[0]);
        }
      }
    } catch (err) {
      setError("Failed to load brands");
    }
  };

  const loadAvailableTopics = async () => {
    try {
      const response = await apiClient.getAvailableTopics(userId);
      if (response.success && response.topics.length > 0) {
        setAvailableTopics(response.topics);
      }
    } catch (err) {
      // Failed to load topics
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
    if (!selectedBrand) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiClient.getDashboardAnalytics(selectedBrand, userId, selectedDays);
      if (response.success) {
        setDashboardData(response);
      } else {
        setError("Failed to load dashboard data");
      }
    } catch (err) {
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const loadCompetitiveData = async () => {
    try {
      const topicFilter = selectedTopic === "all" ? undefined : selectedTopic;
      const response = await apiClient.getBrandCompetitiveAnalysis(selectedBrand, userId, topicFilter, undefined, selectedDays);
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
      loadAvailableTopics(),
      loadAvailablePersonas(),
    ]);
    setRefreshing(false);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'declining':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving':
        return 'text-green-600 bg-green-50';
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
      { subject: 'Overall Score', score: Math.round(latestData.overall_score) },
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
    <div className="p-6 space-y-6">
      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Track brand performance and competitive positioning over time
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* PDF Download Button */}
          <Button
            onClick={handleDownloadPDF}
            variant="outline"
            size="sm"
            disabled={refreshing || !selectedBrand || !dashboardData}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>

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

          {/* Brand Selector */}
          <Select value={selectedBrand} onValueChange={setSelectedBrand}>
            <SelectTrigger className="w-48">
              <Target className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Select brand" />
            </SelectTrigger>
            <SelectContent>
              {availableBrands.map((brand) => (
                <SelectItem key={brand} value={brand}>
                  {brand}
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
                  {topic}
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
                  {persona}
                </SelectItem>
              ))}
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
                <div className="text-2xl font-bold">{Math.round(dashboardData.quick_stats.average_score)}</div>
                <div className="flex items-center mt-1">
                  {getTrendIcon(dashboardData.quick_stats.score_trend)}
                  <span className={`text-xs ml-1 px-2 py-1 rounded ${getTrendColor(dashboardData.quick_stats.score_trend)}`}>
                    {dashboardData.quick_stats.score_trend}
                  </span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary mt-2">
                  <div 
                    className="h-full transition-all rounded-full"
                    style={{ 
                      width: `${Math.round(dashboardData.quick_stats.average_score)}%`,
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
                <CardTitle>Score Trends Over Time</CardTitle>
                <CardDescription>
                  Track performance metrics - click buttons to toggle specific metrics and see clearer trends
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dashboardData.time_series.length > 0 ? (
                  <div className="space-y-4">
                    {/* Metric Toggle Buttons */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Button
                        variant={selectedMetrics.overall ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleMetric('overall')}
                        className={selectedMetrics.overall ? "bg-blue-500 hover:bg-blue-600" : "text-blue-600 border-blue-200 hover:bg-blue-50"}
                      >
                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                        Overall Score
                      </Button>
                      <Button
                        variant={selectedMetrics.sentiment ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleMetric('sentiment')}
                        className={selectedMetrics.sentiment ? "bg-green-500 hover:bg-green-600" : "text-green-600 border-green-200 hover:bg-green-50"}
                      >
                        <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                        Sentiment
                      </Button>
                      <Button
                        variant={selectedMetrics.visibility ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleMetric('visibility')}
                        className={selectedMetrics.visibility ? "bg-orange-500 hover:bg-orange-600" : "text-orange-600 border-orange-200 hover:bg-orange-50"}
                      >
                        <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                        Visibility
                      </Button>
                      <Button
                        variant={selectedMetrics.crawlability ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleMetric('crawlability')}
                        className={selectedMetrics.crawlability ? "bg-purple-500 hover:bg-purple-600" : "text-purple-600 border-purple-200 hover:bg-purple-50"}
                      >
                        <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                        Crawlability
                      </Button>
                    </div>
                    
                    <ResponsiveContainer width="100%" height={400}>
                      <RechartsLineChart
                        data={dashboardData.time_series.map(point => ({
                          ...point,
                          date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                          overall_score: Math.round(point.overall_score),
                          sentiment_score: Math.round(point.sentiment_score),
                          visibility_score: Math.round(point.visibility_score),
                          crawlability_score: Math.round(point.crawlability_score)
                        }))}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        {selectedMetrics.overall && <Line type="monotone" dataKey="overall_score" stroke="#1E3953" strokeWidth={3} name="Overall Score" />}
                        {selectedMetrics.sentiment && <Line type="monotone" dataKey="sentiment_score" stroke="#E76F51" strokeWidth={3} name="Sentiment Score" />}
                        {selectedMetrics.visibility && <Line type="monotone" dataKey="visibility_score" stroke="#F4A261" strokeWidth={3} name="Visibility Score" />}
                        {selectedMetrics.crawlability && <Line type="monotone" dataKey="crawlability_score" stroke="#B4699D" strokeWidth={3} name="Crawlability Score" />}
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyState
                    title="No trend data"
                    description="No time series data available for the selected period"
                  />
                )}
              </CardContent>
            </Card>

            {/* Brand Performance Comparison - Brand-Centric View */}
            <Card>
              <CardHeader>
                <CardTitle>Competitive Analysis for {selectedBrand}</CardTitle>
                <CardDescription>
                  {competitiveData?.competitive_analysis.main_brand_data ? 
                    `Performance vs ${competitiveData.competitive_analysis.total_competitors} competitors` :
                    'No competitive data available'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {competitiveData?.competitive_analysis.main_brand_data && competitiveData.competitive_analysis.competitors.length > 0 ? (
                  <div className="space-y-4">
                    {/* Summary section */}
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                      <span>
                        {selectedBrand} vs {competitiveData.competitive_analysis.total_competitors} competitors
                      </span>
                      <span className="text-xs">
                        Sorted by threat score (highest first)
                      </span>
                    </div>
                    
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart 
                        data={competitiveData.competitive_analysis.competitors.slice(0, 10).map(comp => ({
                          name: comp.name,
                          score: comp.is_main_brand ? (competitiveData.competitive_analysis.main_brand_data?.overall_score || 0) : comp.estimated_performance,
                          type: comp.is_main_brand ? 'main_brand' : 'competitor',
                          threat_score: comp.threat_score,
                          mention_count: comp.mention_count,
                          market_share: comp.market_share_estimate,
                          reports: comp.is_main_brand ? (competitiveData.competitive_analysis.main_brand_data?.total_reports || 0) : 0
                        }))}
                        margin={{ left: 20, right: 20, top: 20, bottom: 80 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="name" 
                          angle={-45}
                          textAnchor="end"
                          height={100}
                          interval={0}
                          tick={{ fontSize: 11 }}
                        />
                        <YAxis domain={[0, 100]} />
                        <Tooltip 
                          formatter={(value, name) => [value, name === 'score' ? 'Performance Score' : name]}
                          labelFormatter={(label) => {
                            const item = competitiveData.competitive_analysis.competitors.find(c => c.name === label);
                            if (item?.is_main_brand) {
                              return `${label} (${competitiveData.competitive_analysis.main_brand_data?.total_reports || 0} reports) - Main Brand`;
                            }
                            return item ? `${label} (${item.mention_count} mentions, ${item.threat_score}% threat)` : label;
                          }}
                        />
                        <Bar 
                          dataKey="score" 
                          fill="#8884d8"
                          name="Performance Score"
                        >
                          {competitiveData.competitive_analysis.competitors.slice(0, 10).map((comp, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={comp.is_main_brand ? '#3b82f6' : '#ef4444'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyState
                    title="No competitive data"
                    description={`No competitors found for ${selectedBrand} in the selected period`}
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
                  {dashboardData.time_series.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={generateRadarData()}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" />
                        <PolarRadiusAxis angle={0} domain={[0, 100]} />
                        <Radar name="Score" dataKey="score" stroke="#595475" fill="#595475" fillOpacity={0.3} />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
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
                  {dashboardData.quick_stats.top_keywords.length > 0 ? (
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

              {/* Tone Analysis - Keywords Style */}
              <Card>
                <CardHeader>
                  <CardTitle>Tone Analysis</CardTitle>
                  <CardDescription>
                    Dominant tone and mood indicators for {selectedBrand}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Dominant Tone */}
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                      <span className="font-medium text-blue-700">Dominant Tone</span>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700 capitalize">
                        {dashboardData.quick_stats.dominant_tone}
                      </Badge>
                    </div>
                    
                    {/* Score Trend */}
                    <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="font-medium">Score Trend</span>
                      <div className="flex items-center gap-1">
                        {getTrendIcon(dashboardData.quick_stats.score_trend)}
                        <Badge variant="outline" className={getTrendColor(dashboardData.quick_stats.score_trend)}>
                          {dashboardData.quick_stats.score_trend}
                        </Badge>
                      </div>
                    </div>
                    
                    {/* Reports Count */}
                    <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="font-medium">Reports Analyzed</span>
                      <Badge variant="outline">{dashboardData.quick_stats.total_reports}</Badge>
                    </div>
                    
                    {/* Analysis Period */}
                    <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="font-medium">Analysis Period</span>
                      <Badge variant="outline">{selectedDays} days</Badge>
                    </div>
                    
                    {/* Average Sentiment */}
                    <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="font-medium">Average Sentiment</span>
                      <Badge variant="outline" className="text-blue-600">
                        {dashboardData.time_series.length > 0 ? 
                          Math.round(dashboardData.time_series.reduce((sum, point) => sum + point.sentiment_score, 0) / dashboardData.time_series.length) : '--'}%
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
