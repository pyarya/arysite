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
  // Cloudflare often re-encodes every image; effort 2 encodes ~4x faster than the default 4
  image: { service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 2 } } } },
  vite: {
    build: {
      // without this the build writes (width<=720px), which Safari before 16.4 ignores, losing the mobile layout
      cssTarget: ['safari15', 'ios15'],
      // no scripts inside the HTML: after a page change Safari can fire astro:page-load before running those
      assetsInlineLimit: 0,
    },
  },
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
