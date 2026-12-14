// @ts-check
import { defineConfig } from 'astro/config';

// Troque `site` pelo domínio final quando ele existir (usado em SEO e Open Graph).
export default defineConfig({
  site: 'https://porisac.com.br',
  output: 'static',
  image: { layout: 'constrained' },
});
