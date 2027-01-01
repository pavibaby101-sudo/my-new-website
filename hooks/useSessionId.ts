'use client';

import { useEffect, useState } from 'react';

const KEY = 'chat_session_id';

/**
 * One UUID per browser tab, kept in sessionStorage.
 * Starts as null during SSR and on the first paint so hydration never diverges.
 */
export function useSessionId(): string | null {
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const existing = window.sessionStorage.getItem(KEY);
      if (existing) {
        setSessionId(existing);
        return;
      }
      const fresh = crypto.randomUUID();
      window.sessionStorage.setItem(KEY, fresh);
      setSessionId(fresh);
    } catch {
      // sessionStorage blocked (private mode, sandboxed frame): keep the chat usable for this page view.
      setSessionId(crypto.randomUUID());
    }
  }, []);

  return sessionId;
}
