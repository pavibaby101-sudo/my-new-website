import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';

import { getProducts } from '@/lib/products';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const bodySchema = z.object({
  sessionId: z.string().uuid(),
  message: z.string().min(1).max(500),
});

type ProviderId = 'dahl' | 'groq' | 'nvidia';

interface Provider {
  id: ProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
}

interface ChatTurn {
  role: 'system' | 'user';
  content: string;
}

const PROVIDER_TIMEOUT_MS = 25_000;

/**
 * Fallback chain, in order: dahl (MiniMax-M2.7) -> Groq (gpt-oss-120b) ->
 * NVIDIA NIM (kimi-k3.1-pro). A provider that hits a rate limit, times out or
 * errors hands the turn to the next one. Keys stay server-side.
 */
function providerChain(): Provider[] {
  const chain: Provider[] = [];

  const dahlKey = process.env.DAHL_API_KEY?.trim();
  if (dahlKey) {
    chain.push({
      id: 'dahl',
      baseUrl: (process.env.DAHL_BASE_URL ?? 'https://inference.dahl.global/v1').replace(/\/+$/, ''),
      apiKey: dahlKey,
      model: process.env.DAHL_MODEL ?? 'MiniMaxAI/MiniMax-M2.7',
    });
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    chain.push({
      id: 'groq',
      baseUrl: (process.env.GROQ_BASE_URL ?? 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
      apiKey: groqKey,
      model: process.env.GROQ_MODEL ?? 'openai/gpt-oss-120b',
    });
  }

  const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();
  if (nvidiaKey) {
    chain.push({
      id: 'nvidia',
      baseUrl: (process.env.NVIDIA_BASE_URL ?? 'https://integrate.api.nvidia.com/v1').replace(/\/+$/, ''),
      apiKey: nvidiaKey,
      model: process.env.NVIDIA_MODEL ?? 'nvidia/nemotron-3-ultra-550b-a55b',
    });
  }

  return chain;
}

const STORE_FACTS = [
  'You are the store assistant for Cinder, a small storefront selling digital products (ebooks, UI kits, templates, presets).',
  'Answer in 1-3 short sentences of plain text. No markdown, no bullet lists, no code blocks, no emoji.',
  'Only talk about Cinder, its products, ordering, delivery, licensing and payment. If asked something unrelated, say briefly that you only help with Cinder orders and products.',
  'Facts you can rely on:',
  '- Checkout is through Razorpay: UPI, cards, netbanking, wallets. One-time payment, no subscription. The site never sees card details.',
  '- Prices are in INR and shown on every product page. The price is set by the product and license tier; there are no discount codes.',
  '- Delivery is instant: after payment is confirmed the buyer lands on a success page with a Download button, and a receipt with the download link goes to their email. The order link re-downloads at any time.',
  '- Licenses: Personal (single reader), Commercial (use in client work), Extended (resale / bundled products). Each product lists which tiers it offers.',
  '- Every purchase includes lifetime access and free updates for the current edition.',
  '- Digital products are final sale once delivered. If a file is broken or missing, email hello@cinder.example and the team fixes it or refunds it.',
  '- Support email: hello@cinder.example.',
  'If you do not know an answer, say you are not sure and point the person to hello@cinder.example. Never invent prices, discounts or policies.',
].join('\n');

async function buildSystemPrompt(): Promise<string> {
  try {
    const products = await getProducts();
    if (products.length === 0) return STORE_FACTS;

    const lines = products.map((p) => {
      const summary = p.description.replace(/\s+/g, ' ').trim();
      const short = summary.length > 240 ? `${summary.slice(0, 237).trimEnd()}...` : summary;
      return `- ${p.name} (${p.slug}) - from Rs ${p.priceInr} - ${p.subtitle}. ${short}`;
    });
    return `${STORE_FACTS}\n\nCURRENT CATALOG:\n${lines.join('\n')}`;
  } catch {
    return STORE_FACTS;
  }
}

class ProviderError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function messageText(content: unknown): string {
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && 'text' in part) {
          const text = (part as { text?: unknown }).text;
          return typeof text === 'string' ? text : '';
        }
        return '';
      })
      .join('')
      .trim();
  }
  return '';
}

async function callProvider(provider: Provider, messages: ChatTurn[]): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

  try {
    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`,
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        temperature: 0.5,
        max_tokens: 500,
        stream: false,
      }),
      signal: controller.signal,
      cache: 'no-store',
    });

    const raw = await res.text();
    if (!res.ok) {
      throw new ProviderError(`HTTP ${res.status}`, res.status);
    }

    let json: { choices?: Array<{ message?: { content?: unknown } }> };
    try {
      json = JSON.parse(raw) as typeof json;
    } catch {
      throw new ProviderError('invalid JSON from provider', 502);
    }

    const reply = messageText(json.choices?.[0]?.message?.content);
    if (!reply) throw new ProviderError('empty reply', 502);
    return reply;
  } catch (error) {
    if (error instanceof ProviderError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ProviderError('timeout', 504);
    }
    throw new ProviderError(error instanceof Error ? error.message : 'request failed', 502);
  } finally {
    clearTimeout(timer);
  }
}

const REASONING_BLOCK = /<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi;

/** Small reasoning models (MiniMax M2.7) leak chain-of-thought in tags. Drop it. */
function stripReasoning(text: string): string {
  return text.replace(REASONING_BLOCK, '').trim();
}

/** Strip markdown that small models still emit and clamp the length. */
function tidyReply(text: string): string {
  const cleaned = stripReasoning(text)
    .replace(/^```[\s\S]*?```$/gm, (block) => block.replace(/```[a-z]*\n?/gi, '').trim())
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= 900) return cleaned;
  return `${cleaned.slice(0, 897).trimEnd()}...`;
}

export async function POST(req: NextRequest) {
  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const chain = providerChain();
  if (chain.length === 0) {
    return NextResponse.json(
      { error: 'The assistant is not configured. Add a provider key on the server.' },
      { status: 503 },
    );
  }

  const messages: ChatTurn[] = [
    { role: 'system', content: await buildSystemPrompt() },
    { role: 'user', content: parsed.message.trim() },
  ];

  const failures: string[] = [];
  for (const provider of chain) {
    try {
      const reply = await callProvider(provider, messages);
      const tidied = tidyReply(reply);
      if (!tidied) throw new ProviderError('empty reply after cleanup', 502);
      const response = NextResponse.json({ reply: tidied });
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('X-Chat-Provider', provider.id);
      return response;
    } catch (error) {
      const detail =
        error instanceof ProviderError ? `${error.status} ${error.message}` : 'unexpected error';
      failures.push(`${provider.id}: ${detail}`);
      // Fall through to the next provider in the chain.
    }
  }

  console.error(`[chat] every provider failed (${failures.join(' | ')})`);
  return NextResponse.json(
    { error: 'The assistant is unavailable right now. Email hello@cinder.example and we will answer.' },
    { status: 502 },
  );
}
