'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { CHAT_MAX_LENGTH } from '@/lib/chat';
import { cn } from '@/lib/cn';
import { Spinner } from '@/components/ui/Spinner';

interface Props {
  onSend: (content: string) => void;
  disabled: boolean;
}

const MAX_HEIGHT = 112; // ~4 rows

export function ChatInput({ onSend, disabled }: Props) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const wasLoading = useRef(disabled);

  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, []);

  useEffect(resize, [value, resize]);

  // Return focus to the input once a reply lands
  useEffect(() => {
    if (wasLoading.current && !disabled) textareaRef.current?.focus();
    wasLoading.current = disabled;
  }, [disabled]);

  const overLimit = value.length > CHAT_MAX_LENGTH;
  const canSend = value.trim().length > 0 && !disabled && !overLimit;

  const submit = () => {
    if (!canSend) return;
    onSend(value);
    setValue('');
  };

  return (
    <div className="border-t border-[var(--border)] bg-[var(--bg)] p-3">
      <div
        className={cn(
          'flex items-end gap-2 rounded-[14px] border bg-[var(--bg-card-hover)] px-3 py-2 transition-colors duration-200 focus-within:border-[var(--border-accent)]',
          overLimit ? 'border-[var(--danger)]' : 'border-[var(--border)]',
        )}
      >
        <label htmlFor="chat-input" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-input"
          ref={textareaRef}
          value={value}
          rows={1}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Ask about a product…"
          aria-label="Message"
          enterKeyHint="send"
          inputMode="text"
          aria-invalid={overLimit}
          className="max-h-28 min-h-[24px] w-full resize-none bg-transparent text-[13px] leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />

        <div className="flex shrink-0 items-center gap-2 pb-0.5">
          {value.length > 400 && (
            <span
              className={cn(
                'font-mono text-[11px] tabular-nums',
                overLimit ? 'text-[var(--danger)]' : 'text-[var(--text-subtle)]',
              )}
              aria-hidden="true"
            >
              {value.length}/{CHAT_MAX_LENGTH}
            </span>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            aria-label="Send message"
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] transition-[background-color,opacity] duration-200 enabled:hover:bg-[var(--accent-bright)] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-bright)]"
          >
            {disabled ? (
              <Spinner className="h-4 w-4" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
