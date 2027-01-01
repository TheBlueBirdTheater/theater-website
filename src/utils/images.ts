/**
 * Poster on a show or event card. Cards are one per row on phones, then two, then three, so the
 * browser can pick a file close to the size it draws instead of the full poster.
 */
export const CARD_IMAGE = {
  format: 'webp' as const,
  widths: [320, 480, 640, 800],
  sizes: '(min-width: 1200px) 368px, (min-width: 1024px) calc((100vw - 96px) / 3), (min-width: 640px) calc((100vw - 64px) / 2), calc(100vw - 32px)',
  loading: 'lazy' as const,
};
