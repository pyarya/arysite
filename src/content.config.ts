import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
// Define a `type` and `schema` for each collection
const postsCollection = defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/posts" }),
    schema: z.object({
      draft: z.boolean(),
      highlight: z.boolean().optional(),
      title: z.string(),
      pubDate: z.date(),
      description: z.string(),
      author: z.string(),
      image: z.object({
        url: z.string(),
        alt: z.string(),
        showCard: z.boolean().optional()
      }),
      tags: z.array(z.string())
    })
});

// const albums = defineCollection({
//   type: "data",
//   schema: ({ image }) =>
//     z.object({
//       title: z.string(),
//       description: z.string().optional(),
//       cover: image(),
//     }),
// });

const images = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/media" }),
  schema: ({ image }) =>
    z.object({
      id: z.string(),
      date: z.coerce.date(),
      description: z.string().optional(),
      image: image(),
      alt: z.string().optional(),
      kind: z.enum(["art", "photo"]).default("photo"), // the iPhone Shortcut only posts photos
    }),
});


// Export a single `collections` object to register your collection(s)
export const collections = {
  posts: postsCollection,
  media: images,
};