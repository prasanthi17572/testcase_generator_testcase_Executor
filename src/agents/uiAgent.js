import { chromium } from 'playwright';

/**
 * UI Agent - Extracts UI elements and content from web pages
 * Responsible for scraping the target application and collecting testable elements
 */
class UIAgent {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  /**
   * Initialize browser and page
   * @param {object} options - Browser launch options
   */
  async initialize(options = {}) {
    console.log('\n🌐 UIAgent: Initializing browser...');
    this.browser = await chromium.launch({
      headless: options.headless !== false,
      ...options
    });

    this.page = await this.browser.newPage();
    console.log('✅ Browser initialized');
  }

  /**
   * Navigate to URL and extract UI elements
   * @param {string} url - Target URL to analyze
   * @returns {Promise<object>} - Extracted UI data
   */
  async extractUIElements(url) {
    try {
      console.log(`\n🔍 UIAgent: Navigating to ${url}...`);

      // Navigate to the page
      await this.page.goto(url, {
        waitUntil: 'domcontentloaded', // Changed from 'networkidle' for faster loading
        timeout: 60000 // Increased to 60 seconds
      });

      console.log('✅ Page loaded successfully');
      console.log('🔍 UIAgent: Extracting UI elements...');

      // Extract various UI elements
      const uiData = await this.page.evaluate(() => {
        const data = {
          title: document.title,
          url: window.location.href,
          elements: {
            buttons: [],
            inputs: [],
            links: [],
            headings: [],
            forms: [],
            text: []
          }
        };

        // Extract buttons
        document.querySelectorAll('button, input[type="button"], input[type="submit"]').forEach(el => {
          data.elements.buttons.push({
            text: el.innerText || el.value || '',
            type: el.tagName.toLowerCase(),
            id: el.id || '',
            class: el.className || '',
            name: el.name || ''
          });
        });

        // Extract input fields
        document.querySelectorAll('input:not([type="button"]):not([type="submit"]), textarea, select').forEach(el => {
          data.elements.inputs.push({
            type: el.type || el.tagName.toLowerCase(),
            placeholder: el.placeholder || '',
            name: el.name || '',
            id: el.id || '',
            label: el.labels && el.labels[0] ? el.labels[0].innerText : '',
            required: el.required || false
          });
        });

        // Extract links
        document.querySelectorAll('a[href]').forEach(el => {
          const href = el.getAttribute('href');
          if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
            data.elements.links.push({
              text: el.innerText.trim(),
              href: href,
              id: el.id || '',
              class: el.className || ''
            });
          }
        });

        // Extract headings
        document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(el => {
          data.elements.headings.push({
            level: el.tagName.toLowerCase(),
            text: el.innerText.trim()
          });
        });

        // Extract forms
        document.querySelectorAll('form').forEach(el => {
          data.elements.forms.push({
            action: el.action || '',
            method: el.method || 'get',
            id: el.id || '',
            fieldCount: el.querySelectorAll('input, textarea, select').length
          });
        });

        // Extract visible text content (sample)
        const textElements = Array.from(document.querySelectorAll('p, span, div, label'));
        const visibleTexts = textElements
          .map(el => el.innerText.trim())
          .filter(text => text.length > 0 && text.length < 200)
          .slice(0, 20); // Limit to first 20 elements

        data.elements.text = [...new Set(visibleTexts)]; // Remove duplicates

        return data;
      });

      // Log summary
      console.log('\n📊 Extraction Summary:');
      console.log(`   - Page Title: ${uiData.title}`);
      console.log(`   - Buttons: ${uiData.elements.buttons.length}`);
      console.log(`   - Input Fields: ${uiData.elements.inputs.length}`);
      console.log(`   - Links: ${uiData.elements.links.length}`);
      console.log(`   - Headings: ${uiData.elements.headings.length}`);
      console.log(`   - Forms: ${uiData.elements.forms.length}`);
      console.log(`   - Text Elements: ${uiData.elements.text.length}`);

      return uiData;

    } catch (error) {
      console.error('❌ UIAgent: Error extracting UI elements:', error.message);
      throw error;
    }
  }

  /**
   * Take a screenshot of the page
   * @param {string} path - Path to save screenshot
   */
  async takeScreenshot(path) {
    try {
      await this.page.screenshot({ path, fullPage: true });
      console.log(`📸 Screenshot saved: ${path}`);
    } catch (error) {
      console.error('❌ Error taking screenshot:', error.message);
    }
  }

  /**
   * Close browser and cleanup
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('🔒 UIAgent: Browser closed');
    }
  }
}

export default UIAgent;
