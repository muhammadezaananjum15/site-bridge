import { NextRequest, NextResponse } from 'next/server';
import { assistantSchema } from '../../../lib/schemas.js';
import { sameOrigin } from '../../../lib/security.js';

export const runtime = 'nodejs';

function cleanAnswer(value: unknown): string {
  if (typeof value !== 'string') return '';
  let out = '';
  for (let i = 0; i < value.length && out.length < 5000; i += 1) {
    const code = value.charCodeAt(i);
    out += (code >= 32 && code !== 127) || code === 10 ? value[i] : ' ';
  }
  return out.trim();
}

function supportFallback(message: string): string {
  const text = message.toLowerCase();
  if (/price|pricing|cost|plan|subscription/.test(text)) {
    return 'SiteBridge offers Local Contractor, Company Contractor, and Worker plans on the Pricing page. For a custom team quote, use the contact form.';
  }
  if (/attendance|qr|check.?in|worker/.test(text)) {
    return 'SiteBridge attendance connects assigned workers to project shifts using revocable QR codes, Android camera scanning, and USB/Bluetooth scanners.';
  }
  if (/project|log|report|material|expense/.test(text)) {
    return 'SiteBridge keeps projects, daily site logs, workforce, materials, and expenses in one workspace with PDF and WhatsApp report sharing.';
  }
  if (/sign.?up|register|account|login|sign.?in/.test(text)) {
    return 'Create a contractor or labourer account from Get started, or sign in to open your role-specific dashboard.';
  }
  return 'I can help with SiteBridge features, pricing, projects, QR attendance, and account setup. Please do not share passwords, CNIC numbers, or API keys here.';
}

async function callGeminiDirect(message: string): Promise<{ answer: string; provider: string; fallback: boolean } | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
  if (!apiKey) return null;
  const models = [
    process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite',
  ];
  const systemContext = {
    product: 'SiteBridge is a construction operations platform that connects company projects, workforce, QR attendance, daily site logs, materials, and project expenses.',
    guidance: [
      'Use concise, accurate answers grounded in SiteBridge capabilities.',
      'Do not invent prices, account status, or company data.',
      'Never request or repeat passwords, CNIC numbers, payment card details, or API keys.',
    ],
    publicPages: ['/features', '/pricing', '/about', '/legal', '/signup', '/login'],
  };
  const payload = JSON.stringify({
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `You are SiteBridge Support AI. Answer concisely based on the product context.\nQuestion: ${message}\nContext: ${JSON.stringify(systemContext)}`,
          },
        ],
      },
    ],
    generationConfig: { maxOutputTokens: 1000 },
  });

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
          body: payload,
          signal: AbortSignal.timeout(12000),
        }
      );
      if (!res.ok) {
        if (res.status === 503 || res.status === 429) continue;
        return null;
      }
      const data: unknown = await res.json().catch(() => null);
      const parts = (data as { candidates?: { content?: { parts?: { text?: string }[] } }[] })?.candidates?.[0]?.content?.parts;
      const raw = Array.isArray(parts) ? parts.map(p => p?.text || '').filter(Boolean).join('\n') : '';
      const answer = cleanAnswer(raw);
      if (answer) return { answer, provider: 'gemini', fallback: false };
    } catch {
      continue;
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ error: 'Request origin could not be verified.' }, { status: 403 });
  }
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }
  const parsed = assistantSchema.safeParse(input);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Enter a valid question.' }, { status: 400 });
  }

  const base = process.env.AUTH_BACKEND_URL || process.env.BACKEND_URL;
  if (base) {
    try {
      const endpoint = new URL('/api/assistant', base);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: request.headers.get('origin') || '' },
        body: JSON.stringify({ message: parsed.data.message }),
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) {
        return NextResponse.json({ error: 'The assistant is busy right now. Please try again shortly.' }, { status: 429 });
      }
      if (response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const answer = cleanAnswer((body as { answer?: unknown })?.answer);
        if (answer) {
          return NextResponse.json({
            answer,
            provider: (body as { provider?: string })?.provider || 'gemini',
            fallback: Boolean((body as { fallback?: boolean })?.fallback),
          });
        }
      }
    } catch {
      // Fall through to direct Gemini or support fallback if backend proxy fails
    }
  }

  const direct = await callGeminiDirect(parsed.data.message);
  if (direct) return NextResponse.json(direct);

  return NextResponse.json({
    answer: supportFallback(parsed.data.message),
    provider: 'sitebridge-support-fallback',
    fallback: true,
  });
}
