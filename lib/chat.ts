import { z } from 'zod';

export const chatRequestSchema = z.object({
  sessionId: z.string().uuid(),
  message: z.string().min(1).max(500),
});

export const CHAT_MAX_LENGTH = 500;

export async function sendChatMessage(input: {
  sessionId: string;
  message: string;
  signal?: AbortSignal;
}): Promise<string> {
  const payload = chatRequestSchema.parse({
    sessionId: input.sessionId,
    message: input.message,
  });

  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: input.signal,
  });

  if (!res.ok) throw new Error(`Chat failed: ${res.status}`);

  const data: unknown = await res.json();
  const reply =
    typeof data === 'object' && data !== null && 'reply' in data
      ? (data as { reply: unknown }).reply
      : null;

  return typeof reply === 'string'
    ? reply
    : "Thanks for reaching out! I'm best at helping with product contents, editions, licenses, instant download delivery, and Razorpay checkout. Could you tell me a little more about what you're looking for?";
}
