import CodeTabs from "../components/CodeTabs.astro";
import Callout from "../components/Callout.astro";
import Term from "../components/Term.astro";

/**
 * Every component in `components/diagrams/` is made available to MDX under its
 * file name (`SessionMap.astro` is `<SessionMap />`), so adding a diagram means
 * adding one file; nothing here needs to change.
 */
const diagramModules = import.meta.glob<{ default: any }>("../components/diagrams/*.astro", { eager: true });
const diagrams = Object.fromEntries(
  Object.entries(diagramModules).map(([path, mod]) => [path.split("/").pop()!.replace(/\.astro$/, ""), mod.default]),
);

/** The components MDX pages of every section can use without imports. */
export const mdxComponents = { CodeTabs, Callout, Term, ...diagrams };
