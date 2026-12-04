import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * One MDX file per page of a site section, under `src/content/<section>/`. The
 * entry id is the file name without its extension, and `index` is the section's
 * landing page.
 *
 * Sidebar grouping and ordering are not part of the frontmatter; they live in
 * `src/lib/nav.ts` so the whole navigation can be read in one place.
 */
const section = (name: string) =>
  defineCollection({
    loader: glob({ pattern: "**/*.mdx", base: `./src/content/${name}` }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
    }),
  });

export const collections = { docs: section("docs"), bench: section("bench") };
