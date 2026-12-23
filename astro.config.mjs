import { defineConfig } from 'astro/config';
import html from "remark-html";
import { unified } from "@astrojs/markdown-remark";

// post photos: offer sizes near the ~546px column instead of only the camera original
const postImageSizes = () => (tree) => {
  const walk = (n) => {
    if (n.tagName === 'img') Object.assign(n.properties, { widths: [640, 1200], sizes: '(max-width: 620px) calc(100vw - 50px), 546px' });
    n.children?.forEach(walk);
  };
  walk(tree);
};

// https://astro.build/config
export default defineConfig({
  site: 'https://pyarya.pages.dev',
  integrations: [],
  // without this the build writes (width<=720px), which Safari before 16.4 ignores, losing the mobile layout
  vite: { build: { cssTarget: ['safari15', 'ios15'] } },
  // Astro 7 defaults to JSX whitespace rules, which drop spaces between inline elements
  compressHTML: true,
  markdown: {
    processor: unified({ remarkPlugins: [html], rehypePlugins: [postImageSizes] }),
    shikiConfig: {
      theme: 'github-light',
      wrap: true
    }
  },
//  output: "hybrid"
//  adapter: cloudflare()
});
