const timeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS) || 20000;

function readText(value) {
  if (!value || typeof value !== 'object') return '';
  if (Array.isArray(value)) return value.map(readText).filter(Boolean).join('\n');
  const record = value;
  if (typeof record.text === 'string') return record.text;
  if (Array.isArray(record.content)) return record.content.map(readText).filter(Boolean).join('\n');
  if (Array.isArray(record.output)) return record.output.map(readText).filter(Boolean).join('\n');
  if (Array.isArray(record.candidates)) return record.candidates.map(candidate => readText(candidate?.content)).filter(Boolean).join('\n');
  if (Array.isArray(record.parts)) return record.parts.map(readText).filter(Boolean).join('\n');
  return '';
}

async function requestJson(url, init) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(response.status === 429 ? 'AI provider is rate limited.' : 'AI provider request failed.');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  return data;
}

async function claude(prompt, context) {
  if (!process.env.CLAUDE_API_KEY) throw Object.assign(new Error('Claude is not configured.'), { status: 503 });
  const data = await requestJson('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.CLAUDE_API_KEY, 'anthropic-version': process.env.ANTHROPIC_VERSION || '2023-06-01' },
    body: JSON.stringify({ model: process.env.CLAUDE_MODEL || 'claude-sonnet-5-5', max_tokens: 1400, system: 'You are SiteBridge operational intelligence. Use only the supplied, authorized project context. Identify uncertainty, never invent facts, and never claim to have changed records.', messages: [{ role: 'user', content: `Question: ${prompt}\n\nAuthorized project context (JSON): ${JSON.stringify(context)}` }] }),
  });
  const output = Array.isArray(data.content) ? data.content.map(item => item.type === 'text' ? item.text : '').filter(Boolean).join('\n') : '';
  return { output, model: data.model || process.env.CLAUDE_MODEL || 'claude-sonnet-4-5', usage: { inputTokens: data.usage?.input_tokens || 0, outputTokens: data.usage?.output_tokens || 0 } };
}

async function gemini(prompt, context, image) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
  if (!apiKey) throw Object.assign(new Error('Gemini is not configured.'), { status: 503 });
  const primaryModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const fallbackModel = process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite';
  const parts = [{ text: `Analyze the construction operations material. Do not claim document authenticity or change records.\nQuestion: ${prompt}\nAuthorized context: ${JSON.stringify(context)}` }];
  if (image) parts.push({ inline_data: { mime_type: image.mimeType, data: image.data } });
  const payload = JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { maxOutputTokens: 1400 } });

  const callModel = async (model) => {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: payload,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const data = await response.json().catch(() => ({}));
    return { response, data, model };
  };

  let response, data, model = primaryModel;
  try {
    ({ response, data, model } = await callModel(primaryModel));
  } catch (err) {
    if (fallbackModel && fallbackModel !== primaryModel) {
      ({ response, data, model } = await callModel(fallbackModel));
    } else {
      throw err;
    }
  }
  if (!response.ok && (response.status === 503 || response.status === 429) && fallbackModel && fallbackModel !== primaryModel) {
    ({ response, data, model } = await callModel(fallbackModel));
  }
  if (!response.ok) {
    const error = new Error(response.status === 429 ? 'AI provider is rate limited.' : 'AI provider request failed.');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  return { output: readText(data.candidates?.[0]?.content), model, usage: { inputTokens: data.usageMetadata?.promptTokenCount || 0, outputTokens: data.usageMetadata?.candidatesTokenCount || 0 } };
}

async function agentPlatform(prompt, context) {
  const apiKey = process.env.AGENT_PLATFORM_API_KEY;
  if (!apiKey) throw Object.assign(new Error('Google Agent Platform is not configured.'), { status: 503 });
  const model = process.env.AGENT_PLATFORM_MODEL || 'gemini-3.8-flash';
  const endpoint = `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
  const data = await requestJson(endpoint, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: 'You are SiteBridge workflow planner running through Google Agent Platform. Produce a concise, ordered, non-executing operations workflow. Identify approvals and risks. Never change attendance, money, approvals, or user records.' }] },
      contents: [{ role: 'user', parts: [{ text: `Prepare a multi-step operational workflow.\nRequest: ${prompt}\nAuthorized project context: ${JSON.stringify(context)}` }] }],
      generationConfig: { maxOutputTokens: 1600, responseMimeType: 'application/json' },
    }),
  });
  return { output: readText(data.candidates?.[0]?.content), model, usage: { inputTokens: data.usageMetadata?.promptTokenCount || 0, outputTokens: data.usageMetadata?.candidatesTokenCount || 0 } };
}

async function siteSupport(prompt) {
  const data = await gemini(prompt, {
    product: 'SiteBridge is a construction operations platform that connects company projects, workforce, site attendance, daily logs, materials, and project expenses.',
    guidance: ['Use concise answers grounded in this product information.', 'Do not invent prices, account status, or company data.', 'For account-specific help, direct the visitor to the contact form or sign in.', 'Never request or repeat passwords, CNIC numbers, payment card details, or API keys.'],
    publicPages: ['/features', '/pricing', '/about', '/legal', '/signup', '/login'],
  }, null);
  return { provider: 'gemini', ...data };
}

export async function runAiTask({ task, prompt, context, image }) {
  if (task === 'operational-analysis') return { provider: 'claude', ...(await claude(prompt, context)) };
  if (task === 'multimodal-review') return { provider: 'gemini', ...(await gemini(prompt, context, image)) };
  if (task === 'workflow-draft') return { provider: 'agent-platform', ...(await agentPlatform(prompt, context)) };
  if (task === 'site-support') return siteSupport(prompt);
  throw Object.assign(new Error('Unsupported AI task.'), { status: 400 });
}
