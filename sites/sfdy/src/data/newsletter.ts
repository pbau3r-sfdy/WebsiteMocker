// Website newsletter signup: our own endpoint (Listmonk behind the relay), double opt-in, Cloudflare Turnstile.
// Until the Turnstile key is set the old Mailchimp form stays in place (it works while the Mailchimp account is open).
export const SIGNUP = {
  endpoint: 'https://newsletter.starflight-dynamics.com/subscribe',
  site: 'sfdy',
  turnstileSiteKey: '0x4AAAAAAGfZ7xXwyO7OXqJj',   // public site key of the Cloudflare Turnstile widget
};
export const SIGNUP_LIVE = !SIGNUP.turnstileSiteKey.startsWith('REPLACE');
export const CONSENT = 'Yes, send me programme milestones, contract awards and company announcements by email. I agree that my email address and the time of my consent are stored for this. I can unsubscribe at any time.';
