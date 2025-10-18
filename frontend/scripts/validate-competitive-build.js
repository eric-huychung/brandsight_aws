#!/usr/bin/env node
/**
 * Build validation script for competitive analysis components
 * Ensures all components are properly configured and ready for production
 */

const fs = require('fs');
const path = require('path');
const { validateCompetitiveAnalysisBuild } = require('../competitive-analysis.config');

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function validateProductionReadiness() {
  log('🔍 Validating production readiness for competitive analysis...', 'blue');
  
  const checks = [
    {
      name: 'Environment Variables',
      check: () => {
        const required = ['NEXT_PUBLIC_API_URL', 'NEXT_PUBLIC_API_KEY'];
        const missing = required.filter(env => !process.env[env]);
        if (missing.length > 0) {
          throw new Error(`Missing environment variables: ${missing.join(', ')}`);
        }
        return true;
      }
    },
    {
      name: 'Component Files',
      check: () => {
        const components = [
          'src/components/competitive-dashboard.tsx',
          'src/components/enhanced-competitive-analysis.tsx',
          'src/components/competitive-analysis-charts.tsx',
          'src/hooks/use-competitive-analysis.ts'
        ];
        
        const missing = components.filter(comp => !fs.existsSync(path.join(process.cwd(), comp)));
        if (missing.length > 0) {
          throw new Error(`Missing component files: ${missing.join(', ')}`);
        }
        return true;
      }
    },
    {
      name: 'No Mock Data',
      check: () => {
        const componentFiles = [
          'src/components/competitive-dashboard.tsx',
          'src/components/enhanced-competitive-analysis.tsx',
          'src/hooks/use-competitive-analysis.ts'
        ];
        
        const filesWithMockData = [];
        
        componentFiles.forEach(file => {
          const filePath = path.join(process.cwd(), file);
          if (fs.existsSync(filePath)) {
            const content = fs.readFileSync(filePath, 'utf8');
            if (content.includes('mockData') || content.includes('MOCK_') || content.includes('placeholder')) {
              filesWithMockData.push(file);
            }
          }
        });
        
        if (filesWithMockData.length > 0) {
          throw new Error(`Files contain mock data references: ${filesWithMockData.join(', ')}`);
        }
        return true;
      }
    },
    {
      name: 'Error Handling',
      check: () => {
        const hookFile = path.join(process.cwd(), 'src/hooks/use-competitive-analysis.ts');
        if (fs.existsSync(hookFile)) {
          const content = fs.readFileSync(hookFile, 'utf8');
          if (!content.includes('error') || !content.includes('catch')) {
            throw new Error('Competitive analysis hook missing proper error handling');
          }
        }
        return true;
      }
    },
    {
      name: 'TypeScript Types',
      check: () => {
        const typesFile = path.join(process.cwd(), 'src/types/enhanced-analysis.ts');
        if (!fs.existsSync(typesFile)) {
          throw new Error('Missing TypeScript types file for competitive analysis');
        }
        return true;
      }
    }
  ];
  
  let passedChecks = 0;
  
  for (const { name, check } of checks) {
    try {
      check();
      log(`✅ ${name}`, 'green');
      passedChecks++;
    } catch (error) {
      log(`❌ ${name}: ${error.message}`, 'red');
    }
  }
  
  log(`\n📊 Validation Results: ${passedChecks}/${checks.length} checks passed`, 
      passedChecks === checks.length ? 'green' : 'yellow');
  
  return passedChecks === checks.length;
}

function generateBuildReport() {
  log('\n📋 Generating build report...', 'blue');
  
  const report = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    competitiveAnalysisVersion: '2.0.0',
    components: {
      dashboard: fs.existsSync(path.join(process.cwd(), 'src/components/competitive-dashboard.tsx')),
      charts: fs.existsSync(path.join(process.cwd(), 'src/components/competitive-analysis-charts.tsx')),
      trends: fs.existsSync(path.join(process.cwd(), 'src/components/competitive-trend-visualization.tsx')),
      hooks: fs.existsSync(path.join(process.cwd(), 'src/hooks/use-competitive-analysis.ts')),
    },
    dependencies: {
      recharts: require('../package.json').dependencies.recharts || 'missing',
      lucideReact: require('../package.json').dependencies['lucide-react'] || 'missing',
    },
    environmentVariables: {
      apiUrl: !!process.env.NEXT_PUBLIC_API_URL,
      apiKey: !!process.env.NEXT_PUBLIC_API_KEY,
    }
  };
  
  const reportPath = path.join(process.cwd(), 'competitive-analysis-build-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  log(`📄 Build report saved to: ${reportPath}`, 'cyan');
  return report;
}

function main() {
  log('🚀 Starting competitive analysis build validation...', 'magenta');
  
  try {
    // Run main validation
    validateCompetitiveAnalysisBuild();
    
    // Run production readiness checks
    const isProductionReady = validateProductionReadiness();
    
    // Generate build report
    const report = generateBuildReport();
    
    if (isProductionReady) {
      log('\n🎉 Competitive analysis build validation completed successfully!', 'green');
      log('✅ All components are ready for production deployment', 'green');
      process.exit(0);
    } else {
      log('\n⚠️  Build validation completed with warnings', 'yellow');
      log('🔧 Please fix the issues above before deploying to production', 'yellow');
      process.exit(1);
    }
    
  } catch (error) {
    log(`\n❌ Build validation failed: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  validateProductionReadiness,
  generateBuildReport,
};