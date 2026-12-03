import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { runAiTask } from '../../backend/server/ai.mjs';

const names = ['CLAUDE_API_KEY', 'CLAUDE_MODEL', 'AGENT_PLATFORM_API_KEY', 'AGENT_PLATFORM_MODEL', 'GEMINI_API_KEY', 'GOOGLE_GENAI_API_KEY', 'GEMINI_MODEL'];
let originalEnv;
let originalFetch;

beforeEach(() => {
  originalEnv = Object.fromEntries(names.map(name => [name, process.env[name]]));
  originalFetch = globalThis.fetch;
});

afterEach(() => {
  for (const name of names) {
    if (originalEnv[name] === undefined) delete process.env[name];
    else process.env[name] = originalEnv[name];
  }
  globalThis.fetch = originalFetch;
});

describe('server-side AI task routing', () => {
  it('sends operational analysis to Claude Messages and tracks returned usage', async () => {
    process.env.CLAUDE_API_KEY = 'test-claude-key';
    let request;
    globalThis.fetch = async (url, options) => {
      request = { url, options };
      return Response.json({ model: 'claude-test-model', content: [{ type: 'text', text: 'Two delays appear in the latest logs.' }], usage: { input_tokens: 80, output_tokens: 12 } });
    };
    const result = await runAiTask({ task: 'operational-analysis', prompt: 'Summarize delays', context: { logs: [] } });
    assert.equal(request.url, 'https://api.anthropic.com/v1/messages');
    assert.equal(request.options.headers['x-api-key'], 'test-claude-key');
    assert.equal(result.provider, 'claude');
    assert.equal(result.usage.inputTokens, 80);
  });

  it('sends multimodal review to Gemini without moving its key to the browser', async () => {
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    let request;
    globalThis.fetch = async (url, options) => {
      request = { url, options };
      return Response.json({ candidates: [{ content: { parts: [{ text: 'The receipt shows cement bags.' }] } }], usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 8 } });
    };
    const result = await runAiTask({ task: 'multimodal-review', prompt: 'Read this delivery', context: {}, image: { mimeType: 'image/png', data: 'AQID' } });
    const payload = JSON.parse(request.options.body);
    assert.match(request.url, /models\/gemini-3\.8-flash:generateContent$/);
    assert.equal(request.options.headers['x-goog-api-key'], 'test-gemini-key');
    assert.equal(payload.contents[0].parts[1].inline_data.data, 'AQID');
    assert.equal(result.provider, 'gemini');
    assert.equal(result.usage.outputTokens, 8);
  });

  it('uses Google Agent Platform express mode for workflow drafts', async () => {
    process.env.AGENT_PLATFORM_API_KEY = 'test-agent-platform-key';
    const calls = [];
    globalThis.fetch = async (url, options) => {
      calls.push({ url, options });
      return Response.json({ candidates: [{ content: { parts: [{ text: '{"steps":["Review the site log","Request manager approval"]}' }] } }], usageMetadata: { promptTokenCount: 28, candidatesTokenCount: 12 } });
    };
    const result = await runAiTask({ task: 'workflow-draft', prompt: 'Prepare a review flow', context: { logs: [] } });
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /^https:\/\/aiplatform\.googleapis\.com\/v1\/publishers\/google\/models\/gemini-3\.8-flash:generateContent$/);
    assert.equal(calls[0].options.headers['x-goog-api-key'], 'test-agent-platform-key');
    assert.equal(result.provider, 'agent-platform');
    assert.match(result.output, /manager approval/);
  });

  it('routes public support chat to the configured Gemini API key', async () => {
    process.env.GOOGLE_GENAI_API_KEY = 'test-google-genai-key';
    let request;
    globalThis.fetch = async (url, options) => {
      request = { url, options };
      return Response.json({ candidates: [{ content: { parts: [{ text: 'SiteBridge connects projects, crews, attendance, and daily records.' }] } }], usageMetadata: { promptTokenCount: 32, candidatesTokenCount: 11 } });
    };
    const result = await runAiTask({ task: 'site-support', prompt: 'What can I manage?', context: {} });
    assert.match(request.url, /generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-3\.8-flash:generateContent$/);
    assert.equal(request.options.headers['x-goog-api-key'], 'test-google-genai-key');
    assert.equal(result.provider, 'gemini');
    assert.match(result.output, /projects, crews, attendance/);
    assert.equal(result.usage.inputTokens, 32);
  });

  it('fails clearly when credentials or task route are unavailable', async () => {
    delete process.env.GEMINI_API_KEY;
    await assert.rejects(runAiTask({ task: 'multimodal-review', prompt: 'Review', context: {}, image: null }), error => error.status === 503);
    await assert.rejects(runAiTask({ task: 'unknown', prompt: 'Review', context: {} }), error => error.status === 400);
  });
});
