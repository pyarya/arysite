import { defineConfig } from 'astro/config';
import html from "remark-html";
import { unified } from "@astrojs/markdown-remark";

// https://astro.build/config
export default defineConfig({
  site: 'https://pyarya.pages.dev',
  integrations: [],
  // Astro 7 defaults to JSX whitespace rules, which drop spaces between inline elements
  compressHTML: true,
  markdown: {
    processor: unified({ remarkPlugins: [html] }),
    shikiConfig: {
      theme: 'github-light',
      wrap: true
    }
  },
//  output: "hybrid"
//  adapter: cloudflare()
});
