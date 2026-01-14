# 🤖 AI-Powered GenAI Test Case Generator and Executor

[![Playwright](https://img.shields.io/badge/Playwright-45ba4b?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![AI](https://img.shields.io/badge/AI_Powered-FF6F00?style=for-the-badge&logo=ai&logoColor=white)](https://groq.com)

An intelligent, end-to-end test automation system that uses **GenAI** to automatically generate and execute Playwright test cases from any web application.

## 🌟 Features

- **🔍 Intelligent UI Extraction**: Automatically scrapes and analyzes web applications to extract testable elements
- **🧠 AI-Powered Test Generation**: Uses LLM (Groq/HuggingFace/OpenAI) to generate comprehensive test scenarios
- **💻 Automated Code Generation**: Converts test cases into production-ready Playwright scripts
- **🚀 Autonomous Execution**: Runs generated tests with full Playwright capabilities
- **📊 Rich Reporting**: Generates beautiful HTML reports with test results and metrics
- **🎯 Agent-Based Architecture**: Modular design with specialized agents for each task

## 📋 Table of Contents

- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [Agent Details](#-agent-details)
- [Examples](#-examples)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

## 🏗️ Architecture

This project follows an **agent-based architecture** where specialized agents handle different aspects of the testing pipeline:

```
┌─────────────────────────────────────────────────────────────┐
│                     AI Test Orchestrator                     │
└─────────────────────────────────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
   ┌──────────┐       ┌──────────┐       ┌──────────┐
   │ UIAgent  │──────▶│ TestCase │──────▶│   Code   │
   │          │       │  Agent   │       │  Agent   │
   └──────────┘       └──────────┘       └──────────┘
         │                   │                   │
         │                   ▼                   ▼
         │            ┌──────────┐       ┌──────────┐
         │            │   JSON   │       │ .spec.js │
         │            │  Storage │       │  Files   │
         │            └──────────┘       └──────────┘
         │                                      │
         │                                      ▼
         │                              ┌──────────┐
         │                              │ Executor │
         │                              │  Agent   │
         │                              └──────────┘
         │                                      │
         └──────────────────────┐              ▼
                                │       ┌──────────┐
                                └──────▶│  Report  │
                                        │  Agent   │
                                        └──────────┘
```

### Agent Responsibilities

1. **UIAgent**: Extracts UI elements (buttons, inputs, links, forms)
2. **TestCaseAgent**: Generates test scenarios using AI
3. **CodeAgent**: Converts test cases to Playwright code
4. **ExecutorAgent**: Runs tests and captures results
5. **ReportAgent**: Creates comprehensive HTML reports

## ✅ Prerequisites

- **Node.js**: v16.x or higher
- **npm**: v7.x or higher
- **API Key**: Groq, HuggingFace, or OpenAI API key

## 📦 Installation

### 1. Clone or Download the Project

```bash
cd ai_testcase_generator_executor
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Install Playwright Browsers

```bash
npx playwright install chromium
```

## ⚙️ Configuration

### 1. Create Environment File

Copy the example environment file:

```bash
cp .env.example .env
```

### 2. Configure API Keys

Edit `.env` and add your API credentials:

#### Option A: Using Groq (Recommended - Free & Fast)

```env
LLM_PROVIDER=groq
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=mixtral-8x7b-32768
```

**Get Groq API Key**: https://console.groq.com/

#### Option B: Using HuggingFace

```env
LLM_PROVIDER=huggingface
HUGGINGFACE_API_KEY=your_huggingface_api_key_here
HUGGINGFACE_MODEL=mistralai/Mixtral-8x7B-Instruct-v0.1
```

**Get HuggingFace Token**: https://huggingface.co/settings/tokens

#### Option C: Using OpenAI

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-3.5-turbo
```

### 3. Configure Target Application

```env
TARGET_URL=https://example.com
```

### 4. Test Generation Settings

```env
MAX_TEST_CASES=10
INCLUDE_NEGATIVE_TESTS=true
INCLUDE_EDGE_CASES=true
```

## 🚀 Usage

### Basic Usage

Run with a target URL:

```bash
node index.js https://example.com
```

Or use the URL from `.env`:

```bash
npm start
```

### Advanced Options

```bash
# Run with browser visible (headed mode)
node index.js https://example.com --headed

# Take screenshots during extraction
node index.js https://example.com --screenshot

# Automatically open report after execution
node index.js https://example.com --open-report

# Combine options
node index.js https://example.com --headed --screenshot --open-report
```

### Run Only Tests (Skip Generation)

```bash
npm test
```

### View Reports

```bash
npm run report
```

## 📁 Project Structure

```
ai_testcase_generator_executor/
├── src/
│   ├── agents/
│   │   ├── uiAgent.js          # UI element extraction
│   │   ├── testCaseAgent.js    # AI test case generation
│   │   ├── codeAgent.js        # Playwright code generation
│   │   ├── executorAgent.js    # Test execution
│   │   └── reportAgent.js      # Report generation
│   └── utils/
│       ├── llmClient.js        # Universal LLM client
│       └── promptTemplates.js   # AI prompts
├── tests/
│   └── generated/              # Auto-generated test files
├── testcases/
│   └── testcases.json          # Generated test cases
├── playwright-report/          # Playwright HTML reports
├── test-summary.html           # Custom summary report
├── playwright.config.js        # Playwright configuration
├── index.js                    # Main orchestrator
├── package.json
├── .env                        # Environment variables (create from .env.example)
└── README.md
```

## 🤖 Agent Details

### 1. UIAgent

**Purpose**: Extract testable elements from web pages

**Capabilities**:
- Navigates to target URL
- Extracts buttons, inputs, links, forms
- Captures page metadata
- Takes screenshots

**Output**: Structured JSON with UI elements

### 2. TestCaseAgent

**Purpose**: Generate test scenarios using AI

**Capabilities**:
- Analyzes UI structure
- Creates positive/negative/edge test cases
- Prioritizes test scenarios
- Stores tests in JSON format

**Output**: `testcases/testcases.json`

### 3. CodeAgent

**Purpose**: Convert test cases to Playwright code

**Capabilities**:
- Generates production-ready Playwright tests
- Uses best practices and modern syntax
- Includes proper assertions and waits
- Adds descriptive comments

**Output**: `tests/generated/*.spec.js`

### 4. ExecutorAgent

**Purpose**: Execute Playwright tests

**Capabilities**:
- Runs tests programmatically
- Captures screenshots/videos on failure
- Collects test results
- Supports parallel execution

**Output**: Test results and artifacts

### 5. ReportAgent

**Purpose**: Generate comprehensive reports

**Capabilities**:
- Creates custom HTML summary
- Displays pass/fail statistics
- Shows detailed test results
- Provides visual progress indicators

**Output**: `test-summary.html`

## 📸 Examples

### Example Workflow

```bash
$ node index.js https://example.com

╔════════════════════════════════════════════════════════════╗
║   🤖 AI-Powered Test Case Generator and Executor 🤖      ║
╚════════════════════════════════════════════════════════════╝

🎯 Target URL: https://example.com
🕐 Started at: 1/7/2026, 10:30:00 AM

╔════════════════════════════════════════════════════════════╗
║  STEP 1: UI EXTRACTION                                     ║
╚════════════════════════════════════════════════════════════╝

🌐 UIAgent: Initializing browser...
✅ Browser initialized
🔍 UIAgent: Navigating to https://example.com...
✅ Page loaded successfully

📊 Extraction Summary:
   - Buttons: 5
   - Input Fields: 3
   - Links: 12
   - Headings: 8

╔════════════════════════════════════════════════════════════╗
║  STEP 2: TEST CASE GENERATION                              ║
╚════════════════════════════════════════════════════════════╝

🧠 TestCaseAgent: Generating test cases using AI...
🤖 Calling GROQ API...
✅ LLM response received successfully
✅ Generated 10 test cases

╔════════════════════════════════════════════════════════════╗
║  STEP 3: CODE GENERATION                                   ║
╚════════════════════════════════════════════════════════════╝

💻 CodeAgent: Generating Playwright test scripts...
   Generating: [1/10] TC001 - Verify homepage loads
   ...
✅ Generated 10 test scripts

╔════════════════════════════════════════════════════════════╗
║  STEP 4: TEST EXECUTION                                    ║
╚════════════════════════════════════════════════════════════╝

🚀 ExecutorAgent: Starting test execution...
Running 10 tests using 1 worker
  ✅ TC001 - Verify homepage loads
  ✅ TC002 - Check navigation links
  ...

╔════════════════════════════════════════════════════════════╗
║  STEP 5: REPORT GENERATION                                 ║
╚════════════════════════════════════════════════════════════╝

📄 ReportAgent: Generating test report...
✅ Reports generated successfully

╔════════════════════════════════════════════════════════════╗
║  🎉 EXECUTION COMPLETE                                     ║
╚════════════════════════════════════════════════════════════╝

📊 Final Results:
   ✅ Passed: 8/10
   ❌ Failed: 2/10
   📈 Pass Rate: 80.0%
   ⏱️  Total Time: 45.32s

📄 Reports:
   Custom Report: test-summary.html
   Playwright Report: Run 'npx playwright show-report'

✨ Done!
```

## 🔧 Troubleshooting

### Common Issues

#### 1. API Key Errors

```
Error: API key not found for provider: groq
```

**Solution**: Ensure your `.env` file contains the correct API key for your chosen provider.

#### 2. Playwright Not Installed

```
Error: browserType.launch: Executable doesn't exist
```

**Solution**: Install Playwright browsers:
```bash
npx playwright install chromium
```

#### 3. URL Access Issues

```
Error: Navigation timeout
```

**Solution**:
- Check if the URL is accessible
- Increase timeout in `playwright.config.js`
- Ensure you have internet connection

#### 4. LLM Response Parsing Errors

```
Error: Invalid JSON response from LLM
```

**Solution**:
- Try a different LLM model
- Adjust temperature in `llmClient.js`
- Check API quotas and limits

### Debug Mode

Run with environment variables for debugging:

```bash
DEBUG=pw:api node index.js https://example.com
```

## 🎯 Best Practices

1. **Start with Simple Pages**: Test on simpler websites first
2. **Review Generated Tests**: Always review AI-generated code before production use
3. **Adjust Test Count**: Start with fewer test cases (5-10) for faster iteration
4. **Use Groq for Development**: It's free and fast for testing
5. **Version Control**: Commit your `.env.example` but never `.env`

## 🛠️ Customization

### Modify Test Generation

Edit [src/utils/promptTemplates.js](src/utils/promptTemplates.js) to customize how tests are generated:

```javascript
export function generateTestCasePrompt(uiData) {
  // Customize your prompt here
}
```

### Add New LLM Providers

Edit [src/utils/llmClient.js](src/utils/llmClient.js):

```javascript
case 'your-provider':
  this.apiKey = process.env.YOUR_API_KEY;
  // Add your implementation
  break;
```

### Customize Reports

Edit [src/agents/reportAgent.js](src/agents/reportAgent.js) to modify the HTML report template.

## 📝 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- **Playwright** - Modern web testing framework
- **Groq** - Fast LLM inference
- **HuggingFace** - Open-source AI models
- **OpenAI** - Advanced language models

## 📞 Support

For issues and questions:
- Check the [Troubleshooting](#-troubleshooting) section
- Review [examples](#-examples)
- Open an issue on GitHub

---

**Made with ❤️ by SDET AI Engineers**

*Automate intelligently, test comprehensively.*
