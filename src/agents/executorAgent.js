import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

/**
 * Executor Agent - Executes Playwright tests programmatically
 * Runs generated test scripts and captures results
 */
class ExecutorAgent {
  constructor() {
    this.testsDir = path.join(process.cwd(), 'tests', 'generated');
    this.resultsPath = path.join(process.cwd(), 'test-results.json');
  }

  /**
   * Execute all generated Playwright tests
   * @param {object} options - Execution options
   * @returns {Promise<object>} - Execution results
   */
  async executeTests(options = {}) {
    try {
      console.log('\n🚀 ExecutorAgent: Starting test execution...');

      // Build Playwright command
      const command = this.buildPlaywrightCommand(options);

      console.log(`📝 Command: ${command}`);
      console.log('⏳ Executing tests (this may take a while)...\n');

      const startTime = Date.now();

      try {
        // Execute Playwright tests
        const { stdout, stderr } = await execAsync(command, {
          cwd: process.cwd(),
          maxBuffer: 10 * 1024 * 1024 // 10MB buffer
        });

        const duration = Date.now() - startTime;

        console.log(stdout);
        if (stderr) {
          console.error(stderr);
        }

        // Parse results
        const results = await this.parseTestResults();
        results.duration = duration;

        console.log('\n✅ Test execution completed');
        this.printExecutionSummary(results);

        return results;

      } catch (error) {
        // Playwright returns non-zero exit code if tests fail
        // This is expected behavior, not an error
        const duration = Date.now() - startTime;

        console.log(error.stdout || '');
        console.error(error.stderr || '');

        const results = await this.parseTestResults();
        results.duration = duration;

        console.log('\n⚠️  Test execution completed with failures');
        this.printExecutionSummary(results);

        return results;
      }

    } catch (error) {
      console.error('❌ ExecutorAgent: Error during test execution:', error.message);
      throw error;
    }
  }

  /**
   * Build Playwright CLI command
   * @param {object} options - Execution options
   * @returns {string} - CLI command
   */
  buildPlaywrightCommand(options) {
    const args = ['npx playwright test'];

    // Add options
    if (options.headed) {
      args.push('--headed');
    }

    if (options.debug) {
      args.push('--debug');
    }

    if (options.reporter) {
      args.push(`--reporter=${options.reporter}`);
    }

    if (options.project) {
      args.push(`--project=${options.project}`);
    }

    if (options.workers) {
      args.push(`--workers=${options.workers}`);
    }

    return args.join(' ');
  }

  /**
   * Parse test results from JSON reporter output
   * @returns {Promise<object>} - Parsed results
   */
  async parseTestResults() {
    try {
      // Try to read results from JSON reporter
      const resultsData = await fs.readFile(this.resultsPath, 'utf-8');
      const results = JSON.parse(resultsData);

      // Extract summary information
      const summary = {
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        duration: 0,
        tests: []
      };

      // Parse Playwright JSON format
      if (results.suites) {
        this.parseSuites(results.suites, summary);
      }

      return summary;

    } catch (error) {
      console.warn('⚠️  Could not parse test results JSON:', error.message);

      // Return basic summary if JSON parsing fails
      return {
        total: 0,
        passed: 0,
        failed: 0,
        skipped: 0,
        duration: 0,
        tests: []
      };
    }
  }

  /**
   * Recursively parse test suites
   * @param {array} suites - Test suites array
   * @param {object} summary - Summary object to populate
   */
  parseSuites(suites, summary) {
    for (const suite of suites) {
      // Parse tests in this suite
      if (suite.specs) {
        for (const spec of suite.specs) {
          summary.total++;

          const testInfo = {
            title: spec.title,
            file: spec.file,
            status: 'unknown'
          };

          if (spec.tests && spec.tests.length > 0) {
            const test = spec.tests[0];
            const result = test.results && test.results[0];

            if (result) {
              testInfo.status = result.status;
              testInfo.duration = result.duration;
              testInfo.error = result.error?.message;

              switch (result.status) {
                case 'passed':
                  summary.passed++;
                  break;
                case 'failed':
                  summary.failed++;
                  break;
                case 'skipped':
                  summary.skipped++;
                  break;
              }
            }
          }

          summary.tests.push(testInfo);
        }
      }

      // Recursively parse nested suites
      if (suite.suites) {
        this.parseSuites(suite.suites, summary);
      }
    }
  }

  /**
   * Print execution summary
   * @param {object} results - Test results
   */
  printExecutionSummary(results) {
    console.log('\n📊 Execution Summary:');
    console.log(`   Total Tests: ${results.total}`);
    console.log(`   ✅ Passed: ${results.passed}`);
    console.log(`   ❌ Failed: ${results.failed}`);
    console.log(`   ⏭️  Skipped: ${results.skipped}`);
    console.log(`   ⏱️  Duration: ${(results.duration / 1000).toFixed(2)}s`);

    if (results.tests && results.tests.length > 0) {
      console.log('\n   Test Details:');
      results.tests.forEach(test => {
        const icon = test.status === 'passed' ? '✅' :
                     test.status === 'failed' ? '❌' : '⏭️';
        console.log(`     ${icon} ${test.title}`);
        if (test.error) {
          console.log(`        Error: ${test.error}`);
        }
      });
    }
  }

  /**
   * Execute a single test file
   * @param {string} testFile - Path to test file
   * @returns {Promise<object>} - Execution results
   */
  async executeSingleTest(testFile) {
    try {
      console.log(`\n🚀 Executing single test: ${testFile}`);

      const command = `npx playwright test "${testFile}"`;
      const { stdout, stderr } = await execAsync(command, {
        cwd: process.cwd()
      });

      console.log(stdout);
      if (stderr) {
        console.error(stderr);
      }

      return { success: true };

    } catch (error) {
      console.log(error.stdout || '');
      console.error(error.stderr || '');
      return { success: false, error: error.message };
    }
  }

  /**
   * Check if Playwright is installed
   * @returns {Promise<boolean>} - True if installed
   */
  async checkPlaywrightInstalled() {
    try {
      await execAsync('npx playwright --version');
      return true;
    } catch (error) {
      return false;
    }
  }
}

export default ExecutorAgent;
