import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * The theme defines custom font sizes (text-display, text-h1 … text-body, text-small)
 * whose names collide with Tailwind's text-<color> group. Teach tailwind-merge which
 * ones are sizes so a colour class is never dropped when both are merged.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        { text: ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'small', 'xs'] },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
