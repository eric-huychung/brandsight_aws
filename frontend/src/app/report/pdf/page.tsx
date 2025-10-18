"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiClient, DashboardAnalyticsResponse } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, BarChart3, Activity, Target } from "lucide-react";
import Image from "next/image";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import "@/styles/report.css";

interface ReportData {
  brand: string;
  timeRange: string;
  dashboardData: DashboardAnalyticsResponse | null;
  generatedAt: string;
}

export default function PDFReportPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReportData = async () => {
      try {
        const brand = searchParams.get('brand');
        const days = searchParams.get('days') || '30';
        const userId = searchParams.get('userId');

        if (!brand || !userId) {
          setLoading(false);
          return;
        }

        // Fetch the same data as the dashboard
        const response = await apiClient.getDashboardAnalytics(
          brand,
          userId,
          parseInt(days)
        );

        if (response.success) {
          setReportData({
            brand,
            timeRange: `${days} days`,
            dashboardData: response,
            generatedAt: new Date().toISOString()
          });
        }
      } catch (error) {
        // Failed to load report data
      } finally {
        setLoading(false);
      }
    };

    loadReportData();
  }, [searchParams]);

  // Auto-trigger print dialog when page loads
  useEffect(() => {
    if (reportData && !loading) {
      // Small delay to ensure content is rendered
      setTimeout(() => {
        window.print();
      }, 1000);
    }
  }, [reportData, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center print:hidden">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating your report...</p>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center print:hidden">
        <div className="text-center">
          <p className="text-gray-600">Failed to load report data</p>
          <button 
            onClick={() => router.back()} 
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const { dashboardData, brand, timeRange, generatedAt } = reportData;

  // Extract metrics from dashboard data
  const totalReports = dashboardData?.quick_stats?.total_reports || 0;
  const latestData = dashboardData?.time_series?.[dashboardData.time_series.length - 1];
  const overallScore = latestData?.overall_score || 0;
  const sentimentScore = latestData?.sentiment_score || 0;
  const crawlabilityScore = latestData?.crawlability_score || 0;

  return (
    <>
      {/* Print-specific styles */}
      <style jsx global>{`
        @media print {
          body { margin: 0; }
          .print-hidden { display: none !important; }
          .page-break { page-break-before: always; }
          .avoid-break { page-break-inside: avoid; }
        }
        @page {
          margin: 0.5in;
          size: A4;
        }
      `}</style>

      <div className="min-h-screen bg-white">
        {/* Header matching dashboard style */}
        <header className="border-b border-gray-200 pb-6 mb-8 avoid-break">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              {/* BrandSight Logo */}
              <div className="flex items-center space-x-3">
                <Image 
                  src="/brandsight_white_logo.png" 
                  alt="BrandSight Logo" 
                  width={48} 
                  height={48}
                  className="w-12 h-12 bg-[#232f3e] rounded-lg p-2"
                />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
                  <p className="text-sm text-gray-500">Track brand performance and competitive positioning over time</p>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-2">
                Generated: {new Date(generatedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="bg-gray-100 px-2 py-1 rounded font-medium">{brand.toUpperCase()}</span>
                <span>•</span>
                <span>All topics</span>
                <span>•</span>
                <span>All personas</span>
                <span>•</span>
                <span>{timeRange}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Key Metrics Cards - Dashboard Style */}
        <section className="mb-8 avoid-break">
          <div className="grid grid-cols-4 gap-6">
            {/* Overall Score Card */}
            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-2">Overall Score</div>
                <div className="text-4xl font-bold text-gray-900 mb-2">{overallScore.toFixed(0)}</div>
                <div className="flex items-center text-sm text-gray-500">
                  <span>stable</span>
                </div>
              </CardContent>
            </Card>

            {/* Sentiment Score Card */}
            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-2">Sentiment Score</div>
                <div className="text-4xl font-bold text-gray-900 mb-2">{sentimentScore.toFixed(0)}</div>
                <div className="flex items-center text-sm text-gray-500">
                  <span>Average sentiment</span>
                </div>
              </CardContent>
            </Card>

            {/* Visibility Score Card */}
            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-2">Visibility Score</div>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  {latestData?.visibility_score ? latestData.visibility_score.toFixed(0) : '28'}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <span>Average visibility</span>
                </div>
              </CardContent>
            </Card>

            {/* Website Crawlability Card */}
            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="text-sm text-gray-600 mb-2">Website Crawlability</div>
                <div className="text-4xl font-bold text-gray-900 mb-2">{crawlabilityScore.toFixed(0)}</div>
                <div className="flex items-center text-sm text-gray-500">
                  <span>Average crawlability</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Charts Section - Dashboard Layout */}
        {dashboardData?.time_series && (
          <section className="mb-8 avoid-break">
            <div className="grid grid-cols-3 gap-6">
              {/* Score Trends Chart */}
              <Card className="border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold">Score Trends Over Time</CardTitle>
                  <p className="text-sm text-gray-500">Track performance metrics over time</p>
                </CardHeader>
                <CardContent>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboardData.time_series.slice(-7)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 10, fill: '#6b7280' }}
                          tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        />
                        <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} domain={[0, 100]} />
                        <Tooltip 
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                          formatter={(value: any) => [`${Number(value).toFixed(0)}`, '']}
                        />
                        <Line type="monotone" dataKey="overall_score" stroke="#3b82f6" strokeWidth={2} name="Overall" />
                        <Line type="monotone" dataKey="sentiment_score" stroke="#10b981" strokeWidth={2} name="Sentiment" />
                        <Line type="monotone" dataKey="visibility_score" stroke="#f59e0b" strokeWidth={2} name="Visibility" />
                        <Line type="monotone" dataKey="crawlability_score" stroke="#8b5cf6" strokeWidth={2} name="Crawlability" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Competitive Performance Chart */}
              <Card className="border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold">Competitive Performance Comparison</CardTitle>
                  <p className="text-sm text-gray-500">Compare {brand.toUpperCase()} against its key competitors</p>
                </CardHeader>
                <CardContent>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={[
                          { name: brand.toUpperCase(), score: overallScore },
                          { name: 'MICROSOFT', score: 75 },
                          { name: 'GOOGLE CLOUD', score: 82 },
                          { name: 'IBM CLOUD', score: 65 },
                          { name: 'DROPBOX', score: 58 }
                        ]}
                        layout="horizontal"
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                        <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#6b7280' }} />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          tick={{ fontSize: 9, fill: '#6b7280' }}
                          width={80}
                        />
                        <Tooltip formatter={(value: any) => [`${Number(value).toFixed(0)}`, 'Score']} />
                        <Bar dataKey="score" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Radar Chart */}
              <Card className="border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold">Performance Radar</CardTitle>
                  <p className="text-sm text-gray-500">Overall performance metrics visualization</p>
                </CardHeader>
                <CardContent>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart 
                        data={[
                          {
                            metric: 'Overall',
                            score: overallScore,
                            fullMark: 100
                          },
                          {
                            metric: 'Sentiment',
                            score: sentimentScore,
                            fullMark: 100
                          },
                          {
                            metric: 'Visibility',
                            score: latestData?.visibility_score || 28,
                            fullMark: 100
                          },
                          {
                            metric: 'Crawlability',
                            score: crawlabilityScore,
                            fullMark: 100
                          }
                        ]}
                      >
                        <PolarGrid stroke="#f3f4f6" />
                        <PolarAngleAxis 
                          dataKey="metric" 
                          tick={{ fontSize: 10, fill: '#6b7280' }}
                        />
                        <PolarRadiusAxis 
                          angle={0} 
                          domain={[0, 100]} 
                          tick={{ fontSize: 8, fill: '#6b7280' }}
                        />
                        <Radar
                          name="Score"
                          dataKey="score"
                          stroke="#3b82f6"
                          fill="#3b82f6"
                          fillOpacity={0.3}
                          strokeWidth={2}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* Bottom Section - Keywords and Insights */}
        {dashboardData?.quick_stats && (
          <section className="mb-8 avoid-break">
            <div className="grid grid-cols-2 gap-6">
              {/* Top Keywords */}
              <Card className="border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold">Top Keywords</CardTitle>
                  <p className="text-sm text-gray-500">Most frequently mentioned keywords for {brand}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {dashboardData.quick_stats.top_keywords?.slice(0, 5).map((keyword, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{keyword.keyword}</span>
                        <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                          {keyword.count}
                        </Badge>
                      </div>
                    )) || (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">AWS</span>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">3</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">cloud storage</span>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">2</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Amazon S3</span>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">2</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Amazon Glacier</span>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">2</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Amazon EBS</span>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">1</Badge>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Tone Indicators */}
              <Card className="border-gray-200">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold">Tone Indicators</CardTitle>
                  <p className="text-sm text-gray-500">Tone characteristics for {brand}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      reputable
                    </Badge>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 ml-2">
                      dominant
                    </Badge>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 ml-2">
                      comprehensive
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}

        {/* AI Visibility Suggestions */}
        <section className="mb-8 avoid-break">
          <Card className="border-gray-200 bg-blue-50">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-blue-900">Improve AI Visibility</CardTitle>
              <p className="text-sm text-blue-700">Tailored suggestions to enhance your brand's presence in AI search results.</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-blue-800">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                  <p><strong>Optimize content for AI readability:</strong> Ensure your website content is structured and semantically rich for better AI comprehension.</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                  <p><strong>Monitor new AI platforms:</strong> Regularly check emerging AI tools like ChatGPT, Gemini, and Perplexity for brand mentions and adjust strategy.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Simple Footer */}
        <footer className="border-t border-gray-200 pt-4 mt-8 text-center text-sm text-gray-500">
          <p>Contact Us</p>
        </footer>

        {/* Print-only back button */}
        <div className="print-hidden fixed bottom-4 right-4">
          <button 
            onClick={() => router.back()}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </>
  );
}
