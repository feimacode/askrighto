import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { DEFAULT_APP_URI } from "@feimacode/inkview-sdk";
import { describe, expect, it } from "vitest";
import { createServer } from "../src/server/create-server.js";
import { WIDGET_DESCRIPTION } from "../src/server/widget-resource.js";

describe("widget resource", () => {
  it("declares an empty CSP and Ask Righto's own description", async () => {
    const server = createServer([]);
    const [a, b] = InMemoryTransport.createLinkedPair();
    await server.connect(a);
    const client = new Client({ name: "t", version: "0" });
    await client.connect(b);
    const { resources } = await client.listResources();
    expect(resources.map((r) => r.uri)).toContain(DEFAULT_APP_URI);
    const read = await client.readResource({ uri: DEFAULT_APP_URI });
    const content = read.contents[0]!;
    expect(String((content as { text?: string }).text)).toContain("<html");
    const meta = content._meta as Record<string, any>;
    expect(meta.ui.csp).toEqual({ resourceDomains: [], connectDomains: [] });
    expect(meta["openai/widgetCSP"]).toEqual({ resource_domains: [], connect_domains: [] });
    expect(meta["openai/widgetDescription"]).toBe(WIDGET_DESCRIPTION);
    expect(JSON.stringify(meta)).not.toMatch(/gravatar|unsplash|openstreetmap/);
    await client.close();
  });
});
