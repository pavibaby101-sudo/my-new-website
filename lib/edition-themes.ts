/**
 * Edition colour system for the product stage.
 *
 * The presets are the defaults; a `product_editions` row can override
 * swatch / tint / glow / cover_bg / cover_ink per edition (InsForge), and
 * the admin can edit those values at any time. Anything the row omits falls
 * back to the preset for that edition name.
 */

export interface EditionThemePreset {
  name: string;
  /** Swatch dot colour. */
  swatch: string;
  /** Deep wash + reflection tint. */
  tint: string;
  /** Radial spotlight core + giant word colour. */
  glow: string;
  /** Opacity of the giant background word. */
  wordOpacity: number;
  coverBg: string;
  coverInk: string;
}

export const EDITION_THEMES: Record<string, EditionThemePreset> = {
  Cobalt: {
    name: 'Cobalt',
    swatch: '#3B6FD4',
    tint: '#2B57B8',
    glow: '#4F8BFF',
    wordOpacity: 0.42,
    coverBg: '#10254F',
    coverInk: '#EAF1FF',
  },
  Cloud: {
    name: 'Cloud',
    swatch: '#E8E4DC',
    tint: '#9A623E',
    glow: '#D98A54',
    wordOpacity: 0.45,
    coverBg: '#3A2418',
    coverInk: '#F7EFE6',
  },
  Onyx: {
    name: 'Onyx',
    swatch: '#1F2A28',
    tint: '#286855',
    glow: '#3FA483',
    wordOpacity: 0.42,
    coverBg: '#0E241D',
    coverInk: '#E6F5EF',
  },
  Obsidian: {
    name: 'Obsidian',
    swatch: '#3F3E3A',
    tint: '#6E5A3B',
    glow: '#C9A46B',
    wordOpacity: 0.35,
    coverBg: '#141311',
    coverInk: '#E1E0CC',
  },
};

/** Old seed names map onto the closest current preset. */
const LEGACY_ALIASES: Record<string, string> = {
  alabaster: 'Cloud',
  'complete bundle': 'Obsidian',
};

const FALLBACK: EditionThemePreset = EDITION_THEMES.Obsidian ?? {
  name: 'Obsidian',
  swatch: '#3F3E3A',
  tint: '#6E5A3B',
  glow: '#C9A46B',
  wordOpacity: 0.35,
  coverBg: '#141311',
  coverInk: '#E1E0CC',
};

export interface EditionThemeInput {
  name?: string;
  swatch?: string;
  tint?: string;
  glow?: string;
  coverBg?: string;
  coverInk?: string;
}

export interface ResolvedEditionTheme {
  swatch: string;
  tint: string;
  glow: string;
  wordOpacity: number;
  coverBg: string;
  coverInk: string;
}

function findPreset(name: string): EditionThemePreset {
  const raw = name.trim();
  if (!raw) return FALLBACK;
  const direct = EDITION_THEMES[raw];
  if (direct) return direct;
  const key = raw.toLowerCase();
  const match = Object.values(EDITION_THEMES).find((t) => t.name.toLowerCase() === key);
  if (match) return match;
  const alias = LEGACY_ALIASES[key];
  const aliased = alias ? EDITION_THEMES[alias] : undefined;
  if (aliased) return aliased;
  return FALLBACK;
}

/**
 * Merge a stored edition row over its preset. Row values win, so editing
 * swatch / tint / glow / cover colours in InsForge changes the stage with no
 * deploy.
 */
export function editionTheme(input: EditionThemeInput = {}): ResolvedEditionTheme {
  const preset = findPreset(input.name ?? '');
  return {
    swatch: input.swatch || preset.swatch,
    tint: input.tint || preset.tint,
    glow: input.glow || preset.glow,
    wordOpacity: preset.wordOpacity,
    coverBg: input.coverBg || preset.coverBg,
    coverInk: input.coverInk || preset.coverInk,
  };
}
