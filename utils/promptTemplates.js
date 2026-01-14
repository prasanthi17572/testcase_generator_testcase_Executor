/**
 * Prompt Templates for AI Test Generation
 * Contains structured prompts for different AI agents
 */

/**
 * Generate prompt for test case generation from UI elements
 * @param {object} uiData - Extracted UI data
 * @returns {string} - Formatted prompt
 */
export function generateTestCasePrompt(uiData) {
  const { url, elements } = uiData;

  return `You are an expert QA engineer. Generate comprehensive test cases for the following web application.

URL: ${url}

EXTRACTED UI ELEMENTS:
${JSON.stringify(elements, null, 2)}

INSTRUCTIONS:
1. Generate ${process.env.MAX_TEST_CASES || 10} test cases covering:
   - Positive test scenarios (happy path)
   - Negative test scenarios (invalid inputs, edge cases)
   - UI validation tests
   - Navigation tests
   - Form submission tests (if applicable)

2. Each test case must have:
   - id: unique identifier (e.g., TC001, TC002)
   - title: clear test case title
   - description: detailed test description
   - steps: array of test steps
   - expectedResult: expected outcome
   - type: "positive", "negative", or "edge"
   - priority: "high", "medium", or "low"

3. Base test cases on actual UI elements found
4. Make tests realistic and executable

OUTPUT FORMAT (JSON only, no markdown):
{
  "testCases": [
    {
      "id": "TC001",
      "title": "Test case title",
      "description": "Test description",
      "steps": [
        "Step 1",
        "Step 2"
      ],
      "expectedResult": "Expected outcome",
      "type": "positive",
      "priority": "high"
    }
  ]
}

Generate ONLY valid JSON, no additional text.`;
}

/**
 * Generate prompt for converting test case to Playwright code
 * @param {object} testCase - Single test case object
 * @param {string} url - Target URL
 * @returns {string} - Formatted prompt
 */
export function generatePlaywrightCodePrompt(testCase, url) {
  return `You are an expert Playwright automation engineer. Convert the following test case into a complete Playwright test script.

TEST CASE:
${JSON.stringify(testCase, null, 2)}

TARGET URL: ${url}

REQUIREMENTS:
1. Generate a complete, runnable Playwright test
2. Use modern Playwright syntax with async/await
3. Include proper assertions
4. Use page object locators (getByRole, getByText, getByLabel, getByPlaceholder)
5. Add meaningful comments
6. Handle waits and timeouts appropriately
7. Include try-catch for error handling where needed
8. Use best practices for test stability

TEMPLATE STRUCTURE:
\`\`\`javascript
import { test, expect } from '@playwright/test';

test('${testCase.title}', async ({ page }) => {
  // Test implementation here
  await page.goto('${url}');

  // Add test steps based on the test case

  // Assertions
});
\`\`\`

Generate ONLY the JavaScript code, no additional explanations. Make it production-ready.`;
}

/**
 * Generate system prompt for general AI interactions
 * @returns {string} - System prompt
 */
export function getSystemPrompt() {
  return `You are an expert software testing and automation engineer.
You specialize in:
- Test case design and generation
- Playwright automation
- Web application testing
- Quality assurance best practices

Always provide precise, actionable, and well-structured outputs.
When generating JSON, ensure it's valid and properly formatted.
When generating code, ensure it's clean, commented, and follows best practices.`;
}

/**
 * Generate prompt for refining/fixing generated code
 * @param {string} code - The code to refine
 * @param {string} error - Error message if any
 * @returns {string} - Refinement prompt
 */
export function generateCodeRefinementPrompt(code, error) {
  return `Fix the following Playwright test code. It has an error:

ERROR: ${error}

CODE:
${code}

Provide the corrected code ONLY, no explanations.`;
}

export default {
  generateTestCasePrompt,
  generatePlaywrightCodePrompt,
  getSystemPrompt,
  generateCodeRefinementPrompt
};
