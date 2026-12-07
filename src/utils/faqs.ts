import { getEntry, type CollectionEntry } from 'astro:content';

/**
 * FAQs shown in fixed spots outside the FAQ lists (homepage venue strip, Visit page, every
 * show/event page),
 * looked up by filename. Decap never renames an existing entry's file, so these ids stay
 * stable unless someone deletes the entry. If that happens, the build fails with this
 * message instead of silently dropping visitor information (the live site keeps the
 * previous version until it's fixed).
 */
const PINNED_FAQS = {
  'venue-parking': 'Where do I park?',
  'venue-location': 'Where is the Blue Bird Theatre located?',
  'tickets-showtimes': 'What time do performances start?',
  'tickets-cost': 'How much do tickets cost?',
} as const;

export type PinnedFaqId = keyof typeof PINNED_FAQS;

export async function getPinnedFaq(id: PinnedFaqId): Promise<CollectionEntry<'faqs'>> {
  const entry = await getEntry('faqs', id);
  if (!entry) {
    throw new Error(
      `The FAQ "${PINNED_FAQS[id]}" (src/content/faqs/${id}.yaml) is missing. Its answer is shown in a fixed ` +
        `spot (homepage, Visit page and/or every show and event page), so it can't be deleted. Restore it from git history ` +
        `(git log --diff-filter=D -- src/content/faqs/${id}.yaml) or re-create it with that exact filename. ` +
        `To reword it, edit the entry in the CMS instead of deleting it.`
    );
  }
  return entry;
}
