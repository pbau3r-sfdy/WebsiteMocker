// Single source of truth for company facts used across imprint, privacy, contact, footer and structured data.
export const SITE = {
  name: 'Levion Materials',
  tagline: 'Advanced materials made in space',
  url: 'https://www.levion-materials.com',
  division: 'Levion Materials is the advanced materials division of Starflight Dynamics GmbH.',
};

export const COMPANY = {
  name: 'Starflight Dynamics GmbH',
  street: 'Tal 44',
  postcode: '80331',
  city: 'Munich',
  country: 'Germany',
  register: 'Amtsgericht München, HRB 282254',
  vat: 'DE360871568',
  ceo: 'Dr. Philipp Bauer',
  ceoTitle: 'Managing Director',
};

export const EMAIL = {
  general: 'lab@levion-materials.com',
  press: 'lab@levion-materials.com',
  careers: 'careers@levion-materials.com',
};

export const SOCIALS: { label: string; href: string }[] = [
  { label: 'LinkedIn',  href: 'https://www.linkedin.com/company/levion-materials/' },
  { label: 'Instagram', href: 'https://www.instagram.com/levion_materials/' },
];

// Web3Forms public access key for the contact form (same mechanism as starflight-dynamics.com).
// Public key (safe in page source). Deliberately the SAME key as starflight-dynamics.com: Levion is a division of the same
// company, so enquiries land in the same mailbox. They stay distinguishable by the subject set on the form
// ("New contact message — Levion Materials"). The earlier Levion-only key (lab@, 5e41296e…) is unused; it can be
// swapped back here if Levion ever needs its own routing or quota.
export const WEB3FORMS_KEY = '5e41296e-dbbc-4bd0-8540-494bf9dd9898';

// Newsletter signup: our own endpoint (Listmonk behind the relay), double opt-in, Cloudflare Turnstile. Website signups only join the L3 Community list.
export const SIGNUP = {
  endpoint: 'https://newsletter.starflight-dynamics.com/subscribe',
  site: 'levion',
  turnstileSiteKey: '0x4AAAAAAGfZ7xXwyO7OXqJj',   // public site key of the Cloudflare Turnstile widget
};
export const CONSENT = 'Yes, send me Levion Materials news and announcements by email. I agree that my email address and the time of my consent are stored for this. I can unsubscribe at any time.';

/** Called from the layout: a production build (base "/") must not ship placeholder integrations. */
export function assertLaunchReady(base: string) {
  if (base !== '/' && base !== '') return;   // sandbox builds may keep the placeholders
  const open = [
    WEB3FORMS_KEY.startsWith('REPLACE') && 'WEB3FORMS_KEY (contact form)',
    SIGNUP.turnstileSiteKey.startsWith('REPLACE') && 'SIGNUP.turnstileSiteKey (footer newsletter)',
  ].filter(Boolean);
  if (open.length) throw new Error(`[levion-materials] Not launch-ready, set in src/data/site.ts: ${open.join(', ')}`);
}
