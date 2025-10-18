
export interface DashboardData {
  brandName: string;
  selectedMonth: string;
  overallScore: number;
  totalMentions: number;
  sentimentScore: number;
  sentimentBreakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  platforms: Array<{
    platform: string;
    mentions: number;
    sentiment: string;
    confidence: number;
  }>;
  keywords: string[];
  crawlabilityScore: number;
}

/**
 * Generate a professional single-page PDF report from dashboard data
 * Features: Executive summary, AI platform mentions, sentiment analysis, competitor chart, keywords
 */
export function generateDashboardPDF(data: DashboardData): void {
  // Create a compact print layout
  const printContainer = document.createElement('div');
  printContainer.innerHTML = createCompactPrintHTML(data);
  
  // Apply compact print styles
  const printStyles = document.createElement('style');
  printStyles.textContent = `
    @media print {
      * {
        -webkit-print-color-adjust: exact !important;
        color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      
      @page {
        margin: 0.4in 0.8in;
        size: A4;
      }
      
      body {
        font-family: system-ui, -apple-system, sans-serif !important;
        background: white !important;
        color: black !important;
        font-size: 11px !important;
        line-height: 1.3 !important;
      }
      
      /* Hide everything except our print content */
      body > *:not(.print-content) {
        display: none !important;
      }
      
      .print-content {
        display: block !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 0 20px !important;
        height: 100vh !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
      }
      
      /* Compact header */
      .print-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 30px;
        margin-bottom: 35px;
        padding-bottom: 25px;
        border-bottom: 2px solid #e5e7eb;
      }
      
      .print-title {
        font-size: 20px;
        font-weight: bold;
        color: #111827;
        margin-bottom: 2px;
      }
      
      .print-subtitle {
        font-size: 12px;
        color: #6b7280;
        margin-bottom: 2px;
      }
      
      .header-left {
        text-align: left;
      }
      
      .header-right {
        text-align: right;
      }
      
      /* Compact grid layouts */
      .compact-grid-3 {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 18px;
        margin-bottom: 30px;
      }
      
      .compact-grid-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 30px;
        margin-bottom: 30px;
      }
      
      .compact-grid-4 {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1fr;
        gap: 12px;
        margin-bottom: 30px;
      }
      

      
      .main-content {
        flex: 1;
        display: flex;
        flex-direction: column;
      }
      
      /* Compact cards */
      .compact-card {
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        padding: 10px;
        background: white;
      }
      
      .compact-metric-card {
        text-align: center;
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        padding: 12px 8px;
        background: white;
      }
      
      .compact-metric-label {
        font-size: 9px;
        color: #6b7280;
        margin-bottom: 4px;
        font-weight: 500;
      }
      
      .compact-metric-value {
        font-size: 20px;
        font-weight: bold;
        color: #111827;
        margin-bottom: 2px;
        line-height: 1.1;
      }
      
      .compact-metric-subtitle {
        font-size: 8px;
        color: #3b82f6;
      }
      
      /* Section titles */
      .compact-section-title {
        font-size: 13px;
        font-weight: bold;
        color: #111827;
        margin-bottom: 12px;
        margin-top: 15px;
      }
      
      /* Platform cards */
      .compact-platform-card {
        border: 1px solid #e5e7eb;
        border-radius: 4px;
        padding: 8px;
        background: white;
      }
      
      .compact-platform-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;
      }
      
      .compact-platform-name {
        font-weight: 600;
        font-size: 10px;
        color: #111827;
      }
      
      .compact-platform-mentions {
        font-size: 14px;
        font-weight: bold;
        color: #111827;
      }
      
      .compact-platform-sentiment {
        font-size: 9px;
        display: flex;
        justify-content: space-between;
      }
      
      /* Sentiment bars */
      .compact-sentiment-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 6px;
        font-size: 9px;
      }
      
      .compact-sentiment-bar {
        width: 60px;
        height: 6px;
        background: #f3f4f6;
        border-radius: 3px;
        margin: 0 6px;
        position: relative;
      }
      
      .compact-sentiment-fill {
        height: 100%;
        border-radius: 3px;
      }
      
      /* Colors */
      .positive { background: #10b981 !important; }
      .neutral { background: #eab308 !important; }
      .negative { background: #ef4444 !important; }
      
      .text-positive { color: #10b981 !important; }
      .text-neutral { color: #eab308 !important; }
      .text-negative { color: #ef4444 !important; }
      
      /* Keywords with colors */
      .compact-keyword-tag {
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 8px;
        display: inline-block;
        margin: 1px;
        font-weight: 500;
      }
      
      .keyword-primary { background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; }
      .keyword-secondary { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
      .keyword-accent { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
      .keyword-neutral { background: #f3f4f6; color: #374151; border: 1px solid #d1d5db; }
      
      .compact-tone-tag {
        background: #dbeafe;
        color: #1d4ed8;
        padding: 2px 6px;
        border-radius: 3px;
        font-size: 8px;
        display: inline-block;
        margin: 1px;
      }
      
      /* Crawlability */
      .compact-crawlability {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        padding: 12px;
        background: white;
      }
      
      .compact-crawlability-score {
        font-size: 28px;
        font-weight: bold;
        color: #111827;
      }
      
      .compact-crawlability-info {
        text-align: right;
        font-size: 9px;
        color: #6b7280;
      }
      
      /* Footer - fixed at bottom */
      .compact-footer {
        position: fixed;
        bottom: 0.4in;
        left: 0.8in;
        right: 0.8in;
        padding-top: 15px;
        border-top: 1px solid #e5e7eb;
        text-align: center;
        font-size: 9px;
        color: #6b7280;
        background: white;
      }
      
      /* Brand logo area */
      .brand-logo-area {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      
      .brand-logo {
        width: 32px;
        height: 32px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 14px;
      }
      
      /* Competitor chart - 20% taller, same width as other sections */
      .compact-chart {
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 30px;
        background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
        text-align: center;
        margin-bottom: 30px;
        height: 216px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 100%;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
      
      .chart-placeholder {
        font-size: 60px;
        margin-bottom: 20px;
      }
      
      .chart-legend {
        display: flex;
        justify-content: center;
        gap: 25px;
        margin-top: 15px;
        font-size: 11px;
      }
      
      .legend-item {
        display: flex;
        align-items: center;
        gap: 3px;
      }
      
      .legend-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }
    }
  `;
  
  // Add print styles to document
  document.head.appendChild(printStyles);
  
  // Add print content to body
  printContainer.className = 'print-content';
  printContainer.style.display = 'none';
  document.body.appendChild(printContainer);
  
  // Trigger print
  window.print();
  
  // Clean up after print
  setTimeout(() => {
    document.head.removeChild(printStyles);
    document.body.removeChild(printContainer);
  }, 1000);
}

function createCompactPrintHTML(data: DashboardData): string {
  return `
    <div>
      <!-- Professional Header with Logo -->
      <div class="print-header">
        <div class="header-left">
          <div class="brand-logo-area">
            <div class="brand-logo">BS</div>
            <div>
              <div class="print-title">BrandSight Dashboard Report</div>
              <div class="print-subtitle">${data.brandName} • ${new Date(data.selectedMonth + "-01").toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
            </div>
          </div>
        </div>
        <div class="header-right">
          <div style="font-size: 9px; color: #6b7280;">Generated: ${new Date().toLocaleDateString()}</div>
        </div>
      </div>

      <div class="main-content">

      <!-- Executive Summary (Compact) -->
      <div class="compact-grid-3">
        <div class="compact-metric-card">
          <div class="compact-metric-label">Brand Score</div>
          <div class="compact-metric-value">${data.overallScore}/100</div>
          <div class="compact-metric-subtitle">Updated</div>
        </div>
        <div class="compact-metric-card">
          <div class="compact-metric-label">AI Mentions</div>
          <div class="compact-metric-value">${data.totalMentions.toLocaleString()}</div>
          <div class="compact-metric-subtitle">${data.platforms.length} platforms</div>
        </div>
        <div class="compact-metric-card">
          <div class="compact-metric-label">Sentiment</div>
          <div class="compact-metric-value">${data.sentimentScore > 60 ? 'Positive' : data.sentimentScore > 40 ? 'Neutral' : 'Negative'}</div>
          <div class="compact-metric-subtitle">${data.sentimentScore}% conf.</div>
        </div>
      </div>

      <!-- AI Platform Mentions (Full Width for Future Scalability) -->
      <div class="compact-section-title">AI Platform Mentions</div>
      <div class="compact-grid-4">
        ${data.platforms.map(platform => `
          <div class="compact-platform-card">
            <div class="compact-platform-header">
              <div class="compact-platform-name">${platform.platform}</div>
              <div class="compact-platform-mentions">${platform.mentions}</div>
            </div>
            <div class="compact-platform-sentiment">
              <span>Sentiment</span>
              <span class="${platform.confidence > 0 ? 'text-positive' : 'text-negative'}">${platform.confidence > 0 ? '+' : ''}${platform.confidence}%</span>
            </div>
          </div>
        `).join('')}
        <!-- Future LLM models -->
        ${['ChatGPT', 'Gemini', 'Perplexity'].slice(0, 4 - data.platforms.length).map(model => `
          <div class="compact-platform-card" style="opacity: 0.4; border-style: dashed; border-color: #d1d5db;">
            <div class="compact-platform-header">
              <div class="compact-platform-name">${model}</div>
              <div class="compact-platform-mentions">---</div>
            </div>
            <div class="compact-platform-sentiment">
              <span>Coming Soon</span>
              <span style="color: #9ca3af;">---%</span>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Two Column Layout for Analysis -->
      <div class="compact-grid-2">
        <!-- Left Column -->
        <div>
          <!-- Tone Indicators (Compact) -->
          <div class="compact-section-title">Tone Indicators</div>
          <div class="compact-card" style="margin-bottom: 15px; padding: 12px;">
            ${['Professional', 'Innovative', 'Reliable', 'Customer-focused', 'Quality-driven'].map(tone => `
              <span class="compact-tone-tag">${tone}</span>
            `).join('')}
          </div>

          <!-- Sentiment Breakdown (Compact) -->
          <div class="compact-section-title">Sentiment Analysis</div>
          <div class="compact-card" style="margin-bottom: 15px; padding: 12px;">
            <div class="compact-sentiment-item">
              <span>Positive</span>
              <div class="compact-sentiment-bar">
                <div class="compact-sentiment-fill positive" style="width: ${data.sentimentBreakdown.positive}%"></div>
              </div>
              <span class="text-positive">${data.sentimentBreakdown.positive}%</span>
            </div>
            <div class="compact-sentiment-item">
              <span>Neutral</span>
              <div class="compact-sentiment-bar">
                <div class="compact-sentiment-fill neutral" style="width: ${data.sentimentBreakdown.neutral}%"></div>
              </div>
              <span class="text-neutral">${data.sentimentBreakdown.neutral}%</span>
            </div>
            <div class="compact-sentiment-item">
              <span>Negative</span>
              <div class="compact-sentiment-bar">
                <div class="compact-sentiment-fill negative" style="width: ${data.sentimentBreakdown.negative}%"></div>
              </div>
              <span class="text-negative">${data.sentimentBreakdown.negative}%</span>
            </div>
          </div>
        </div>

        <!-- Right Column -->
        <div>
          <!-- Website Crawlability (Compact) -->
          <div class="compact-section-title">Website Crawlability</div>
          <div class="compact-crawlability" style="margin-bottom: 15px; padding: 15px;">
            <div class="compact-crawlability-score">${data.crawlabilityScore}/100</div>
            <div class="compact-crawlability-info">
              <div>Scan: ${new Date().toLocaleDateString()}</div>
              <div style="margin-top: 6px;">
                <span style="padding: 3px 8px; border-radius: 4px; font-size: 9px; ${data.crawlabilityScore > 80 ? 'background: #dcfce7; color: #166534;' : data.crawlabilityScore > 60 ? 'background: #fef3c7; color: #92400e;' : 'background: #fee2e2; color: #991b1b;'}">
                  ${data.crawlabilityScore > 80 ? 'Excellent' : data.crawlabilityScore > 60 ? 'Good' : 'Needs Work'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

        <!-- Competitor Comparison Chart (Full Width) -->
        <div class="compact-section-title">Competitor Comparison Over Time</div>
        <div class="compact-chart">
          <div class="chart-placeholder">📊</div>
          <div style="font-size: 11px; font-weight: 600; margin-bottom: 6px;">Monthly Brand Mentions Trend</div>
          <div class="chart-legend">
            <div class="legend-item">
              <div class="legend-dot" style="background: #3b82f6;"></div>
              <span>${data.brandName}: ${data.totalMentions} mentions</span>
            </div>
            <div class="legend-item">
              <div class="legend-dot" style="background: #6b7280;"></div>
              <span>Competitors: Average trend</span>
            </div>
          </div>
        </div>

        <!-- Keywords (Full Width, Compact) with Colors -->
        <div class="compact-section-title">Top Keywords & Topics</div>
        <div class="compact-card" style="margin-bottom: 60px; padding: 15px;">
          ${data.keywords.length > 0 ? 
            data.keywords.slice(0, 20).map((keyword, index) => {
              const colorClasses = ['keyword-primary', 'keyword-secondary', 'keyword-accent', 'keyword-neutral'];
              const colorClass = colorClasses[index % colorClasses.length];
              return `<span class="compact-keyword-tag ${colorClass}">${keyword}</span>`;
            }).join('') : 
            '<div style="text-align: center; color: #6b7280; font-size: 9px; padding: 8px;">No keywords identified yet</div>'
          }
        </div>
      </div>

      <!-- Footer (Fixed at bottom) -->
      <div class="compact-footer">
        <div>BrandSight AI Platform • ${new Date().toLocaleString()}</div>
      </div>
    </div>
  `;
}

