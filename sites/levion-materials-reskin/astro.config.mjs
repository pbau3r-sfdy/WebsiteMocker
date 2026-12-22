import { defineConfig } from 'astro/config';
import plausible from '../../_scripts/plausible.mjs';

const base = (process.env.SITE_BASE || '/WebsiteMocker/levion-materials-reskin').replace(/\/$/, '');

export default defineConfig({
  site: process.env.SITE_URL || 'https://www.levion-materials.com',
  base: base || '/',
  output: 'static',
  integrations: [plausible()],
  // Keep the original Wix permalinks working (the redirect target must carry the base path).
  redirects: {
    '/kopie-von-imprint': `${base}/privacy-policy`,
    // Position filled (closed jobs are not built). Remove this redirect when the posting is reopened.
    '/program-and-business-dev-manager': `${base}/careers`,
  },
});
