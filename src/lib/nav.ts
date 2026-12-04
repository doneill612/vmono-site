import { getCollection } from "astro:content";

/** Repository the docs describe; used for the header and footer links. */
export const REPO_URL = "https://github.com/doneill612/vmono";

/** Hues from the concept palette in tokens.css, matched by `[data-hue]`. */
export type Hue = "cyan" | "green" | "violet" | "amber" | "rose";

/**
 * A top-level part of the site with pages and a sidebar of its own. Its name is
 * both its content collection and the first segment of its URLs.
 */
export type Section = "docs" | "bench";

type Group = { title: string; hue: Hue; ids: string[] };

/**
 * Each section's sidebar: what it is called, and its groups, which list entry
 * ids in display order with a hue that tints the sidebar marker, the page
 * kicker and the TOC. The labels come from each page's frontmatter `title`.
 * Adding a page means adding the MDX file and one line here.
 */
const SECTIONS: Record<Section, { label: string; groups: Group[] }> = {
  docs: {
    label: "Documentation",
    groups: [
      { title: "Getting started", hue: "cyan", ids: ["index", "install", "quick-start"] },
      { title: "Using vmono", hue: "green", ids: ["concepts", "tui", "package-init", "setup-and-hooks", "starting-a-session", "updating-a-session", "pushing-a-session", "after-merging"] },
      { title: "Integrations", hue: "violet", ids: ["claude-code-plugin", "opencode-plugin", "agent-skills", "tmux", "herdr"] },
      { title: "Reference", hue: "amber", ids: ["commands", "configuration", "authentication", "safety"] },
    ],
  },
  bench: {
    label: "Benchmarks",
    groups: [{ title: "Benchmarks", hue: "violet", ids: ["index", "methodology", "running"] }],
  },
};

export type NavItem = { id: string; title: string; href: string; group: string; hue: Hue };
export type NavGroup = { title: string; hue: Hue; items: NavItem[] };

/** URL path of a page: `index` is `/<section>`, everything else `/<section>/<id>`. */
export function pageHref(section: Section, id: string): string {
  return id === "index" ? `/${section}` : `/${section}/${id}`;
}

/** What a section is called, for labelling its navigation. */
export function sectionLabel(section: Section): string {
  return SECTIONS[section].label;
}

/** Prefix a site-absolute path with the configured base, if any. */
export function url(path: string): string {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;
}

/**
 * Build a section's sidebar groups from its collection. Throws if a listed id
 * has no file, or a file is not listed, so a page can never silently drop out
 * of the navigation.
 */
export async function getNav(section: Section): Promise<NavGroup[]> {
  const { groups } = SECTIONS[section];
  const entries = await getCollection(section);
  const byId = new Map(entries.map((e) => [e.id, e]));

  const listed = new Set(groups.flatMap((g) => g.ids));
  for (const id of byId.keys()) {
    if (!listed.has(id)) throw new Error(`${section}/${id}.mdx is not listed in src/lib/nav.ts`);
  }

  return groups.map((g) => ({
    title: g.title,
    hue: g.hue,
    items: g.ids.map((id) => {
      const entry = byId.get(id);
      if (!entry) throw new Error(`nav.ts lists "${id}" but src/content/${section}/${id}.mdx does not exist`);
      return { id, title: entry.data.title, href: url(pageHref(section, id)), group: g.title, hue: g.hue };
    }),
  }));
}

/** The nav entry for `id`, which carries its group name and hue. */
export function findItem(nav: NavGroup[], id: string): NavItem | undefined {
  return nav.flatMap((g) => g.items).find((item) => item.id === id);
}

/** The pages before and after `id` in reading order, for the pager. */
export function neighbors(nav: NavGroup[], id: string): { prev?: NavItem; next?: NavItem } {
  const flat = nav.flatMap((g) => g.items);
  const i = flat.findIndex((item) => item.id === id);
  return { prev: flat[i - 1], next: flat[i + 1] };
}
