import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface PDFGenerationOptions {
  filename?: string;
  quality?: number;
  margin?: number;
  orientation?: 'portrait' | 'landscape';
  /** Optional brand name for report title */
  brandName?: string;
  /** Optional report topic */
  reportTopic?: string;
  /** Optional report persona */
  reportPersona?: string;
}

export async function generatePDFFromDashboard(
  dashboardElement: HTMLElement,
  options: PDFGenerationOptions = {}
): Promise<void> {
  const { filename = 'brandsight-dashboard-report.pdf', quality = 2, margin = 10, orientation = 'portrait', reportTopic = 'Topic', reportPersona = 'Persona' } = options;
  const effectiveMargin = 2; // tight margins to maximize content size on page
  const brand = 'BrandSight';
  const origOverflow = document.body.style.overflow;
  const origScroll = window.pageYOffset;

  // Clone element off-screen
  const clone = dashboardElement.cloneNode(true) as HTMLElement;

  // Ensure buttons and inner elements align centrally
  clone.querySelectorAll('button, button span, button div').forEach(el => {
    const b = el as HTMLElement;
    b.style.display = 'inline-flex';
    b.style.alignItems = 'center';
    b.style.justifyContent = 'center';
    b.style.height = '32px';
    b.style.lineHeight = '32px';
  });
  
  // Inject header: left BRAND NAME REPORT, right Topic/persona, then BrandSight logo+name stacked, all on same line
  const headerDiv = document.createElement('div');
  headerDiv.style.display = 'flex';
  headerDiv.style.flexDirection = 'row';
  headerDiv.style.justifyContent = 'space-between';
  headerDiv.style.alignItems = 'stretch';
  headerDiv.style.direction = 'ltr';
  (headerDiv.style as any).unicodeBidi = 'isolate';
  headerDiv.style.margin = '0 0 16px 0';
  headerDiv.style.padding = '0';
  headerDiv.innerHTML = `
    <div style="display: flex; flex-direction: row; justify-content: space-between; align-items: stretch; width: 100%; padding: 0 24px 16px 24px; border-bottom: 2px solid #e5e7eb;">
      <div style="display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end; min-width: 0;">
        <div style="font-size: 2rem; font-weight: bold; color: #1E3953; letter-spacing: 0.02em; line-height: 1.1;">${options.brandName ? options.brandName.toUpperCase() : 'BRAND'} REPORT</div>
        <div style="font-size: 1.05rem; color: #595475; margin-top: 4px; line-height: 1.2;">Topic: ${reportTopic} - Persona: ${reportPersona}</div>
      </div>
      <div style="display: flex; flex-direction: column; align-items: flex-end; justify-content: flex-end; min-width: 160px;">
        <img src="/brandsight-logo.png" alt="BrandSight Logo" style="height: 40px; width: auto; margin-bottom: 2px;" />
        <div style="font-size: 1.15rem; font-weight: 600; color: #595475; letter-spacing: 0.01em; margin-top: 2px;">BrandSight</div>
      </div>
    </div>
  `;
  // Ensure header image won't taint the canvas
  const headerImg = headerDiv.querySelector('img') as HTMLImageElement | null;
  if (headerImg) {
    headerImg.crossOrigin = 'anonymous';
    headerImg.referrerPolicy = 'no-referrer';
  }
  
  // Hide elements that shouldn't appear in PDF
  const hideInPrintElements = clone.querySelectorAll('.hide-in-print');
  hideInPrintElements.forEach(el => {
    (el as HTMLElement).style.display = 'none';
  });

  // Remove all shadows and box-shadows from PDF
  const allElements = clone.querySelectorAll('*');
  allElements.forEach(el => {
    const element = el as HTMLElement;
    element.style.boxShadow = 'none';
    element.style.textShadow = 'none';
    element.style.filter = 'none';
  });

  // Convert tone indicator badges to simple text for PDF - improved detection
  const cardTitles = clone.querySelectorAll('*');
  Array.from(cardTitles).forEach(titleElement => {
    if (titleElement.textContent?.trim() === 'Tone Indicators') {
      // Find the parent card by traversing up
      let currentElement: Element | null = titleElement;
      let cardElement: Element | null = null;
      
      // Look for the card container
      while (currentElement && currentElement.parentElement) {
        currentElement = currentElement.parentElement;
        if (currentElement.querySelector('[class*="CardContent"]')) {
          cardElement = currentElement;
          break;
        }
      }
      
      if (cardElement) {
        // Find all elements with the specific purple background color
        const purpleBadges = cardElement.querySelectorAll('*');
        const toneTexts: string[] = [];
        
        Array.from(purpleBadges).forEach(element => {
          const htmlElement = element as HTMLElement;
          const computedStyle = window.getComputedStyle ? window.getComputedStyle(htmlElement) : null;
          const inlineStyle = htmlElement.style.backgroundColor;
          
          // Check for the purple color in various formats
          if (inlineStyle === 'rgb(89, 84, 117)' || 
              inlineStyle === '#595475' || 
              (computedStyle && computedStyle.backgroundColor === 'rgb(89, 84, 117)') ||
              htmlElement.getAttribute('style')?.includes('#595475') ||
              htmlElement.getAttribute('style')?.includes('595475')) {
            
            const text = htmlElement.textContent?.trim();
            if (text && text.length > 0 && !toneTexts.includes(text)) {
              toneTexts.push(text);
            }
          }
        });
        
        // If we found tone badges, replace the content
        if (toneTexts.length > 0) {
          const cardContent = cardElement.querySelector('[class*="CardContent"]');
          if (cardContent) {
            // Create new simple text content
            const newContent = document.createElement('div');
            newContent.style.paddingTop = '0';
            newContent.style.paddingBottom = '16px';
            
            const textContainer = document.createElement('div');
            textContainer.style.display = 'block';
            textContainer.style.lineHeight = '1.6';
            textContainer.style.marginTop = '8px';
            
            toneTexts.forEach((tone) => {
              const toneDiv = document.createElement('div');
              toneDiv.style.fontSize = '14px';
              toneDiv.style.color = '#374151';
              toneDiv.style.fontWeight = '500';
              toneDiv.style.marginBottom = '4px';
              toneDiv.style.textTransform = 'capitalize';
              toneDiv.textContent = `• ${tone}`;
              textContainer.appendChild(toneDiv);
            });
            
            newContent.appendChild(textContainer);
            cardContent.parentNode?.replaceChild(newContent, cardContent);
          }
        }
      }
      return; // Only process the first "Tone Indicators" found
    }
  });

  // Remove Analytics Dashboard and subtitle from PDF clone
  const h1 = clone.querySelector('h1');
  if (h1 && h1.textContent?.includes('Analytics Dashboard')) {
    h1.remove();
  }
  const descEl = clone.querySelector('p');
  if (descEl && descEl.textContent?.includes('Track brand performance')) {
    descEl.remove();
  }

  // CRITICAL FIX: Capture live charts BEFORE cloning/modifying
  // This is the main fix for the blank chart issue
  const liveChartImages = await captureLiveCharts(dashboardElement);

  // Prepare offscreen wrapper with header and content
  const wrapper = document.createElement('div');
  wrapper.style.position = 'absolute';
  wrapper.style.top = '-10000px';
  wrapper.style.left = '0';
  wrapper.style.width = '1700px';
  wrapper.style.opacity = '1';
  wrapper.style.pointerEvents = 'none';
  wrapper.style.overflow = 'visible';
  wrapper.style.backgroundColor = '#ffffff';
  wrapper.appendChild(headerDiv);
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);
  // Add a bit of right padding to avoid edge clipping
  (wrapper.style as any).paddingRight = '80px';

  // Fix chart container sizing for PDF and avoid clipping
  const chartContainers = clone.querySelectorAll('.recharts-wrapper, [class*="ResponsiveContainer"]');
  chartContainers.forEach(chart => {
    const chartElement = chart as HTMLElement;
    chartElement.style.width = '100%';
    chartElement.style.maxWidth = '100%';
    chartElement.style.overflow = 'visible';
    chartElement.style.paddingRight = '24px';
  });

  // Ensure charts have stable width for rendering (after attaching to DOM for correct measurements)
  const responsiveContainers = clone.querySelectorAll('[class*="ResponsiveContainer"], .recharts-responsive-container');
  responsiveContainers.forEach((el) => {
    const node = el as HTMLElement;
    node.style.width = '1650px';
    node.style.maxWidth = '1650px';
    node.style.minWidth = '1650px';
    node.style.height = node.style.height || '560px';
    node.style.margin = '0 auto';
    if (node.parentElement) {
      const parent = node.parentElement as HTMLElement;
      parent.style.width = '1650px';
      parent.style.maxWidth = '1650px';
      parent.style.minWidth = '1650px';
      parent.style.margin = '0 auto';
      parent.style.display = 'flex';
      parent.style.justifyContent = 'center';
    }
  });

  // Inject a static legend for the Score Trends chart (PDF only)
  try {
    const trendsContainer = clone.querySelector('[data-chart="score-trends"]');
    if (trendsContainer) {
      // Ensure the container stacks legend above chart and centers content
      const trendsEl = trendsContainer as HTMLElement;
      trendsEl.style.display = 'flex';
      trendsEl.style.flexDirection = 'column';
      trendsEl.style.alignItems = 'center';
      trendsEl.style.justifyContent = 'flex-start';
      trendsEl.style.width = '100%';

      const legend = document.createElement('div');
      legend.style.display = 'flex';
      legend.style.justifyContent = 'center';
      legend.style.alignItems = 'center';
      legend.style.gap = '20px';
      legend.style.margin = '8px 0 16px 0';
      legend.style.width = '100%';
      const items = [
        { name: 'Overall', color: '#1E3953' },
        { name: 'Sentiment', color: '#E76F51' },
        { name: 'Visibility', color: '#F4A261' },
        { name: 'Crawlability', color: '#B4699D' }
      ];
      items.forEach(item => {
        const el = document.createElement('div');
        el.style.display = 'flex';
        el.style.alignItems = 'center';
        el.style.gap = '8px';
        el.style.fontSize = '16px';
        const swatch = document.createElement('span');
        swatch.style.display = 'inline-block';
        swatch.style.width = '14px';
        swatch.style.height = '14px';
        swatch.style.borderRadius = '2px';
        swatch.style.background = item.color;
        const label = document.createElement('span');
        label.textContent = item.name;
        el.appendChild(swatch);
        el.appendChild(label);
        legend.appendChild(el);
      });
      trendsContainer.prepend(legend);

      // Ensure the actual chart fills beneath the legend and is centered
      const chartWrapper = trendsContainer.querySelector('.recharts-responsive-container, .recharts-wrapper') as HTMLElement | null;
      if (chartWrapper) {
        chartWrapper.style.display = 'block';
        chartWrapper.style.margin = '0 auto';
        chartWrapper.style.width = '100%';
        chartWrapper.style.maxWidth = '1650px';
      }
    }
  } catch {}

  // CRITICAL FIX: Replace chart containers with captured images BEFORE html2canvas
  if (liveChartImages && liveChartImages.length > 0) {
    liveChartImages.forEach((imgInfo) => {
      const selector = `[data-chart="${imgInfo.key}"]`;
      const chartContainer = clone.querySelector(selector) as HTMLElement | null;
      if (chartContainer) {
        // Find the recharts wrapper within the container
        const rechartsWrapper = chartContainer.querySelector('.recharts-wrapper, .recharts-responsive-container') as HTMLElement | null;
        if (rechartsWrapper) {
          
          // Create image element
          const img = document.createElement('img');
          img.src = imgInfo.dataUrl;
          img.style.width = '100%';
          img.style.height = 'auto';
          img.style.maxWidth = '100%';
          img.style.display = 'block';
          img.style.margin = '0 auto';
          img.width = imgInfo.width;
          img.height = imgInfo.height;
          
          // Replace the recharts wrapper with the image
          rechartsWrapper.innerHTML = '';
          rechartsWrapper.appendChild(img);
          
          // Ensure the container is properly sized
          rechartsWrapper.style.width = '100%';
          rechartsWrapper.style.height = `${imgInfo.height}px`;
          rechartsWrapper.style.display = 'flex';
          rechartsWrapper.style.justifyContent = 'center';
          rechartsWrapper.style.alignItems = 'center';
          rechartsWrapper.style.overflow = 'hidden';
        }
      }
    });
  }

  // Trigger resize/reflow for charts then wait for rendering
  window.dispatchEvent(new Event('resize'));
  await new Promise(r => requestAnimationFrame(() => r(null)));
  await new Promise(r => setTimeout(r, 1000)); // Increased wait time

  // Ensure wrapper height reflects content height to avoid zero-size capture
  const totalHeight = wrapper.scrollHeight || clone.scrollHeight || (clone as HTMLElement).offsetHeight || 1600;
  const totalWidth = Math.max(wrapper.scrollWidth, clone.scrollWidth, 1100);
  wrapper.style.height = `${totalHeight}px`;
  // Add extra buffer to width to prevent right-side cutoff
  const captureWidth = totalWidth + 160;
  wrapper.style.width = `${captureWidth}px`;

  // Render to canvas with improved settings for chart rendering
  let canvas: HTMLCanvasElement;
  try {
    canvas = await html2canvas(wrapper, {
      scale: Math.max(3, quality),
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: Math.max(wrapper.scrollWidth, wrapper.offsetWidth) + 80,
      height: totalHeight,
      windowWidth: Math.max(wrapper.scrollWidth, wrapper.offsetWidth) + 80,
      windowHeight: totalHeight,
      scrollX: 0,
      scrollY: 0,
      // Improved settings for SVG/image rendering
      logging: false,
      removeContainer: false,
      foreignObjectRendering: false, // Disable foreign object rendering which can cause issues with SVG
      imageTimeout: 15000, // Increase timeout for image loading
      onclone: (clonedDoc) => {
        // Ensure all images in the cloned document are properly loaded
        const images = clonedDoc.querySelectorAll('img');
        images.forEach(img => {
          img.style.display = 'block';
          img.style.visibility = 'visible';
        });
        // Make global tick labels/text a bit larger for final PDF render
        const svgTextNodes = clonedDoc.querySelectorAll('svg text');
        svgTextNodes.forEach(node => {
          const el = node as SVGTextElement;
          const current = parseInt(el.getAttribute('font-size') || '12', 10);
          const upgraded = Math.max(current, 16);
          el.setAttribute('font-size', `${upgraded}`);
          (el.style as any).fontSize = `${upgraded}px`;
        });
      }
    });
  } catch (error) {
    canvas = undefined as unknown as HTMLCanvasElement;
  }

  // If canvas is unexpectedly empty, fall back to capturing the live dashboard element directly
  if (!canvas || canvas.width === 0 || canvas.height === 0) {
    
    // Make sure wrapper is removed so it doesn't interfere
    try { document.body.removeChild(wrapper); } catch {}

    // Temporarily mark the dashboard for print to hide legends/controls
    const originalClass = dashboardElement.className;
    dashboardElement.className = `${originalClass} print-mode`;
    // Ensure controls are hidden
    const toHide = dashboardElement.querySelectorAll('.hide-in-print');
    toHide.forEach(el => ((el as HTMLElement).style.display = 'none'));

    await new Promise(r => requestAnimationFrame(() => r(null)));
    await new Promise(r => setTimeout(r, 500));

    try {
      canvas = await html2canvas(dashboardElement, {
        scale: quality,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
        foreignObjectRendering: false, // Disable foreign object rendering
        imageTimeout: 15000,
        onclone: (doc) => {
          // Hide elements in the cloned DOM as well
          doc.querySelectorAll('.hide-in-print').forEach(el => ((el as HTMLElement).style.display = 'none'));
        }
      });
  } catch {
      canvas = await html2canvas(dashboardElement, {
        scale: 1,
        useCORS: false,
        allowTaint: true,
        backgroundColor: '#ffffff',
        foreignObjectRendering: false
      });
    }

    // Restore original visibility/class
    dashboardElement.className = originalClass;
    toHide.forEach(el => ((el as HTMLElement).style.display = ''));
  }

  const imgData = canvas.toDataURL('image/png');

  // Always export portrait and center content horizontally
  const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  const pageWTotal = pdf.internal.pageSize.getWidth();
  const pageHTotal = pdf.internal.pageSize.getHeight();
  const pageW = pageWTotal - effectiveMargin * 2;
  const pageHAvail = pageHTotal - effectiveMargin * 2;

  const imgProps = pdf.getImageProperties(imgData);
  let renderW = pageW;
  let renderH = (imgProps.height * renderW) / imgProps.width;
  if (renderH > pageHAvail) {
    renderH = pageHAvail;
    renderW = (imgProps.width * renderH) / imgProps.height;
  }
  // Center horizontally, keep top margin vertically
  const offsetX = effectiveMargin + (pageW - renderW) / 2;
  const offsetY = effectiveMargin;
  pdf.addImage(imgData, 'PNG', offsetX, offsetY, renderW, renderH);
  pdf.save(filename);

  // Cleanup
  try {
  document.body.removeChild(wrapper);
  } catch {}
  document.body.style.overflow = origOverflow;
  window.scrollTo(0, origScroll);
}

// CRITICAL FIX: Improved live chart capture function
async function captureLiveCharts(dashEl: HTMLElement): Promise<Array<{ key: string; dataUrl: string; width: number; height: number }>> {
  
  const chartTargets: Array<{ key: string; el: HTMLElement | null }> = [
    { key: 'score-trends', el: dashEl.querySelector('[data-chart="score-trends"]') as HTMLElement },
    { key: 'competitive-comparison', el: dashEl.querySelector('[data-chart="competitive-comparison"]') as HTMLElement },
  ];
  
  const liveCharts = chartTargets.filter(t => !!t.el) as Array<{ key: string; el: HTMLElement }>;
  
    const captures: Array<Promise<{ key: string; dataUrl: string; width: number; height: number }>> = liveCharts.map(async ({ key, el: chartContainer }) => {
    
    // Find the actual chart element (ResponsiveContainer or recharts-wrapper)
    const chartEl = chartContainer.querySelector('.recharts-responsive-container, .recharts-wrapper') as HTMLElement;
    if (!chartEl) {
      // Return fallback
      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = 800;
      fallbackCanvas.height = 400;
      const ctx = fallbackCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 800, 400);
        ctx.fillStyle = '#666666';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Chart not available', 400, 200);
      }
      return { key, dataUrl: fallbackCanvas.toDataURL('image/png'), width: 800, height: 400 };
    }
    
    // Get actual dimensions
    const rect = chartEl.getBoundingClientRect();
      const width = Math.max(600, Math.round(rect.width));
      const height = Math.max(300, Math.round(rect.height));
    
    try {
      // Wait a bit for the chart to fully render
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Capture with optimized settings for Recharts
       const chartCanvas = await html2canvas(chartEl, {
         scale: 3, // Higher scale for better clarity of text
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width,
        height,
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
        logging: false,
        removeContainer: false,
        foreignObjectRendering: false, // CRITICAL: Disable foreign object rendering for SVG
        imageTimeout: 10000,
         onclone: (clonedDoc, element) => {
           // Ensure SVG elements are properly styled in the clone
           const svgs = element.querySelectorAll('svg');
           svgs.forEach(svg => {
             (svg as SVGElement).style.backgroundColor = '#ffffff';
             (svg as SVGElement).style.display = 'block';
           });
           // Enlarge axis tick labels for better readability in PDF
           const desiredFontSize = key === 'competitive-comparison' ? 44 : 42;
           const tickSelectors = [
             '.recharts-cartesian-axis-tick-value',
             '.recharts-polar-angle-axis-tick-value',
             '.recharts-yAxis .recharts-cartesian-axis-tick-value',
             '.recharts-xAxis .recharts-cartesian-axis-tick-value'
           ];
           tickSelectors.forEach(sel => {
             element.querySelectorAll(sel).forEach(t => {
               const txt = t as SVGTextElement;
               txt.setAttribute('font-size', `${desiredFontSize}`);
               (txt.style as any).fontSize = `${desiredFontSize}px`;
             });
           });
           // Make axis titles and legend-like labels bigger too if present
           element.querySelectorAll('svg text').forEach(node => {
             const el = node as SVGTextElement;
             const current = parseInt(el.getAttribute('font-size') || '12', 10);
             const upgraded = Math.max(current, desiredFontSize);
             el.setAttribute('font-size', `${upgraded}`);
             (el.style as any).fontSize = `${upgraded}px`;
           });
         }
      });
      
      const dataUrl = chartCanvas.toDataURL('image/png', 1.0);
      return { key, dataUrl, width, height };
    } catch (error) {
      
      // Enhanced fallback with chart placeholder
      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = width;
      fallbackCanvas.height = height;
      const ctx = fallbackCanvas.getContext('2d');
      if (ctx) {
        // Draw a simple chart placeholder
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        
        // Add border
        ctx.strokeStyle = '#e5e7eb';
        ctx.strokeRect(0, 0, width, height);
        
        // Add placeholder text
        ctx.fillStyle = '#6b7280';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Chart Placeholder', width / 2, height / 2);
        ctx.fillText(`(${key})`, width / 2, height / 2 + 25);
      }
      return { key, dataUrl: fallbackCanvas.toDataURL('image/png'), width, height };
    }
  });
  
  const results = await Promise.all(captures);
  return results;
}

function removeElementsBySelector(element: HTMLElement, selectors: string) {
  const selectorsArray = selectors.split(',').map(s => s.trim());
  selectorsArray.forEach(selector => {
    const elements = element.querySelectorAll(selector);
    elements.forEach(el => el.remove());
  });
}

function applyPrintStyles(element: HTMLElement) {
  // Apply print-friendly styles while preserving layout
  element.style.backgroundColor = '#ffffff';
  element.style.color = '#000000';
  element.style.width = '100%';
  element.style.maxWidth = '1000px';
  element.style.margin = '0 auto';
  element.style.padding = '0';
  element.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  
  // Fix main container spacing
  const mainContainers = element.querySelectorAll('.space-y-6, .space-y-4, .space-y-3');
  mainContainers.forEach((container: any) => {
    container.style.display = 'block';
    container.style.marginBottom = '24px';
    container.style.width = '100%';
  });
  
  // Style all cards and containers with better spacing
  const cards = element.querySelectorAll('.aws-card, .card, [class*="card"], [class*="Card"]');
  cards.forEach((card: any) => {
    card.style.border = '1px solid #e5e7eb';
    card.style.borderRadius = '8px';
    card.style.marginBottom = '20px';
    card.style.backgroundColor = '#ffffff';
    card.style.pageBreakInside = 'avoid';
    card.style.padding = '16px';
    card.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1)';
  });
  
  // Style card headers
  const cardHeaders = element.querySelectorAll('[class*="CardHeader"], .card-header');
  cardHeaders.forEach((header: any) => {
    header.style.paddingBottom = '12px';
    header.style.borderBottom = '1px solid #f3f4f6';
    header.style.marginBottom = '12px';
  });
  
  // Style card titles
  const cardTitles = element.querySelectorAll('[class*="CardTitle"], .card-title');
  cardTitles.forEach((title: any) => {
    title.style.fontSize = '18px';
    title.style.fontWeight = '600';
    title.style.color = '#1f2937';
    title.style.marginBottom = '4px';
  });
  
  // Style card descriptions
  const cardDescriptions = element.querySelectorAll('[class*="CardDescription"], .card-description');
  cardDescriptions.forEach((desc: any) => {
    desc.style.fontSize = '14px';
    desc.style.color = '#6b7280';
    desc.style.lineHeight = '1.4';
  });
  
  // Style headings with better hierarchy
  const h1s = element.querySelectorAll('h1');
  h1s.forEach((h1: any) => {
    h1.style.fontSize = '24px';
    h1.style.fontWeight = '700';
    h1.style.color = '#1f2937';
    h1.style.marginBottom = '8px';
    h1.style.pageBreakAfter = 'avoid';
  });
  
  const h2s = element.querySelectorAll('h2');
  h2s.forEach((h2: any) => {
    h2.style.fontSize = '20px';
    h2.style.fontWeight = '600';
    h2.style.color = '#1f2937';
    h2.style.marginBottom = '16px';
    h2.style.marginTop = '24px';
    h2.style.pageBreakAfter = 'avoid';
  });
  
  const h3s = element.querySelectorAll('h3');
  h3s.forEach((h3: any) => {
    h3.style.fontSize = '18px';
    h3.style.fontWeight = '600';
    h3.style.color = '#374151';
    h3.style.marginBottom = '12px';
    h3.style.pageBreakAfter = 'avoid';
  });
  
  // Fix grid layouts with stronger enforcement
  const grids = element.querySelectorAll('.grid, [class*="grid-"]');
  grids.forEach((grid: any) => {
    grid.style.display = 'grid';
    grid.style.gap = '16px';
    grid.style.pageBreakInside = 'avoid';
    grid.style.marginBottom = '20px';
    grid.style.width = '100%';
    
    // Handle different grid column classes - safely check className
    const className = grid.className?.toString() || '';
    if (className.includes('grid-cols-1')) {
      grid.style.gridTemplateColumns = '1fr';
    } else if (className.includes('grid-cols-2')) {
      grid.style.gridTemplateColumns = '1fr 1fr';
    } else if (className.includes('grid-cols-3')) {
      grid.style.gridTemplateColumns = '1fr 1fr 1fr';
    } else if (className.includes('grid-cols-4')) {
      grid.style.gridTemplateColumns = '1fr 1fr 1fr 1fr';
      grid.style.gridAutoFlow = 'column';
      
      // Force all children to stay in the grid
      const gridChildren = grid.children;
      for (let i = 0; i < gridChildren.length; i++) {
        const child = gridChildren[i] as HTMLElement;
        child.style.minWidth = '0';
        child.style.width = '100%';
        child.style.maxWidth = 'none';
        child.style.flexShrink = '0';
      }
    }
  });
  
  // Fix flexbox layouts
  const flexContainers = element.querySelectorAll('.flex, [class*="flex "]');
  flexContainers.forEach((flex: any) => {
    const className = flex.className?.toString() || '';
    
    flex.style.display = 'flex';
    if (className.includes('flex-col')) {
      flex.style.flexDirection = 'column';
    }
    if (className.includes('items-center')) {
      flex.style.alignItems = 'center';
    }
    if (className.includes('justify-between')) {
      flex.style.justifyContent = 'space-between';
    }
    if (className.includes('justify-center')) {
      flex.style.justifyContent = 'center';
    }
    if (className.includes('gap-')) {
      const gapClass = className.match(/gap-(\d+)/);
      if (gapClass) {
        const gapValue = parseInt(gapClass[1]) * 4; // Convert Tailwind gap to px
        flex.style.gap = `${gapValue}px`;
      }
    }
  });
  
  // Style badges and indicators
  const badges = element.querySelectorAll('.badge, [class*="Badge"], .bg-green-100, .bg-blue-100, .bg-red-100');
  badges.forEach((badge: any) => {
    badge.style.display = 'inline-flex';
    badge.style.alignItems = 'center';
    badge.style.padding = '4px 8px';
    badge.style.borderRadius = '4px';
    badge.style.fontSize = '12px';
    badge.style.fontWeight = '500';
    badge.style.border = '1px solid #e5e7eb';
  });
  
  // Fix chart backgrounds and containers - remove duplicate borders
  const charts = element.querySelectorAll('.recharts-wrapper, [class*="recharts"]');
  charts.forEach((chart: any) => {
    chart.style.backgroundColor = '#ffffff';
    chart.style.border = 'none';
    chart.style.outline = 'none';
    chart.style.borderRadius = '0';
    chart.style.padding = '8px';
    chart.style.boxShadow = 'none';
  });
  
  // Fix chart SVG elements specifically
  const chartSvgs = element.querySelectorAll('.recharts-wrapper svg, [class*="recharts"] svg');
  chartSvgs.forEach((svg: any) => {
    svg.style.border = 'none';
    svg.style.outline = 'none';
    svg.style.boxShadow = 'none';
  });
  
  // Style progress bars
  const progressBars = element.querySelectorAll('[class*="Progress"], .progress');
  progressBars.forEach((progress: any) => {
    progress.style.backgroundColor = '#f3f4f6';
    progress.style.borderRadius = '4px';
    progress.style.height = '8px';
    progress.style.overflow = 'hidden';
  });
  
  // Remove any gradient backgrounds and replace with solid colors
  const gradients = element.querySelectorAll('[class*="bg-gradient"]');
  gradients.forEach((gradient: any) => {
    gradient.style.background = '#f8fafc';
    gradient.style.border = '1px solid #e5e7eb';
  });
  
  // Style buttons for print with better alignment
  const buttons = element.querySelectorAll('button, .button, [class*="Button"]');
  buttons.forEach((button: any) => {
    const className = button.className?.toString() || '';
    if (!className.includes('hide-in-print')) {
      button.style.background = '#f3f4f6';
      button.style.border = '1px solid #d1d5db';
      button.style.borderRadius = '6px';
      button.style.padding = '8px 12px';
      button.style.fontSize = '14px';
      button.style.color = '#374151';
      button.style.display = 'inline-flex';
      button.style.alignItems = 'center';
      button.style.justifyContent = 'center';
      button.style.textAlign = 'center';
      button.style.lineHeight = '1';
      button.style.whiteSpace = 'nowrap';
      button.style.verticalAlign = 'middle';
      button.style.minHeight = '32px';
      button.style.boxSizing = 'border-box';
      
      // Fix button content alignment - more aggressive approach
      const allChildren = button.querySelectorAll('*');
      allChildren.forEach((child: any) => {
        child.style.display = 'inline-flex';
        child.style.alignItems = 'center';
        child.style.justifyContent = 'center';
        child.style.lineHeight = '1';
        child.style.verticalAlign = 'middle';
        child.style.margin = '0';
        child.style.padding = '0';
        child.style.boxSizing = 'border-box';
      });
      
      // Also fix direct text nodes
      if (button.childNodes) {
        Array.from(button.childNodes).forEach((node: any) => {
          if (node.nodeType === 3) { // Text node
            const span = document.createElement('span');
            span.style.display = 'inline-flex';
            span.style.alignItems = 'center';
            span.style.justifyContent = 'center';
            span.style.lineHeight = '1';
            span.style.verticalAlign = 'middle';
            span.textContent = node.textContent;
            button.replaceChild(span, node);
          }
        });
      }
    }
  });
  
  // Style metric displays (large numbers)
  const metrics = element.querySelectorAll('.text-4xl, .text-3xl, .text-2xl');
  metrics.forEach((metric: any) => {
    metric.style.fontWeight = '700';
    metric.style.color = '#1f2937';
    metric.style.lineHeight = '1.1';
  });
  
  // Style small text and labels
  const smallTexts = element.querySelectorAll('.text-sm, .text-xs');
  smallTexts.forEach((text: any) => {
    text.style.color = '#6b7280';
    text.style.lineHeight = '1.4';
  });
  
  // Fix any text color classes
  const textColors = element.querySelectorAll('.text-gray-500, .text-gray-600, .text-muted-foreground');
  textColors.forEach((text: any) => {
    text.style.color = '#6b7280';
  });
  
  const textPrimary = element.querySelectorAll('.text-gray-900, .text-black');
  textPrimary.forEach((text: any) => {
    text.style.color = '#1f2937';
  });
  
  // Style trend indicators
  const trendUp = element.querySelectorAll('.text-green-500');
  trendUp.forEach((trend: any) => {
    trend.style.color = '#10b981';
  });
  
  const trendDown = element.querySelectorAll('.text-red-500');
  trendDown.forEach((trend: any) => {
    trend.style.color = '#ef4444';
  });
  
  // Ensure icons are sized properly
  const icons = element.querySelectorAll('svg');
  icons.forEach((icon: any) => {
    if (!icon.style.width) {
      icon.style.width = '16px';
      icon.style.height = '16px';
    }
  });
}

// Legacy function for backward compatibility
export async function generatePDF(
  element: HTMLElement,
  options: PDFGenerationOptions = {}
): Promise<void> {
  return generatePDFFromDashboard(element, options);
}

export function createPrintableContent(
  componentToRender: React.ReactElement,
  containerId = 'pdf-content'
): HTMLElement {
  const container = document.createElement('div');
  container.id = containerId;
  container.style.position = 'absolute';
  container.style.top = '-9999px';
  container.style.left = '-9999px';
  container.style.width = '1200px';
  container.style.backgroundColor = '#ffffff';
  container.style.fontFamily = 'system-ui, -apple-system, sans-serif';
  
  document.body.appendChild(container);
  
  return container;
}

export function removePrintableContent(containerId = 'pdf-content'): void {
  const container = document.getElementById(containerId);
  if (container) {
    document.body.removeChild(container);
  }
}