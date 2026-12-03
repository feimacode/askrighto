/**
 * The Inkview widget resource, with Ask Righto's own CSP.
 *
 * `registerInkview` (inkview-sdk 0.2.0) gives the widget template a CSP that allows images from
 * about fifteen third-party hosts (GitHub avatars, Gravatar, Unsplash, Amazon, eBay, Shopify and so
 * on) plus OpenStreetMap tiles, and the SDK can only add to that list. The OpenAI directory scan
 * flags it on every tool: "Your tool contains a template where a CSP is either missing or too broad"
 * (Iven, 3 Dec 2026). Our components show text, tables and links only: they load no images, tiles,
 * fonts or scripts from anywhere. So the template declares no outside domains at all, the same
 * shape as open-design-agent-kit's preview resource (`resourceDomains`, `connectDomains: []`).
 *
 * It also replaces the widget description, which hosts otherwise take from whichever tool they
 * read first (the scan showed the energy plan description on a health cover tool).
 */
import { registerInkview } from "@feimacode/inkview-sdk";
import type { McpServer } from "@modelcontextprotocol/server";

export const WIDGET_DESCRIPTION =
  "Shows an Ask Righto result as a table, comparison, list or form: published figures with their source link and as-of date. It loads nothing from outside the chat.";

type ResourceContent = { _meta?: Record<string, unknown> } & Record<string, unknown>;

/** The resource `_meta` we serve: Inkview's own settings, with an empty CSP and our description. */
export function widgetMeta(original: Record<string, unknown> | undefined): Record<string, unknown> {
  const ui = (original?.ui ?? {}) as Record<string, unknown>;
  return {
    ...original,
    ui: { ...ui, csp: { resourceDomains: [], connectDomains: [] } },
    "openai/widgetDescription": WIDGET_DESCRIPTION,
    "openai/widgetCSP": { resource_domains: [], connect_domains: [] },
  };
}

/** Registers the Inkview resource on `server` and rewrites the `_meta` of what it serves. */
export function registerWidgetResource(server: McpServer): void {
  const wrapped = new Proxy(server, {
    get(target, prop, receiver) {
      if (prop !== "registerResource") {
        const value = Reflect.get(target, prop, receiver);
        return typeof value === "function" ? value.bind(target) : value;
      }
      return (...args: unknown[]) => {
        const read = args[args.length - 1] as (...a: unknown[]) => Promise<{ contents: ResourceContent[] }>;
        const patched = async (...a: unknown[]) => {
          const res = await read(...a);
          return { ...res, contents: res.contents.map((c) => ({ ...c, _meta: widgetMeta(c._meta) })) };
        };
        return (target.registerResource as (...a: unknown[]) => unknown).apply(target, [...args.slice(0, -1), patched]);
      };
    },
  });
  registerInkview(wrapped);
}
