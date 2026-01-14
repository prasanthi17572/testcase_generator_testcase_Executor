import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

/**
 * LLM Client - Universal client for multiple LLM providers
 * Supports: Groq, HuggingFace, and OpenAI-compatible APIs
 */
class LLMClient {
  constructor() {
    this.provider = process.env.LLM_PROVIDER || 'groq';
    this.initializeClient();
  }

  initializeClient() {
    switch (this.provider) {

      case 'groq':
        this.apiKey = process.env.GROQ_API_KEY;
        this.model = process.env.GROQ_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct';
        this.endpoint = 'https://api.groq.com/openai/v1/chat/completions';
        console.log("GROQ endpoint:", this.endpoint);
        console.log("GROQ model:", this.model);
        break;

      case 'huggingface':
        this.apiKey = process.env.HUGGINGFACE_API_KEY;
        this.model = process.env.HUGGINGFACE_MODEL || 'mistralai/Mixtral-8x7B-Instruct-v0.1';
        this.endpoint = `https://api-inference.huggingface.co/models/${this.model}`;
        console.log("HuggingFace endpoint:", this.endpoint);
        break;

      case 'openai':
        this.apiKey = process.env.OPENAI_API_KEY;
        this.model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
        this.endpoint =
          (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1') +
          '/chat/completions';
        break;

      default:
        throw new Error(`Unsupported LLM provider: ${this.provider}`);
    }

    if (!this.apiKey) {
      throw new Error(`API key not found for provider: ${this.provider}`);
    }
  }

  async generateCompletion(prompt, options = {}) {
    try {
      console.log(`\n🤖 Calling ${this.provider.toUpperCase()} API...`);
      console.log("Prompt length:", prompt.length);

      const response = await this.callLLMAPI(prompt, options);
      console.log('✅ LLM response received successfully');
      return response;

    } catch (error) {
      console.error(
        `❌ Error calling ${this.provider} API:`,
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async callLLMAPI(prompt, options) {
    const temperature = options.temperature ?? 0.7;
    const maxTokens = options.maxTokens ?? 2000;

    // ---------------- HUGGINGFACE ----------------
    if (this.provider === 'huggingface') {
      const response = await axios.post(
        this.endpoint,
        {
          inputs: prompt,
          parameters: {
            temperature,
            max_new_tokens: maxTokens,
            return_full_text: false
          }
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data?.error) {
        throw new Error(response.data.error);
      }

      return (
        response.data[0]?.generated_text ||
        response.data.generated_text ||
        JSON.stringify(response.data)
      );
    }

    // ---------------- GROQ / OPENAI ----------------
    const response = await axios.post(
      this.endpoint,
      {
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert QA engineer who generates clear, structured test cases.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature
        // ❌ max_tokens REMOVED (causes 400 for Gemma)
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.choices[0].message.content;
  }

  extractJSON(response) {
    try {
      return JSON.parse(response);
    } catch {
      const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) return JSON.parse(jsonMatch[1]);

      const objectMatch = response.match(/\{[\s\S]*\}/);
      const arrayMatch = response.match(/\[[\s\S]*\]/);

      if (objectMatch) return JSON.parse(objectMatch[0]);
      if (arrayMatch) return JSON.parse(arrayMatch[0]);

      throw new Error('Could not extract valid JSON from LLM response');
    }
  }
}

export default LLMClient;
