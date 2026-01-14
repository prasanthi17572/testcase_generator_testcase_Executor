import fs from 'fs/promises';
import path from 'path';

/**
 * Report Agent - Generates comprehensive test reports
 * Collects and formats test execution results
 */
class ReportAgent {
  constructor() {
    this.reportDir = path.join(process.cwd(), 'playwright-report');
    this.resultsPath = path.join(process.cwd(), 'test-results.json');
    this.customReportPath = path.join(process.cwd(), 'test-summary.html');
  }

  /**
   * Generate comprehensive test report
   * @param {object} results - Test execution results
   * @param {object} metadata - Additional metadata
   * @returns {Promise<object>} - Report information
   */
  async generateReport(results, metadata = {}) {
    try {
      console.log('\n📄 ReportAgent: Generating test report...');

      // Generate custom HTML summary
      await this.generateHTMLSummary(results, metadata);

      // Check for Playwright HTML report
      const playwrightReportExists = await this.checkPlaywrightReport();

      const reportInfo = {
        customReport: this.customReportPath,
        playwrightReport: playwrightReportExists ? this.reportDir : null,
        results: results,
        generatedAt: new Date().toISOString()
      };

      console.log('✅ Reports generated successfully');
      this.printReportLocations(reportInfo);

      return reportInfo;

    } catch (error) {
      console.error('❌ ReportAgent: Error generating report:', error.message);
      throw error;
    }
  }

  /**
   * Generate custom HTML summary report
   * @param {object} results - Test results
   * @param {object} metadata - Additional metadata
   */
  async generateHTMLSummary(results, metadata) {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Test Execution Summary</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .header p {
            font-size: 1.1em;
            opacity: 0.9;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            transition: transform 0.2s;
        }
        .stat-card:hover {
            transform: translateY(-5px);
        }
        .stat-number {
            font-size: 2.5em;
            font-weight: bold;
            margin: 10px 0;
        }
        .stat-label {
            color: #666;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .passed { color: #28a745; }
        .failed { color: #dc3545; }
        .skipped { color: #ffc107; }
        .total { color: #007bff; }
        .content {
            padding: 30px;
        }
        .section {
            margin-bottom: 30px;
        }
        .section-title {
            font-size: 1.5em;
            margin-bottom: 15px;
            color: #333;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
        }
        .test-list {
            list-style: none;
        }
        .test-item {
            background: #f8f9fa;
            padding: 15px;
            margin-bottom: 10px;
            border-radius: 5px;
            border-left: 4px solid #ccc;
            transition: all 0.2s;
        }
        .test-item:hover {
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .test-item.passed {
            border-left-color: #28a745;
        }
        .test-item.failed {
            border-left-color: #dc3545;
        }
        .test-item.skipped {
            border-left-color: #ffc107;
        }
        .test-title {
            font-weight: bold;
            margin-bottom: 5px;
        }
        .test-file {
            color: #666;
            font-size: 0.9em;
        }
        .test-error {
            color: #dc3545;
            font-size: 0.9em;
            margin-top: 10px;
            padding: 10px;
            background: #fee;
            border-radius: 4px;
        }
        .metadata {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 5px;
        }
        .metadata-item {
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
        }
        .metadata-label {
            font-weight: bold;
            color: #666;
        }
        .footer {
            text-align: center;
            padding: 20px;
            background: #f8f9fa;
            color: #666;
        }
        .progress-bar {
            height: 30px;
            background: #e9ecef;
            border-radius: 15px;
            overflow: hidden;
            margin: 20px 0;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #28a745, #20c997);
            transition: width 0.3s;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🤖 AI-Powered Test Execution Report</h1>
            <p>Generated on ${new Date().toLocaleString()}</p>
        </div>

        <div class="summary">
            <div class="stat-card">
                <div class="stat-label">Total Tests</div>
                <div class="stat-number total">${results.total || 0}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Passed</div>
                <div class="stat-number passed">${results.passed || 0}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Failed</div>
                <div class="stat-number failed">${results.failed || 0}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Skipped</div>
                <div class="stat-number skipped">${results.skipped || 0}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Duration</div>
                <div class="stat-number">${((results.duration || 0) / 1000).toFixed(1)}s</div>
            </div>
        </div>

        ${results.total > 0 ? `
        <div style="padding: 0 30px;">
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${((results.passed / results.total) * 100).toFixed(1)}%">
                    ${((results.passed / results.total) * 100).toFixed(1)}% Pass Rate
                </div>
            </div>
        </div>
        ` : ''}

        <div class="content">
            ${metadata.url ? `
            <div class="section">
                <div class="section-title">📌 Test Configuration</div>
                <div class="metadata">
                    <div class="metadata-item">
                        <span class="metadata-label">Target URL:</span>
                        <span>${metadata.url}</span>
                    </div>
                    ${metadata.llmProvider ? `
                    <div class="metadata-item">
                        <span class="metadata-label">LLM Provider:</span>
                        <span>${metadata.llmProvider}</span>
                    </div>
                    ` : ''}
                    ${metadata.llmModel ? `
                    <div class="metadata-item">
                        <span class="metadata-label">LLM Model:</span>
                        <span>${metadata.llmModel}</span>
                    </div>
                    ` : ''}
                    ${metadata.totalTestCases ? `
                    <div class="metadata-item">
                        <span class="metadata-label">Generated Test Cases:</span>
                        <span>${metadata.totalTestCases}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
            ` : ''}

            ${results.tests && results.tests.length > 0 ? `
            <div class="section">
                <div class="section-title">📋 Test Results</div>
                <ul class="test-list">
                    ${results.tests.map(test => `
                    <li class="test-item ${test.status}">
                        <div class="test-title">
                            ${test.status === 'passed' ? '✅' : test.status === 'failed' ? '❌' : '⏭️'}
                            ${test.title}
                        </div>
                        <div class="test-file">${test.file || 'N/A'}</div>
                        ${test.duration ? `<div class="test-file">Duration: ${test.duration}ms</div>` : ''}
                        ${test.error ? `<div class="test-error"><strong>Error:</strong> ${test.error}</div>` : ''}
                    </li>
                    `).join('')}
                </ul>
            </div>
            ` : ''}
        </div>

        <div class="footer">
            <p>Generated by AI-Powered Test Case Generator and Executor</p>
            <p>Powered by Playwright & GenAI</p>
        </div>
    </div>
</body>
</html>`;

    await fs.writeFile(this.customReportPath, html, 'utf-8');
    console.log(`📄 Custom HTML report: ${this.customReportPath}`);
  }

  /**
   * Check if Playwright HTML report exists
   * @returns {Promise<boolean>} - True if report exists
   */
  async checkPlaywrightReport() {
    try {
      await fs.access(this.reportDir);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Print report locations
   * @param {object} reportInfo - Report information
   */
  printReportLocations(reportInfo) {
    console.log('\n📊 Report Locations:');
    console.log(`   📄 Custom Summary: ${reportInfo.customReport}`);

    if (reportInfo.playwrightReport) {
      console.log(`   🎭 Playwright Report: ${reportInfo.playwrightReport}`);
      console.log(`      View with: npx playwright show-report`);
    }
  }

  /**
   * Generate JSON report
   * @param {object} results - Test results
   * @param {string} outputPath - Output file path
   */
  async generateJSONReport(results, outputPath) {
    try {
      await fs.writeFile(
        outputPath,
        JSON.stringify(results, null, 2),
        'utf-8'
      );
      console.log(`📄 JSON report saved: ${outputPath}`);
    } catch (error) {
      console.error('Error saving JSON report:', error.message);
    }
  }

  /**
   * Open HTML report in browser
   */
  async openReport() {
    try {
      const { exec } = await import('child_process');
      const { promisify } = await import('util');
      const execAsync = promisify(exec);

      // Try to open the custom report
      const command = process.platform === 'win32'
        ? `start "" "${this.customReportPath}"`
        : process.platform === 'darwin'
        ? `open "${this.customReportPath}"`
        : `xdg-open "${this.customReportPath}"`;

      await execAsync(command);
      console.log('🌐 Report opened in browser');
    } catch (error) {
      console.log('Could not open report automatically');
      console.log(`Please open manually: ${this.customReportPath}`);
    }
  }
}

export default ReportAgent;
