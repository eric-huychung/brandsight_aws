import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, MessageSquare } from 'lucide-react';

interface DashboardPrintProps {
  brandData: any;
  selectedBrand: any;
  selectedMonth: string;
}

export function DashboardPrint({ brandData, selectedBrand, selectedMonth }: DashboardPrintProps) {
  const brandMentionsData = brandData?.platforms?.map((platform: any) => ({
    platform: platform.platform,
    mentions: platform.mentions,
    sentiment: `${platform.confidence > 0 ? '+' : ''}${platform.confidence}%`,
    trend: platform.confidence > 0 ? "up" : "down",
  })) || [];

  const sentimentBreakdown = brandData?.sentimentBreakdown || {
    positive: 0,
    neutral: 0,
    negative: 0
  };

  const topKeywords = brandData?.keywords || [];
  const crawlabilityScore = brandData?.crawlabilityScore || 0;
  const totalScore = brandData?.totalScore || 0;
  const totalMentions = brandData?.totalMentions || 0;
  const overallSentiment = brandData?.overallSentiment || "Unknown";

  return (
    <div className="print-dashboard bg-white p-6 max-w-4xl mx-auto" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Header */}
      <div className="mb-8 text-center border-b pb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">BrandSight Dashboard Report</h1>
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className={`w-12 h-12 ${selectedBrand.color} rounded-lg flex items-center justify-center`}>
            <span className="text-xl font-semibold text-gray-700">{selectedBrand.name.charAt(0)}</span>
          </div>
          <div className="text-left">
            <h2 className="text-xl font-semibold text-gray-900">{selectedBrand.name}</h2>
            <p className="text-sm text-gray-500">{selectedBrand.industry} • {new Date(selectedMonth + "-01").toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        <p className="text-sm text-gray-500">Generated: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <Card className="border border-gray-200">
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Total Brand Score</div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{totalScore}/100</div>
            <div className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-1 text-green-500" />
              <span className="text-green-500">+5.2% since last month</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-gray-200">
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">AI Mentions (Last 30 Days)</div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{totalMentions.toLocaleString()}</div>
            <div className="flex items-center text-sm">
              <MessageSquare className="w-4 h-4 mr-1 text-blue-500" />
              <span className="text-blue-500">{brandMentionsData.length} platform{brandMentionsData.length !== 1 ? 's' : ''} tracked</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border border-gray-200">
          <CardContent className="p-6">
            <div className="text-sm text-gray-600 mb-1">Overall Sentiment</div>
            <div className="text-4xl font-bold text-gray-900 mb-2">{overallSentiment}</div>
            <div className="flex items-center text-sm">
              <MessageSquare className="w-4 h-4 mr-1 text-blue-500" />
              <span className="text-blue-500">Mostly positive tone</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Brand Mentions by AI Tools */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Brand Mentions by AI Tools</h2>
        <div className="grid grid-cols-2 gap-4">
          {brandMentionsData.map((brand: any, index: number) => (
            <Card key={index} className="border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <span className="text-purple-600 font-semibold">{brand.platform.charAt(0)}</span>
                    </div>
                    <div className="font-semibold text-gray-900">{brand.platform}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">{brand.mentions}</div>
                    <div className="text-xs text-gray-500">Mentions</div>
                  </div>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Sentiment</span>
                  <div className={`flex items-center ${brand.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                    {brand.trend === "up" ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {brand.sentiment}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Sentiment Analysis */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Sentiment Analysis</h2>
        <div className="grid grid-cols-2 gap-6">
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle>Sentiment Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Positive</span>
                  <div className="flex items-center gap-2 w-[70%]">
                    <Progress value={sentimentBreakdown.positive} className="flex-1" />
                    <span className="text-gray-900 font-medium w-12 text-right">{sentimentBreakdown.positive}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Neutral</span>
                  <div className="flex items-center gap-2 w-[70%]">
                    <Progress value={sentimentBreakdown.neutral} className="flex-1" />
                    <span className="text-gray-900 font-medium w-12 text-right">{sentimentBreakdown.neutral}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">Negative</span>
                  <div className="flex items-center gap-2 w-[70%]">
                    <Progress value={sentimentBreakdown.negative} className="flex-1" />
                    <span className="text-gray-900 font-medium w-12 text-right">{sentimentBreakdown.negative}%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle>Website Crawlability</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-5xl font-bold text-gray-900">{crawlabilityScore}/100</div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Last Scan: {new Date().toLocaleDateString()}</p>
                <p className="text-sm text-gray-600">Status: {crawlabilityScore > 70 ? 'Good' : 'Needs Improvement'}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Keywords */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Top Keywords & Topics</h2>
        <Card className="border border-gray-200">
          <CardContent className="p-6">
            {topKeywords.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {topKeywords.slice(0, 15).map((keyword: any, index: number) => (
                  <Badge key={index} className="bg-gray-100 text-gray-800 border-gray-200 px-3 py-1 text-sm">
                    {keyword}
                  </Badge>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No keywords identified yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="border-t pt-6 mt-8 text-center text-sm text-gray-500">
        <p>Generated by BrandSight - AI Brand Monitoring Platform</p>
        <p>Report ID: {Date.now()} | {new Date().toLocaleString()}</p>
      </div>
    </div>
  );
}