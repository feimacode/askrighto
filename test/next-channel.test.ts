import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain ESM script without types
import * as next from "../scripts/next-channel.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));

describe("next channel", () => {
  it("sorts a dev build above the released version", () => {
    expect(next.devVersion("0.2.0", ["v0.1.0", "v0.2.0"], 41)).toBe(
      "0.3.0-dev.41",
    );
    expect(next.devVersion("0.2.0", ["v0.1.0"], 7)).toBe("0.2.0-dev.7");
    expect(next.devVersion("0.3.0-beta.1", ["v0.2.0"], 3)).toBe("0.3.0-dev.3");
    expect(() => next.devVersion("0.2.0", [], "x")).toThrow(/whole number/);
  });

  it("writes the askrighto-next marketplace pointed at the dev host", () => {
    const out = mkdtempSync(join(tmpdir(), "next-"));
    next.buildNextRepo({ out });
    const market = read(join(out, ".claude-plugin/marketplace.json"));
    expect(market.name).toBe("askrighto-next");
    expect(market.plugins[0].source).toBe("./plugins/askrighto-next");
    const plugin = join(out, "plugins/askrighto-next");
    const manifest = read(join(plugin, ".claude-plugin/plugin.json"));
    expect(manifest.name).toBe("askrighto-next");
    expect(manifest.displayName).toBe("Ask Righto next");
    expect(read(join(plugin, ".mcp.json"))).toEqual({
      mcpServers: { "askrighto-next": { type: "http", url: next.DEV_HOST } },
    });
    const config = read(join(ROOT, "plugin/askrighto.config.json"));
    for (const s of config.publicSkills)
      expect(existsSync(join(plugin, "skills", s, "SKILL.md"))).toBe(true);
    expect(existsSync(join(plugin, config.icon))).toBe(true);
  });

  it("builds a ChatGPT zip of the next plugin with the dev host", () => {
    const out = mkdtempSync(join(tmpdir(), "next-"));
    const zip = join(out, "next.zip");
    next.buildNextRepo({ out, chatgptZip: zip });
    const mcp = JSON.parse(
      execFileSync("unzip", ["-p", zip, "mcp.json"], { encoding: "utf8" }),
    );
    expect(mcp.mcpServers["askrighto-next"].url).toBe(next.DEV_HOST);
    const manifest = JSON.parse(
      execFileSync("unzip", ["-p", zip, "plugin.json"], { encoding: "utf8" }),
    );
    expect(manifest.name).toBe("askrighto-next");
    expect(
      manifest.extensions["com.openai"].interface.shortDescription.length,
    ).toBeLessThanOrEqual(30);
    // The logo the manifest names must be in the zip.
    const logo = manifest.extensions["com.openai"].interface.logo.replace(/^\.\//, "");
    const listing = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" });
    expect(listing.split("\n")).toContain(logo);
  });

  it("keeps the dev host out of every file that ships from this repo", () => {
    let hits = "";
    try {
      hits = execFileSync(
        "git",
        [
          "grep",
          "-l",
          "askrighto-dev.feimacode.com",
          "--",
          "plugin",
          "src",
          ".claude-plugin",
        ],
        {
          cwd: ROOT,
          encoding: "utf8",
        },
      );
    } catch {
      // git grep exits 1 when nothing matches
    }
    expect(hits).toBe("");
  });
});
