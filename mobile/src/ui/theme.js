/**
 * The few values every screen shares.
 *
 * Deliberately small and deliberately not a design system. Four screens do not
 * need tokens, and a colour app that ships a heavy neutral chrome competes
 * with the colours it exists to show.
 */

export const theme = {
  bg: '#15161A',
  card: '#1E2026',
  line: '#2C2F38',
  text: '#ECEDEF',
  dim: '#9AA0AC',
  accent: '#4FD3FF',

  space: 16,
  radius: 14,
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 16, gap: 14 },
};

/**
 * Black or white, whichever is readable on `hex`.
 *
 * Uses the same 0.45 luminance threshold as every other Palette Vault surface,
 * which sits well above the point where a colour starts looking dark because
 * that is where light text starts winning.
 */
export { isDark } from '../lib/palette.js';
