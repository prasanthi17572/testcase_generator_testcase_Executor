import fs from 'fs/promises';
import path from 'path';
import LLMClient from '../../utils/llmClient.js';
import { generatePlaywrightCodePrompt } from '../../utils/promptTemplates.js';

/**
 * Code Agent - Converts test cases to Playwright test scripts
 * Uses AI to generate executable automation code
 */
class CodeAgent {
  constructor() {
    this.llmClient = new LLMClient();
    this.testsDir = path.join(process.cwd(), 'tests', 'generated');
  }

  /**
   * Generate Playwright test scripts from test cases
   * @param {array} testCases - Array of test case objects
   * @param {string} targetUrl - Target URL for tests
   * @returns {Promise<array>} - Array of generated file paths
   */
  async generateTestScripts(testCases, targetUrl) {
    try {
      console.log('\n💻 CodeAgent: Generating Playwright test scripts...');

      // Ensure output directory exists
      await fs.mkdir(this.testsDir, { recursive: true });

      const generatedFiles = [];

      // Generate code for each test case
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        console.log(`   Generating: [${i + 1}/${testCases.length}] ${testCase.id} - ${testCase.title}`);

        try {
          const code = await this.generateSingleTest(testCase, targetUrl);
          const filePath = await this.saveTestScript(testCase, code);
          generatedFiles.push(filePath);
        } catch (error) {
          console.error(`   ❌ Failed to generate ${testCase.id}:`, error.message);
          // Continue with next test case
        }
      }

      console.log(`\n✅ Generated ${generatedFiles.length} test scripts`);
      return generatedFiles;

    } catch (error) {
      console.error('❌ CodeAgent: Error generating test scripts:', error.message);
      throw error;
    }
  }

  /**
   * Generate code for a single test case
   * @param {object} testCase - Test case object
   * @param {string} targetUrl - Target URL
   * @returns {Promise<string>} - Generated Playwright code
   */
  async generateSingleTest(testCase, targetUrl) {
    try {
      // Create prompt for code generation
      const prompt = generatePlaywrightCodePrompt(testCase, targetUrl);

      // Call LLM to generate code
      const response = await this.llmClient.generateCompletion(prompt, {
        temperature: 0.3, // Lower temperature for more deterministic code
        maxTokens: 2000
      });

      // Extract code from response
      const code = this.extractCode(response);

      return code;

    } catch (error) {
      console.error(`Error generating code for ${testCase.id}:`, error.message);
      throw error;
    }
  }

  /**
   * Extract JavaScript code from LLM response
   * @param {string} response - Raw LLM response
   * @returns {string} - Extracted code
   */
  extractCode(response) {
    // Remove markdown code blocks
    let code = response.trim();

    // Extract from code blocks
    const codeBlockMatch = code.match(/```(?:javascript|js)?\s*([\s\S]*?)\s*```/);
    if (codeBlockMatch) {
      code = codeBlockMatch[1];
    }

    // Ensure it starts with import statement
    if (!code.includes('import') && !code.includes('require')) {
      code = `import { test, expect } from '@playwright/test';\n\n${code}`;
    }

    return code.trim();
  }

  /**
   * Save generated test script to file
   * @param {object} testCase - Test case object
   * @param {string} code - Generated code
   * @returns {Promise<string>} - File path
   */
  async saveTestScript(testCase, code) {
    try {
      // Generate filename from test case ID
      const filename = `${testCase.id.toLowerCase()}.spec.js`;
      const filePath = path.join(this.testsDir, filename);

      // Add header comment
      const header = `/**
 * Test Case ID: ${testCase.id}
 * Title: ${testCase.title}
 * Type: ${testCase.type}
 * Priority: ${testCase.priority}
 * Generated: ${new Date().toISOString()}
 *
 * Description: ${testCase.description}
 */\n\n`;

      const fullCode = header + code;

      // Write to file
      await fs.writeFile(filePath, fullCode, 'utf-8');

      return filePath;

    } catch (error) {
      console.error(`Error saving test script for ${testCase.id}:`, error.message);
      throw error;
    }
  }

  /**
   * Clean up generated tests directory
   */
  async cleanGeneratedTests() {
    try {
      console.log('\n🧹 CodeAgent: Cleaning generated tests directory...');

      const files = await fs.readdir(this.testsDir);

      for (const file of files) {
        if (file.endsWith('.spec.js')) {
          await fs.unlink(path.join(this.testsDir, file));
        }
      }

      console.log('✅ Cleaned up old test files');
    } catch (error) {
      // Directory might not exist, ignore error
      if (error.code !== 'ENOENT') {
        console.error('Error cleaning tests directory:', error.message);
      }
    }
  }

  /**
   * Validate generated test script syntax
   * @param {string} code - JavaScript code to validate
   * @returns {boolean} - True if valid
   */
  validateTestScript(code) {
    try {
      // Basic validation checks
      const hasImport = code.includes('import') || code.includes('require');
      const hasTest = code.includes('test(') || code.includes('test.describe');
      const hasAsync = code.includes('async');
      const hasPage = code.includes('page');

      return hasImport && hasTest && hasAsync && hasPage;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get list of generated test files
   * @returns {Promise<array>} - Array of file paths
   */
  async getGeneratedTests() {
    try {
      const files = await fs.readdir(this.testsDir);
      return files
        .filter(file => file.endsWith('.spec.js'))
        .map(file => path.join(this.testsDir, file));
    } catch (error) {
      return [];
    }
  }
}

export default CodeAgent;
