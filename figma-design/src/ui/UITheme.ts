// Shared visual constants for all Ascension UI components.

export const C = {
  bg:          0x0d0a06,
  panelDark:   0x130f08,
  panelMid:    0x1e1610,
  border:      0x5a4018,
  gold:        0xc9a227,
  goldBright:  0xe8c547,
  parchment:   0xc4a070,
  parchDark:   0x8a6838,
  teal:        0x1a5060,
  tealMid:     0x1e6878,
  tealBorder:  0x2a88a0,
  green:       0x2e5428,
  greenMid:    0x3a6e34,
  greenBright: 0x4a8a3d,
  cream:       0xd4c09a,
  red:         0xc43030,
} as const;

export const S = {
  gold:    '#e8c547',
  goldDim: '#c9a227',
  cream:   '#d4c09a',
  dim:     '#a89070',
  dimmer:  '#6a5030',
  green:   '#4a8a3d',
  red:     '#c43030',
} as const;

// Color per quality tier — used for borders, pips, and name text
export const QUALITY_C: Record<string, number> = {
  Basic:      0x8a8880,
  Fine:       0x2a90a8,
  Superior:   0x1e7890,
  Exquisite:  0xb89028,
  Masterwork: 0xe8c547,
  Epic:       0x8a5ab8,
  Legendary:  0xd49050,
};

export const QUALITY_S: Record<string, string> = {
  Basic:      '#8a8880',
  Fine:       '#2a90a8',
  Superior:   '#1e90a8',
  Exquisite:  '#c8a030',
  Masterwork: '#e8c547',
  Epic:       '#9a6ac8',
  Legendary:  '#d4a060',
};

export const FONT_DISPLAY = 'Cinzel, Georgia, serif';
export const FONT_BODY    = 'Georgia, serif';

export const ihex = (n: number): string => '#' + n.toString(16).padStart(6, '0');
