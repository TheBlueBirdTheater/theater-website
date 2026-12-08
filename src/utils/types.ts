export interface PageFrontmatter {
  title: string;
  description: string;
  /** OG/Twitter share image path, relative to site root. Defaults to /images/og-default.jpg if omitted. */
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  /** Overrides the auto-computed canonical URL. Rarely needed. */
  canonical?: string;
}

/**
 * Extra frontmatter for legal pages (privacy, terms, accessibility, credits) rendered through
 * LegalLayout. See docs/compliance/REMEDIATION_PLAN.md — legal text is only published once the
 * owner (and counsel, where required) has approved it.
 */
export interface LegalFrontmatter extends PageFrontmatter {
  /** ISO date (YYYY-MM-DD) the approved version takes effect; shown under the page title. */
  effectiveDate?: string;
  /** Document version, e.g. "1.0"; shown under the page title. */
  version?: string;
  /**
   * `draft` fails production builds (Netlify CONTEXT=production) so unapproved legal text can't
   * ship; it still renders on deploy previews and locally for review. `approved` is required for
   * replacement documents. Pages predating this field omit it.
   */
  legalStatus?: 'draft' | 'approved';
}
