import fs from 'fs/promises';
import path from 'path';
import LLMClient from '../../utils/llmClient.js';
import { generateTestCasePrompt } from '../../utils/promptTemplates.js';

/**
 * Test Case Agent - Generates test cases from UI data using AI
 * Converts extracted UI elements into structured test scenarios
 */
class TestCaseAgent {
  constructor() {
    this.llmClient = new LLMClient();
    this.testCasesPath = path.join(process.cwd(), 'testcases', 'testcases.json');
  }

  /**
   * Generate test cases from UI data
   * @param {object} uiData - Extracted UI data from UIAgent
   * @returns {Promise<object>} - Generated test cases
   */
  async generateTestCases(uiData) {
    try {
      console.log('\n🧠 TestCaseAgent: Generating test cases using AI...');

      // Create prompt from UI data
      const prompt = generateTestCasePrompt(uiData);

      // Call LLM to generate test cases
      const response = await this.llmClient.generateCompletion(prompt, {
        temperature: 0.7,
        maxTokens: 3000
      });

      // Parse JSON response
      let testCaseData;
      try {
        testCaseData = this.llmClient.extractJSON(response);
      } catch (parseError) {
        console.error('❌ Failed to parse LLM response as JSON');
        console.log('Raw response:', response);
        throw new Error('Invalid JSON response from LLM');
      }

      // Validate test cases structure
      if (!testCaseData.testCases || !Array.isArray(testCaseData.testCases)) {
        throw new Error('Invalid test case format: missing testCases array');
      }

      // Add metadata
      const enrichedData = {
        metadata: {
          url: uiData.url,
          generatedAt: new Date().toISOString(),
          totalTestCases: testCaseData.testCases.length,
          llmProvider: this.llmClient.provider,
          llmModel: this.llmClient.model
        },
        testCases: testCaseData.testCases
      };

      // Save to file
      await this.saveTestCases(enrichedData);

      console.log(`✅ Generated ${enrichedData.testCases.length} test cases`);
      this.printTestCaseSummary(enrichedData.testCases);

      return enrichedData;

    } catch (error) {
      console.error('❌ TestCaseAgent: Error generating test cases:', error.message);
      throw error;
    }
  }

  /**
   * Save test cases to JSON file
   * @param {object} testCaseData - Test case data to save
   */
  async saveTestCases(testCaseData) {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.testCasesPath);
      await fs.mkdir(dir, { recursive: true });

      // Write to file
      await fs.writeFile(
        this.testCasesPath,
        JSON.stringify(testCaseData, null, 2),
        'utf-8'
      );

      console.log(`💾 Test cases saved to: ${this.testCasesPath}`);
    } catch (error) {
      console.error('❌ Error saving test cases:', error.message);
      throw error;
    }
  }

  /**
   * Load test cases from file
   * @returns {Promise<object>} - Loaded test cases
   */
  async loadTestCases() {
    try {
      const data = await fs.readFile(this.testCasesPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('❌ Error loading test cases:', error.message);
      throw error;
    }
  }

  /**
   * Print summary of generated test cases
   * @param {array} testCases - Array of test cases
   */
  printTestCaseSummary(testCases) {
    console.log('\n📋 Test Case Summary:');

    const types = testCases.reduce((acc, tc) => {
      acc[tc.type] = (acc[tc.type] || 0) + 1;
      return acc;
    }, {});

    const priorities = testCases.reduce((acc, tc) => {
      acc[tc.priority] = (acc[tc.priority] || 0) + 1;
      return acc;
    }, {});

    console.log('   By Type:');
    Object.entries(types).forEach(([type, count]) => {
      console.log(`     - ${type}: ${count}`);
    });

    console.log('   By Priority:');
    Object.entries(priorities).forEach(([priority, count]) => {
      console.log(`     - ${priority}: ${count}`);
    });

    console.log('\n   Test Cases:');
    testCases.forEach(tc => {
      console.log(`     - [${tc.id}] ${tc.title} (${tc.type}, ${tc.priority})`);
    });
  }

  /**
   * Filter test cases by criteria
   * @param {array} testCases - Array of test cases
   * @param {object} criteria - Filter criteria (type, priority)
   * @returns {array} - Filtered test cases
   */
  filterTestCases(testCases, criteria = {}) {
    return testCases.filter(tc => {
      if (criteria.type && tc.type !== criteria.type) return false;
      if (criteria.priority && tc.priority !== criteria.priority) return false;
      return true;
    });
  }
}

export default TestCaseAgent;
