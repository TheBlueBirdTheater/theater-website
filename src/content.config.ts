import { defineCollection, type SchemaContext } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { LUDUS_SUBDOMAIN } from './data/ludus-subdomain';
import { seasonMatchesDates } from './utils/schedule';
import type { SaleStatus } from './utils/showings';

/**
 * A URL that must live on OPTP's Ludus account (`https://<subdomain>.ludus.com/...`). Catches a
 * CMS edit pasting a link from the wrong account (or a typo) at build time.
 */
const ludusUrl = z.string().refine(
  (value) => {
    try {
      return new URL(value).hostname === `${LUDUS_SUBDOMAIN}.ludus.com`;
    } catch {
      return false;
    }
  },
  { message: `Must be a URL on ${LUDUS_SUBDOMAIN}.ludus.com (the OPTP Ludus account).` }
);

/**
 * glob()'s default id generation runs filenames through github-slugger, which
 * lowercases them (`getInvolved.yaml` -> id `getinvolved`). For singleton
 * collections addressed by a hardcoded getEntry(collection, id) call
 * elsewhere, that silently breaks the lookup unless the filename is already
 * all-lowercase. This keeps the id as the literal filename instead.
 */
function literalFilenameId({ entry }: { entry: string }): string {
  return entry.replace(/\.[^/.]+$/, '');
}

/**
 * Same as `glob()`, but for collections that are legitimately empty at times
 * (e.g. no auditions posted, no testimonials collected yet). Suppresses the
 * loader's "No files found matching ..." warning; all other logging passes through.
 */
function optionalGlob(options: Parameters<typeof glob>[0]): Loader {
  const loader = glob(options);
  return {
    ...loader,
    load: (context) =>
      loader.load({
        ...context,
        logger: new Proxy(context.logger, {
          get(target, prop, receiver) {
            if (prop === 'warn') {
              return (message: string) => {
                if (!message.includes('No files found matching')) target.warn(message);
              };
            }
            const value = Reflect.get(target, prop, receiver);
            return typeof value === 'function' ? value.bind(target) : value;
          },
        }),
      }),
  };
}

/**
 * Matches the bracketed placeholder convention used throughout this repo while content is
 * pending (e.g. `[CAPACITY, e.g. 300 seats]`, `[ADULT OPTP AUDITION DESCRIPTION]`) — a run of
 * text starting with an uppercase letter, wrapped in square brackets. Real prose essentially
 * never matches this shape, so false positives are effectively a non-issue.
 */
// Also rejects the «OWNER: …» / «COUNSEL: …» / «DEVELOPER: …» blocker markers used in the
// legal drafts under docs/compliance/drafts/ (audit NEW-1).
const PLACEHOLDER_PATTERN = /\[[A-Z][^[\]]{2,}\]|«(?:OWNER|COUNSEL|DEVELOPER):/;

/**
 * Wraps any object schema so every string field is recursively checked for unresolved
 * [PLACEHOLDER] text at build/dev-server time — this is what actually shipped to production
 * this sprint (Rentals, Auditions), so it's enforced here rather than left to review. Astro
 * already runs Zod validation on every `astro dev`/`astro build`, so this needs no separate
 * script or npm-script wiring; a violation fails the build with the offending file and field path.
 */
// Note: the returned schema is a ZodPipe at runtime, typed as T only so CollectionEntry inference
// is unchanged. Don't call ZodObject-only methods (.extend/.shape/.pick/.omit) on the result.
function rejectPlaceholders<T extends z.ZodTypeAny>(schema: T): T {
  return z.preprocess(stripBlank, schema.superRefine((value, ctx) => {
    const walk = (node: unknown, path: (string | number)[]) => {
      if (typeof node === 'string') {
        const match = node.match(PLACEHOLDER_PATTERN);
        if (match) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Unresolved placeholder text ${JSON.stringify(match[0])} — replace with real content before this can ship.`,
            path,
          });
        }
      } else if (Array.isArray(node)) {
        node.forEach((item, i) => walk(item, [...path, i]));
      } else if (node && typeof node === 'object') {
        for (const [key, val] of Object.entries(node)) walk(val, [...path, key]);
      }
    };
    walk(value, []);
  })) as unknown as T;
}

/**
 * Decap writes "" (or null) when an editor clears an optional field, and a stray space can
 * survive in a "required" one. Before validation, drop blank/whitespace-only strings and nulls
 * from objects and lists, so a cleared optional field behaves exactly like an absent one
 * (e.g. an emptied Ludus number or social image doesn't become an invalid "" value), and a
 * whitespace-only required field fails with Zod's normal "required" error instead of shipping blank.
 */
function stripBlank(node: unknown): unknown {
  const isBlank = (v: unknown) => v === null || (typeof v === 'string' && v.trim() === '');
  const isPlainObject = (v: unknown): v is Record<string, unknown> =>
    !!v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;
  if (Array.isArray(node)) return node.filter((v) => !isBlank(v)).map(stripBlank);
  if (isPlainObject(node)) {
    return Object.fromEntries(
      Object.entries(node)
        .filter(([, v]) => !isBlank(v))
        .map(([k, v]) => [k, stripBlank(v)] as const)
        // A group whose every field was cleared (e.g. Auditions, an "Other Ways to Give" box)
        // counts as absent, not as an empty object that passes validation or fails on "heading".
        // List items are kept as-is so an emptied list row still fails its required fields.
        .filter(([, v]) => !(isPlainObject(v) && Object.keys(v).length === 0))
    );
  }
  return node;
}

/** Same shape the CMS enforces with `pattern:` — kept in sync with public/admin/config.yml. */
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const emailString = z.string().regex(EMAIL_PATTERN, 'Enter a valid email address, e.g. name@example.com.');
/** A link editors can enter: full https:// URL, mailto:, or a site path like /contact/. */
const linkString = z
  .string()
  .regex(/^(https:\/\/|mailto:|\/)/, 'Links must start with https://, mailto: or / (a page on this site).');
const httpsUrl = z.string().regex(/^https:\/\//, 'Links must be full addresses starting with https://.');

/**
 * YAML implicitly types unquoted date-like scalars (e.g. `2026-10-08`) as
 * timestamps, so a CMS re-save of a `string` field can turn it into a JS
 * Date. Accept both and normalize back to the ISO date string.
 */
const dateString = z
  .union([z.string(), z.date()])
  .transform((value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value.trim()))
  .refine(
    (value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      // Rejects impossible dates like 2026-02-30 (Date would silently roll them over).
      const parsed = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
    },
    { message: 'Dates must be real calendar dates written YYYY-MM-DD, e.g. 2026-12-10.' }
  );

/**
 * YAML 1.1 also parses unquoted `HH:MM`-shaped scalars (e.g. `19:30`) as
 * sexagesimal integers (19*60+30 = 1170), so a CMS re-save of a `string`
 * time field can turn it into a number. Accept both and normalize back.
 */
const timeString = z
  .union([z.string(), z.number()])
  .transform((value) =>
    typeof value === 'number'
      ? `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
      : value.trim()
  )
  .refine((value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value), {
    message: 'Times must be 24-hour HH:mm, e.g. 19:30 for 7:30 PM.',
  });

/** Date + optional time, for sorting entries chronologically regardless of the order an editor typed them. */
const chronoKey = (d: { date: string; time?: string }) => `${d.date}T${d.time ?? '99:99'}`;

/** Optional: blank means it is going ahead and the dates decide everything. */
const saleStatus = z.enum(['soldOut', 'postponed', 'cancelled'], {
  error: 'Status must be Sold out, Postponed or Cancelled, or left empty.',
});

const saleStatusFields = {
  saleStatus: saleStatus.optional(),
  /** One or two sentences for ticket holders, shown with the status on the production's page. */
  statusNote: z.string().optional(),
};

interface SaleInput<D> {
  datesToBeAnnounced?: boolean;
  saleStatus?: z.infer<typeof saleStatus>;
  dates: D[];
}

/**
 * A production whose every performance is off is treated as off as a whole, so its page keeps
 * saying so after the dates pass and it is never filed as performed.
 */
function wholeStatus(production: SaleStatus | undefined, performances: (SaleStatus | undefined)[]): SaleStatus | undefined {
  const allOff = performances.length > 0 && performances.every((s) => s === 'postponed' || s === 'cancelled');
  if (!allOff || production === 'postponed' || production === 'cancelled') return production;
  return performances.includes('postponed') ? 'postponed' : 'cancelled';
}

/**
 * The dates visitors may see. Hidden while "Dates to be announced" is on. A postponed production is
 * undated until it gets new ones, so it is never counted down to, sold or filed as performed; its
 * old dates move to postponedFrom, for the notice on its page and for search engines.
 */
function publicDates<D>({ datesToBeAnnounced, saleStatus, dates }: SaleInput<D>): { dates: D[]; postponedFrom: D[] } {
  const postponed = saleStatus === 'postponed';
  return {
    dates: datesToBeAnnounced || postponed ? [] : dates,
    postponedFrom: postponed && !datesToBeAnnounced ? dates : [],
  };
}

/** Optional venue-logistics fields shared by shows and events — surfaced via InfoRow/KnowBeforeYouGo. */
const visitInfoFields = {
  dressCode: z.string().optional(),
  doorsOpenMinutesBefore: z.number().optional(),
  runTime: z.string().optional(),
  concessionsNote: z.string().optional(),
  accessibility: z
    .object({
      wheelchairSeating: z.boolean().optional(),
      assistiveListening: z.boolean().optional(),
      aslAvailable: z.boolean().optional(),
      audioDescriptionAvailable: z.boolean().optional(),
      note: z.string().optional(),
    })
    .optional(),
};

/** Optional audition specifics a show or event can add alongside the org-wide Auditions page content. */
const auditionInfoFields = {
  auditions: z
    .object({
      /** Closes auditions straight away, whatever the dates say. */
      closed: z.boolean().optional(),
      /** Omitted or empty when audition dates haven't been announced yet (TBA). */
      auditionDates: z
        .array(
          z.object({
            date: dateString,
            time: timeString,
            location: z.string().optional(),
          })
        )
        .transform((list) => [...list].sort((a, b) => chronoKey(a).localeCompare(chronoKey(b))))
        .optional(),
      callbackDate: dateString.optional(),
      requirements: z.array(z.string()).optional(),
      signUpUrl: httpsUrl.optional(),
      contactEmail: emailString.optional(),
      notes: z.string().optional(),
    })
    .superRefine((a, ctx) => {
      const first = a.auditionDates?.[0]?.date;
      if (first && a.callbackDate && a.callbackDate < first) {
        ctx.addIssue({
          code: 'custom',
          path: ['callbackDate'],
          message: `Callback date (${a.callbackDate}) is before the first audition (${first}).`,
        });
      }
    })
    .optional(),
};

/** Which season (calendar year) an entry belongs to. Editor-set, but must be the year of its last date (seasonMatchesDates). */
const seasonField = z.string().regex(/^\d{4}$/, 'Format: 4-digit year, e.g. 2026');

/** The CMS "Performed By" choice for a visiting group, whose name is in guestGroup. */
const GUEST_GROUP = 'Guest Group';

/** Shared by the live `shows` collection and the `archivedShows` collection it eventually feeds. */
const showSchema = ({ image }: SchemaContext) =>
  rejectPlaceholders(z.object({
    title: z.string(),
    /** Shorter wording for the homepage sign when the full title is long. The page text always uses the full title. */
    marqueeTitle: z.string().max(40).optional(),
    subtitle: z.string().optional(),
    synopsis: z.string(),
    /** Short (~155-char) search/social description. Falls back to a truncated synopsis when omitted. */
    metaDescription: z.string().max(160).optional(),
    posterImage: image().optional(),
    /** Required whenever posterImage is set (checked below) — screen-reader description of the poster. */
    posterAlt: z.string().optional(),
    /** Licensor credit shown under the poster, e.g. the MTI/licensor artwork credit line. */
    artworkCredit: z.string().optional(),
    /**
     * Stable, unhashed social-share image (e.g. `/images/og/steel-magnolias.jpg`
     * under `public/`, ideally 1200x630) — intentionally NOT the `image()` helper,
     * since that produces a build-hashed path unsuitable for a stable OG URL.
     * When omitted, the page falls back to posterImage (portrait, but still
     * show-specific) and only uses the site default if there's no poster either.
     */
    ogImage: z.string().optional(),
    season: seasonField,
    /**
     * Shows "Dates to be announced" and no ticket button, even when dates are filled in below, so
     * editors can save planned dates before they are public. The dates are dropped at the end of this
     * schema, so no page, calendar link or search data can show them.
     */
    datesToBeAnnounced: z.boolean().optional(),
    runDates: z.array(
      z.object({
        date: dateString,
        /** Omitted when the time for this run date isn't set yet (TBA). */
        time: timeString.optional(),
        label: z.string().optional(),
        accessibilityTag: z.string().optional(),
        status: saleStatus.optional(),
      })
    )
      /** Empty (TBA) when no dates are announced — the CMS list is optional, so a cleared list may be omitted entirely. */
      .default([])
      /** Editors can add performances in any order; everything downstream assumes chronological. */
      .transform((list) => [...list].sort((a, b) => chronoKey(a).localeCompare(chronoKey(b)))),
    venue: z.string(),
    ticketPrice: z.string().optional(),
    /** Optional: before this date, ticket buttons show "on sale" copy instead of linking out. */
    ticketsOnSaleDate: dateString.optional(),
    /** Ludus show/event ID — scopes an inline LudusWidget to just this production instead of the whole account. */
    ludusShowId: z.string().regex(/^\d+$/, 'Ludus show ID must be digits only').optional(),
    ...saleStatusFields,
    ...visitInfoFields,
    ...auditionInfoFields,
    /**
     * Group performing this show — defaults to Orangeburg Part-Time Players when omitted.
     * Set to `JR_OPTP_NAME` (`src/data/venue.ts`) for a Junior OPTP production, which tags
     * the show "JR Production" instead of "Guest Production" on ShowCard.
     */
    performingGroup: z.string().optional(),
    /** Name of a visiting group; used when performingGroup is the CMS choice "Guest Group". */
    guestGroup: z.string().optional(),
    /** Director credit, surfaced editorially near the title on the show's own page. Not auto-derived from `crew`. */
    director: z.string().optional(),
    cast: z.array(z.string()).optional(),
    crew: z.array(z.string()).optional(),
    /** Hides this entry from the site (sitemap, listings, and its own page) without deleting it. */
    draft: z.boolean().optional(),
  }).superRefine((show, ctx) => {
    if (!seasonMatchesDates(show.season, show.runDates.map((d) => d.date))) {
      ctx.addIssue({
        code: 'custom',
        path: ['season'],
        message: `Season ${show.season} is not the year of the last performance. Use that year (CMS: "Season"); for a run that crosses New Year, that is the later year.`,
      });
    }
    if (show.posterImage && !show.posterAlt) {
      ctx.addIssue({
        code: 'custom',
        path: ['posterAlt'],
        message: 'This show has a poster but no poster description. Describe the poster for screen-reader users (CMS: "Poster Description").',
      });
    }
    if (show.performingGroup === GUEST_GROUP && !show.guestGroup) {
      ctx.addIssue({
        code: 'custom',
        path: ['guestGroup'],
        message: 'Performed By is set to a visiting group, but the group is not named. Fill in the name (CMS: "Visiting Group Name").',
      });
    }
    const seen = new Set<string>();
    for (const d of show.runDates) {
      const key = chronoKey(d);
      if (seen.has(key)) {
        ctx.addIssue({ code: 'custom', path: ['runDates'], message: `The performance on ${d.date}${d.time ? ` at ${d.time}` : ''} is listed twice.` });
      }
      seen.add(key);
    }
    const last = show.runDates.at(-1)?.date;
    if (show.ticketsOnSaleDate && last && show.ticketsOnSaleDate > last) {
      ctx.addIssue({
        code: 'custom',
        path: ['ticketsOnSaleDate'],
        message: `Tickets go on sale (${show.ticketsOnSaleDate}) after the last performance (${last}).`,
      });
    }
  }).transform((entry) => {
    const saleStatus = wholeStatus(entry.saleStatus, entry.runDates.map((d) => d.status));
    const { dates, postponedFrom } = publicDates({ ...entry, saleStatus, dates: entry.runDates });
    const performingGroup = entry.performingGroup === GUEST_GROUP ? entry.guestGroup : entry.performingGroup;
    return { ...entry, saleStatus, performingGroup, runDates: dates, postponedFrom };
  }));

const shows = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/shows' }),
  schema: showSchema,
});

/** Swept here by scripts/archive-seasons.mjs once a season is 2+ years old — not editable via Decap. */
const archivedShows = defineCollection({
  loader: optionalGlob({ pattern: '**/*.yaml', base: './src/archive/shows' }),
  schema: showSchema,
});

const team = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/team' }),
  schema: ({ image }) =>
    rejectPlaceholders(z.object({
      name: z.string(),
      role: z.string(),
      group: z.enum(['board', 'staff']),
      bio: z.string().optional(),
      photoUrl: image().optional(),
    })),
});

const faqs = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/faqs' }),
  schema: rejectPlaceholders(z.object({
    question: z.string(),
    answer: z.string(),
    /** Must match the CMS dropdown. Venue -> /visit/; everything else -> /contact/; Auditions also -> /auditions/, Tickets also -> /tickets/. */
    category: z.enum(['Auditions', 'Get Involved', 'Tickets', 'Venue'], {
      error: 'FAQ category must be one of: Auditions, Get Involved, Tickets, Venue.',
    }),
  })),
});

const valueProps = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/valueProps' }),
  schema: rejectPlaceholders(z.object({
    title: z.string(),
    description: z.string(),
    icon: z.string().optional(),
  })),
});

const testimonials = defineCollection({
  loader: optionalGlob({ pattern: '*.yaml', base: './src/content/testimonials' }),
  schema: rejectPlaceholders(z.object({
    quote: z.string(),
    author: z.string(),
    role: z.string().optional(),
  })),
});

const contact = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/contact' }),
  schema: rejectPlaceholders(z.object({
    phone: z.string().regex(/^\(?\d{3}\)?[-. ]?\d{3}[-. ]?\d{4}$/, 'Phone must be a 10-digit number, e.g. 803-536-5454.'),
    email: emailString,
    address: z.object({
      line1: z.string(),
      city: z.string(),
      state: z.string(),
      zip: z.string(),
    }),
    /** Single source of truth for the P.O. box — donate.yaml and any component that needs it reads this instead of redeclaring it. */
    mailingAddress: z.string().optional(),
    mapLat: z.number().optional(),
    mapLng: z.number().optional(),
    socials: z.array(
      z.object({
        platform: z.string(),
        url: httpsUrl,
      })
    ),
    /** Heading/intro above the Contact page's message form. */
    formHeading: z.string().optional(),
    formIntro: z.string().optional(),
    /** Social-share image for the Contact page. Falls back to the site default when omitted. */
    ogImage: z.string().optional(),
  })),
});

const history = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/history' }),
  schema: ({ image }) =>
    rejectPlaceholders(z.object({
      intro: z.string(),
      /** Formal mission statement, shown as a pull-quote on the About page. */
      mission: z.string().optional(),
      milestones: z.array(
        z.object({
          year: z.string(),
          heading: z.string(),
          body: z.string(),
          imageUrl: image().optional(),
        })
      ),
      /** Social-share image for the About page. Falls back to the site default when omitted. */
      ogImage: z.string().optional(),
    })),
});

const donate = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/donate' }),
  schema: rejectPlaceholders(z.object({
    donationPlatformUrl: ludusUrl,
    pageTitle: z.string(),
    amountHelperText: z.string().optional(),
    nonprofitNote: z.string().optional(),
    /** Cash App handle (e.g. "$OPTP1981") — rendered on donate.astro as a link to https://cash.app/<handle>. */
    cashApp: z.string().optional(),
    givingLevels: z.array(
      z.object({
        name: z.string(),
        amount: z.string(),
        perks: z.array(z.string()),
      })
    ),
    sponsorshipTiers: z.array(
      z.object({
        name: z.string(),
        amount: z.string(),
        benefits: z.array(z.string()),
      })
    ),
    /**
     * Additional giving paths beyond the primary levels/sponsorship above. Each entry is
     * optional so an item can simply be omitted from content until it's operationally
     * ready (e.g. no recurring-gift copy until the donation platform actually supports it)
     * rather than shipping with placeholder text.
     */
    otherWaysToGive: z
      .object({
        sponsorProduction: z.object({ heading: z.string(), body: z.string(), ctaHref: linkString.optional() }).optional(),
        /** Confirmed supported natively by Ludus at checkout (monthly/quarterly/annual) — no extra site-side setup needed. */
        monthlyGiving: z.object({ heading: z.string(), body: z.string() }).optional(),
        inKind: z.object({ heading: z.string(), body: z.string() }).optional(),
        employerMatching: z.object({ heading: z.string(), body: z.string() }).optional(),
        legacyGiving: z.object({ heading: z.string(), body: z.string() }).optional(),
        /**
         * Confirmed possible via a Ludus Form attached to the donation flow (Fundraising ->
         * Settings), asking e.g. "In Memory of" / "Family Name for Program" — but that form has
         * to actually be set up in the Ludus admin first. Only populate this once it's live;
         * shipping the copy before the form exists would promise something that doesn't work yet.
         */
        memorialGifts: z.object({ heading: z.string(), body: z.string() }).optional(),
      })
      .optional(),
    /** Social-share image for the Donate page. Falls back to the site default when omitted. */
    ogImage: z.string().optional(),
  })),
});

const stats = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/stats' }),
  schema: rejectPlaceholders(z.object({
    items: z.array(
      z.object({
        value: z.number(),
        /** e.g. "+" or "%", appended after the count-up finishes. */
        suffix: z.string().optional(),
        label: z.string(),
      })
    ),
  })),
});

const getInvolved = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/getInvolved', generateId: literalFilenameId }),
  schema: rejectPlaceholders(z.object({
    /** Words on the volunteer button. They should say where signUpUrl goes. */
    signUpLabel: z.string(),
    signUpUrl: linkString,
    /** Button to the contact form, with "Volunteering" already chosen. */
    contactLabel: z.string(),
    rolesTitle: z.string(),
    /** Heading for the standalone Get Involved / Volunteer page. */
    pageTitle: z.string(),
    /** Lead paragraph under `pageTitle` — optional since not every page needs one. */
    intro: z.string().optional(),
    /** Names the homepage posters (GetInvolvedGrid) for screen readers; not visible. */
    homeTeaserTitle: z.string(),
    homeTeaserCards: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          href: linkString,
          buttonLabel: z.string(),
        })
      )
      .optional(),
    roles: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        commitment: z.string(),
        /** Where the job leads. Empty: the contact form, with the job already filled in. */
        href: linkString.optional(),
        icon: z.string().optional(),
      })
    ),
    steps: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
      })
    ),
    /** Printable membership form (PDF). The link is shown on /volunteer/ only when set. */
    membershipFormUrl: linkString.optional(),
    membershipFormLabel: z.string().optional(),
    /** Social-share image for the Volunteer page. Falls back to the site default when omitted. */
    ogImage: z.string().optional(),
  })),
});

/** Shared by the live `events` collection and the `archivedEvents` collection it eventually feeds. */
const eventSchema = ({ image }: SchemaContext) =>
  rejectPlaceholders(z.object({
    title: z.string(),
    /** Shorter wording for the homepage sign when the full title is long. The page text always uses the full title. */
    marqueeTitle: z.string().max(40).optional(),
    description: z.string(),
    /** Short (~155-char) search/social description. Falls back to a truncated description when omitted. */
    metaDescription: z.string().max(160).optional(),
    season: seasonField,
    /**
     * Shows "Dates to be announced" and no ticket button, even when dates are filled in below, so
     * editors can save planned dates before they are public. The dates are dropped at the end of this
     * schema, so no page, calendar link or search data can show them.
     */
    datesToBeAnnounced: z.boolean().optional(),
    showDates: z
      .array(
        z.object({
          date: dateString,
          /** Omitted or empty when the time for this date is still TBA. */
          times: z
            .array(
              z.object({
                time: timeString,
                label: z.string().optional(),
                accessibilityTag: z.string().optional(),
                status: saleStatus.optional(),
              })
            )
            .transform((times) => [...times].sort((a, b) => a.time.localeCompare(b.time)))
            .optional(),
        })
      )
      /** Empty (TBA) when nothing is announced — the CMS list is optional, so a cleared list may be omitted entirely. */
      .default([])
      .transform((list) => [...list].sort((a, b) => a.date.localeCompare(b.date))),
    /** Who's presenting this event — e.g. a guest choir or a private rental. Not an OPTP production. */
    host: z.string().optional(),
    performers: z.array(z.string()).optional(),
    image: image().optional(),
    imageAlt: z.string().optional(),
    /** Credit shown under the event image (artist, licensor, or source). */
    artworkCredit: z.string().optional(),
    /**
     * Stable, unhashed social-share image (e.g. `/images/og/my-event.jpg`
     * under `public/`, ideally 1200x630) — intentionally NOT the `image()` helper,
     * since that produces a build-hashed path unsuitable for a stable OG URL.
     * When omitted, the page falls back to the event's own `image` and only
     * uses the site default if there's no image either.
     */
    ogImage: z.string().optional(),
    ticketPrice: z.string().optional(),
    /** Optional: before this date, ticket buttons show "on sale" copy instead of linking out. */
    ticketsOnSaleDate: dateString.optional(),
    /** Ludus show/event ID — scopes an inline LudusWidget to just this production instead of the whole account. */
    ludusShowId: z.string().regex(/^\d+$/, 'Ludus show ID must be digits only').optional(),
    ...saleStatusFields,
    ...visitInfoFields,
    ...auditionInfoFields,
    /** Hides this entry from the site (sitemap, listings, and its own page) without deleting it. */
    draft: z.boolean().optional(),
  }).superRefine((event, ctx) => {
    if (!seasonMatchesDates(event.season, event.showDates.map((d) => d.date))) {
      ctx.addIssue({
        code: 'custom',
        path: ['season'],
        message: `Season ${event.season} is not the year of the last date. Use that year (CMS: "Season"); for dates that cross New Year, that is the later year.`,
      });
    }
    if (event.image && !event.imageAlt) {
      ctx.addIssue({
        code: 'custom',
        path: ['imageAlt'],
        message: 'This event has an image but no image description. Describe the image for screen-reader users (CMS: "Image Description").',
      });
    }
    const dates = event.showDates.map((d) => d.date);
    const dup = dates.find((d, i) => dates.indexOf(d) !== i);
    if (dup) {
      ctx.addIssue({ code: 'custom', path: ['showDates'], message: `${dup} is listed twice — add extra start times inside one date instead.` });
    }
    const last = dates.at(-1);
    if (event.ticketsOnSaleDate && last && event.ticketsOnSaleDate > last) {
      ctx.addIssue({
        code: 'custom',
        path: ['ticketsOnSaleDate'],
        message: `Tickets go on sale (${event.ticketsOnSaleDate}) after the last date (${last}).`,
      });
    }
  }).transform((entry) => {
    const saleStatus = wholeStatus(entry.saleStatus, entry.showDates.flatMap((d) => (d.times?.length ? d.times.map((t) => t.status) : [undefined])));
    const { dates, postponedFrom } = publicDates({ ...entry, saleStatus, dates: entry.showDates });
    return { ...entry, saleStatus, showDates: dates, postponedFrom };
  }));

const events = defineCollection({
  loader: optionalGlob({ pattern: '*.yaml', base: './src/content/events' }),
  schema: eventSchema,
});

/** Swept here by scripts/archive-seasons.mjs once a season is 2+ years old — not editable via Decap. */
const archivedEvents = defineCollection({
  loader: optionalGlob({ pattern: '**/*.yaml', base: './src/archive/events' }),
  schema: eventSchema,
});

const gallery = defineCollection({
  loader: optionalGlob({ pattern: '*.yaml', base: './src/content/gallery' }),
  schema: ({ image }) =>
    rejectPlaceholders(z.object({
      photo: image(),
      alt: z.string(),
      caption: z.string().optional(),
    })),
});

const rentals = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/rentals' }),
  schema: ({ image }) =>
    rejectPlaceholders(z.object({
      intro: z.string(),
      /** Line under the page title on /rentals/. */
      teaserTitle: z.string(),
      /** Intro sentence above the rental-inquiry form. */
      formIntro: z.string().optional(),
      capacity: z.string(),
      /** Physical stage dimensions — omit rather than estimate; not every venue fact is verified. */
      stageDimensions: z.string().optional(),
      /** Short verified facts shown at the top of the page (e.g. capacity, building age, location) — replaces a rigid capacity/dimensions/amenities trio. */
      topFacts: z
        .array(
          z.object({
            value: z.string(),
            label: z.string(),
          })
        )
        .optional(),
      amenities: z.array(z.string()).optional(),
      rateTiers: z.array(
        z.object({
          name: z.string(),
          rate: z.string(),
          description: z.string().optional(),
        })
      ),
      /** Note shown below the rate tiers for needs a flat rate doesn't cover — not itself a tier. */
      additionalNeedsNote: z.string().optional(),
      /** States that bookings are confirmed by a separate written rental agreement. */
      agreementNote: z.string().optional(),
      photos: z
        .array(
          z.object({
            photo: image(),
            alt: z.string(),
          })
        )
        .optional(),
      /** Social-share image for the Rentals page. Falls back to the site default when omitted. */
      ogImage: z.string().optional(),
    })),
});

const pressKit = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/pressKit', generateId: literalFilenameId }),
  schema: rejectPlaceholders(z.object({
    intro: z.string(),
    /** Standard "about the org" paragraph journalists can quote or reprint verbatim. */
    boilerplate: z.string(),
    factSheet: z.array(
      z.object({
        label: z.string(),
        value: z.string(),
      })
    ),
    /** Usage note shown above the downloadable logo. */
    logoNote: z.string().optional(),
    photoNote: z.string().optional(),
    mediaContactNote: z.string().optional(),
    /** Social-share image for the Press Kit page. Falls back to the site default when omitted. */
    ogImage: z.string().optional(),
  })),
});

const extras = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/extras' }),
  schema: rejectPlaceholders(z.object({
    alsoAtTheBlueBird: z.string(),
    /** Over the audition questions on /auditions/. */
    firstAuditionTitle: z.string(),
    /** General audition info for the adult company, shown on the Auditions page alongside Junior OPTP. */
    adultOptp: z.object({
      description: z.string(),
      auditionWindow: z.string(),
      contactEmail: emailString,
    }),
    juniorOptp: z.object({
      ageRange: z.string(),
      description: z.string(),
      auditionWindow: z.string(),
      performanceWindow: z.string(),
      contactEmail: emailString,
      /** Title for the homepage banner (JuniorOptpBanner) — the rest of that component's copy comes from this same object. */
      bannerTitle: z.string(),
      /** Headings and parents' text on /junior-optp/. */
      stepsTitle: z.string(),
      parentsTitle: z.string(),
      parentsText: z.string(),
      /** Shown under the Junior OPTP sign-up button — parent/guardian must submit for minors. */
      parentNotice: z.string().optional(),
    }),
    /** Copy for /auditions/sign-up-soon, shown when a show/event has no auditions.signUpUrl yet. */
    auditionSignUpSoon: z
      .object({
        title: z.string(),
        description: z.string(),
      })
      .optional(),
    /** Social-share image for the Auditions page. Falls back to the site default when omitted. */
    ogImage: z.string().optional(),
  })),
});

/**
 * Technical fallback/integration values an editor may need to change without touching code —
 * distinct from the site-wide text collections (homepage, footer, newsletter, labels).
 */
const siteSettings = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/siteSettings', generateId: literalFilenameId }),
  schema: rejectPlaceholders(z.object({
    /** General Ludus ticketing portal (all events/sections) — linked directly from the Tickets page, not used as a per-show fallback (that's the site's own /tickets/ page instead). */
    ludusFallbackUrl: ludusUrl,
    /**
     * Ludus Direct Form for general audition interest (More -> Forms in the Ludus admin, shared
     * as a Direct Form so it isn't tied to a specific event) — captures sign-ups into the CRM
     * even when no specific show has published its own `auditions.signUpUrl` yet. Used as the
     * fallback on the Auditions page's division panels, the "Auditioning Now" cards, and the
     * /auditions/sign-up-soon/ page. Left unset until that form actually exists in Ludus —
     * everything that reads it degrades to the existing mailto/placeholder behavior until then.
     */
    ludusAuditionInterestFormUrl: ludusUrl.optional(),
  })),
});

/**
 * Site-wide text, split by where it appears so each CMS form stays short (docs/cms/CMS_AUDIT.md §3).
 * All four live in src/content/siteCopy/ as one file each; the id is the literal filename.
 */
const singleFile = (file: string) =>
  glob({ pattern: file, base: './src/content/siteCopy', generateId: literalFilenameId });

/** Homepage hero, history banner and "know before you go" strip. */
const homepage = defineCollection({
  loader: singleFile('homepage.yaml'),
  schema: rejectPlaceholders(z.object({
    /** Hero (MarqueeHero.astro). The title, dates and price come from the next show or event. */
    heroSignNext: z.string().max(16),
    heroSignPlaying: z.string().max(16),
    heroTicketLabel: z.string(),
    heroDetailsLabel: z.string(),
    heroNewsLabel: z.string(),
    heroPriceTba: z.string(),
    /** Hero wording while nothing is dated. */
    heroQuietSign: z.string().max(40),
    heroQuietSignRight: z.string().max(40),
    heroQuietTitle: z.string(),
    heroQuietText: z.string(),
    heroArchiveLabel: z.string(),
    /** List under the hero. `{year}` is replaced with the current year. */
    comingUpTitle: z.string(),
    comingUp: z
      .array(z.object({ when: z.string(), what: z.string(), href: linkString.optional(), hideAfter: dateString.optional(), performance: z.boolean().optional() }))
      .default([]),
    /** Above the next show's title (FeaturedProduction.astro). */
    nextOnStageLabel: z.string(),
    /** Last season's posters (PosterWall.astro). `{year}` is the season shown. */
    posterWallTitle: z.string(),
    posterWallButton: z.string(),
    historyBannerTitle: z.string(),
    venueInfoStripTitle: z.string(),
    /** Social-share image for the Home page. Falls back to the site default when omitted. */
    ogImage: z.string().optional(),
  })),
});

/** Footer text on every page. */
const footer = defineCollection({
  loader: singleFile('footer.yaml'),
  schema: rejectPlaceholders(z.object({
    footerTagline: z.string(),
    /** Small label under "Blue Bird Theatre" in the footer. */
    footerEstLabel: z.string(),
    /** Appended after "© 1981–{year} Orangeburg Part-Time Players, " in the footer. */
    footerCopyrightNote: z.string(),
  })),
});

/** Homepage newsletter section and the /newsletter/ page. */
const newsletter = defineCollection({
  loader: singleFile('newsletter.yaml'),
  schema: rejectPlaceholders(z.object({
    newsletterTitle: z.string(),
    newsletterDescription: z.string(),
    /** Homepage button linking to /newsletter/, where the Ludus signup widget loads. */
    newsletterCtaLabel: z.string(),
    /** Under the sign-up form, for when Ludus does not load. {email} and {phone} become links. */
    newsletterFacebookLabel: z.string(),
    newsletterTrouble: z.string().refine((v) => v.includes('{email}') || v.includes('{phone}'), {
      message: 'Must include {email} or {phone}, so people can still reach you if the form does not load.',
    }),
    /** Page title (tab + breadcrumb) for /newsletter/. */
    newsletterPageTitle: z.string(),
  })),
});

/** Short labels reused across components. */
const labels = defineCollection({
  loader: singleFile('labels.yaml'),
  schema: rejectPlaceholders(z.object({
    /** Shown next to ticket prices — OPTP passes Ludus service fees on to patrons. */
    ticketFeeNote: z.string(),
    /** Replaces "Get Tickets" before a show's `ticketsOnSaleDate`. `{date}` is replaced with the formatted date. */
    ticketsOnSaleLabel: z.string().refine((v) => v.includes('{date}'), {
      message: 'Must include {date} where the on-sale date should appear, e.g. "Tickets on sale {date}".',
    }),
    /** In the ticket button's place while a dated show has no price, Ludus number or on-sale date. */
    ticketsTbaLabel: z.string(),
    /** Ticket button that leaves the site for a show's own Ludus page. */
    ludusTicketLabel: z.string(),
    /** Under buttons that open a Ludus form. */
    ludusFormNote: z.string(),
    /** Visually-hidden suffix announced on links that open in a new tab, e.g. "(opens in new tab)". */
    newTabLabel: z.string(),
    /** Screen-reader name for the embedded Ludus ticketing frame on /tickets (WCAG 4.1.2). */
    ludusWidgetTitle: z.string(),
    /** The same for the Ludus email sign-up frame on /newsletter/. */
    ludusSubscribeTitle: z.string(),
    /** Above the Ludus ticket box on /tickets/: how buying works and how tickets arrive. */
    buyOnlineNote: z.string().optional(),
    /** Under it, beside a direct link to Ludus, for when the ticket box does not load. */
    buyOnlineTrouble: z.string(),
    /** The same line while nothing is on sale and the ticket box is left out. */
    buyOnlineQuiet: z.string(),
    /** Shown after a Contact or Rentals form is sent. {email} and {phone} become links. */
    formThanksTitle: z.string(),
    formThanksText: z.string(),
    /** Under a postponed or cancelled notice. {phone} and {email} become links. */
    ticketHolderNote: z.string().optional(),
    /** Legal pages: prefix before the effective date, e.g. "Effective". */
    legalEffectiveLabel: z.string(),
    /** Legal pages: prefix before the document version, e.g. "Version". */
    legalVersionLabel: z.string(),
    /** Shown on the home page, /shows/ and /tickets/ when no show or event is coming up. */
    noShowsMessage: z.string(),
  })),
});

export const collections = {
  shows,
  archivedShows,
  team,
  faqs,
  valueProps,
  testimonials,
  contact,
  history,
  donate,
  stats,
  getInvolved,
  rentals,
  pressKit,
  extras,
  gallery,
  events,
  archivedEvents,
  homepage,
  footer,
  newsletter,
  labels,
  siteSettings,
};
