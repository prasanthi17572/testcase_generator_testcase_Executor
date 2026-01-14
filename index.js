#!/usr/bin/env node

console.log('🚀 DEBUG: Script started successfully!');

/**
 * AI-Powered Test Case Generator and Executor
 * Main orchestrator that coordinates all agents
 */

import dotenv from 'dotenv';
import { pathToFileURL } from 'url';
import UIAgent from './src/agents/uiAgent.js';
import TestCaseAgent from './src/agents/testCaseAgent.js';
import CodeAgent from './src/agents/codeAgent.js';
import ExecutorAgent from './src/agents/executorAgent.js';
import ReportAgent from './src/agents/reportAgent.js';

// Load environment variables
dotenv.config();

/**
 * Main orchestration class
 */
class AITestOrchestrator {
  constructor() {
    this.uiAgent = new UIAgent();
    this.testCaseAgent = new TestCaseAgent();
    this.codeAgent = new CodeAgent();
    this.executorAgent = new ExecutorAgent();
    this.reportAgent = new ReportAgent();
  }

  /**
   * Run the complete end-to-end test generation and execution pipeline
   * @param {string} targetUrl - URL of the application to test
   * @param {object} options - Configuration options
   */
  async run(targetUrl, options = {}) {
    const startTime = Date.now();

    try {
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║   🤖 AI-Powered Test Case Generator and Executor 🤖      ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');
      console.log(`🎯 Target URL: ${targetUrl}`);
      console.log(`🕐 Started at: ${new Date().toLocaleString()}\n`);

      // Step 1: Extract UI Elements
      console.log('╔════════════════════════════════════════════════════════════╗');
      console.log('║  STEP 1: UI EXTRACTION                                     ║');
      console.log('╚════════════════════════════════════════════════════════════╝');

      await this.uiAgent.initialize({ headless: options.headless !== false });
      const uiData = await this.uiAgent.extractUIElements(targetUrl);

      // Optional: Take screenshot
      if (options.screenshot) {
        await this.uiAgent.takeScreenshot('screenshots/target-page.png');
      }

      await this.uiAgent.close();

      // Step 2: Generate Test Cases
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║  STEP 2: TEST CASE GENERATION                              ║');
      console.log('╚════════════════════════════════════════════════════════════╝');

      const testCaseData = await this.testCaseAgent.generateTestCases(uiData);

      // Step 3: Generate Playwright Code
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║  STEP 3: CODE GENERATION                                   ║');
      console.log('╚════════════════════════════════════════════════════════════╝');

      // Clean old tests first
      await this.codeAgent.cleanGeneratedTests();

      const generatedFiles = await this.codeAgent.generateTestScripts(
        testCaseData.testCases,
        targetUrl
      );

      console.log(`\n✅ Generated ${generatedFiles.length} test files`);

      // Step 4: Execute Tests
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║  STEP 4: TEST EXECUTION                                    ║');
      console.log('╚════════════════════════════════════════════════════════════╝');

      const executionResults = await this.executorAgent.executeTests({
        headed: options.headed || false,
        workers: options.workers || 1
      });

      // Step 5: Generate Reports
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║  STEP 5: REPORT GENERATION                                 ║');
      console.log('╚════════════════════════════════════════════════════════════╝');

      const reportInfo = await this.reportAgent.generateReport(
        executionResults,
        testCaseData.metadata
      );

      // Final Summary
      const totalTime = Date.now() - startTime;
      this.printFinalSummary(executionResults, totalTime, reportInfo);

      // Open report if requested
      if (options.openReport) {
        await this.reportAgent.openReport();
      }

      return {
        success: true,
        uiData,
        testCases: testCaseData,
        generatedFiles,
        executionResults,
        reportInfo
      };

    } catch (error) {
      console.error('\n❌ Fatal Error:', error.message);
      console.error(error.stack);

      // Cleanup
      try {
        await this.uiAgent.close();
      } catch {}

      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Print final summary
   * @param {object} results - Test execution results
   * @param {number} totalTime - Total execution time
   * @param {object} reportInfo - Report information
   */
  printFinalSummary(results, totalTime, reportInfo) {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  🎉 EXECUTION COMPLETE                                     ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log('📊 Final Results:');
    console.log(`   ✅ Passed: ${results.passed}/${results.total}`);
    console.log(`   ❌ Failed: ${results.failed}/${results.total}`);
    console.log(`   ⏭️  Skipped: ${results.skipped}/${results.total}`);

    const passRate = results.total > 0
      ? ((results.passed / results.total) * 100).toFixed(1)
      : '0';
    console.log(`   📈 Pass Rate: ${passRate}%`);
    console.log(`   ⏱️  Total Time: ${(totalTime / 1000).toFixed(2)}s`);

    console.log('\n📄 Reports:');
    console.log(`   Custom Report: ${reportInfo.customReport}`);
    if (reportInfo.playwrightReport) {
      console.log(`   Playwright Report: Run 'npx playwright show-report'`);
    }

    console.log('\n✨ Done!\n');
  }
}

/**
 * CLI Entry Point
 */
async function main() {
  console.log('🔍 DEBUG: main() function called');
  const args = process.argv.slice(2);
  console.log('🔍 DEBUG: Arguments:', args);

  // Get target URL from args or environment
  const targetUrl = args[0] || process.env.TARGET_URL;
  console.log('🔍 DEBUG: Target URL:', targetUrl);

  if (!targetUrl) {
    console.error('❌ Error: Target URL is required');
    console.log('\nUsage:');
    console.log('  node index.js <URL>');
    console.log('  or set TARGET_URL in .env file');
    console.log('\nExample:');
    console.log('  node index.js https://example.com');
    process.exit(1);
  }

  // Validate URL
  try {
    new URL(targetUrl);
  } catch (error) {
    console.error('❌ Error: Invalid URL format');
    console.log('Please provide a valid URL starting with http:// or https://');
    process.exit(1);
  }

  // Parse options
  const options = {
    headless: !args.includes('--headed'),
    screenshot: args.includes('--screenshot'),
    openReport: args.includes('--open-report'),
    workers: 1
  };

  // Create orchestrator and run
  const orchestrator = new AITestOrchestrator();
  const result = await orchestrator.run(targetUrl, options);

  // Exit with appropriate code
  process.exit(result.success ? 0 : 1);
}

// Run if called directly
console.log('🔍 DEBUG: Checking if script is main module...');
console.log('🔍 DEBUG: import.meta.url:', import.meta.url);
console.log('🔍 DEBUG: process.argv[1]:', process.argv[1]);

const modulePath = pathToFileURL(process.argv[1]).href;
console.log('🔍 DEBUG: converted modulePath:', modulePath);

if (import.meta.url === modulePath) {
  console.log('✅ DEBUG: Running main()...');
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
} else {
  console.log('⚠️ DEBUG: Module loaded but not main, skipping execution');
}

export default AITestOrchestrator;
