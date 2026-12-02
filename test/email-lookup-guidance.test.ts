import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EMAIL_LOOKUP_RULES } from "../src/guidance/shared.js";

const ROOT = resolve(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

describe("email document lookup guidance", () => {
  const rules = EMAIL_LOOKUP_RULES.join("\n");

  it("offers once, never connects silently, reads one message, read only", () => {
    expect(rules).toMatch(/once/);
    expect(rules).toMatch(/never connect silently/i);
    expect(rules).toMatch(/one message only/i);
    expect(rules).toMatch(/do not send, reply, move, label or delete/i);
  });

  it("keeps identifiers out of tools and confirms figures first", () => {
    expect(rules).toMatch(/name, address, account number, NMI or member number/);
    expect(rules).toMatch(/confirmation before calling an Ask Righto tool/);
  });

  it("has a fallback when the email has no figures", () => {
    expect(rules).toMatch(/attachment, a read-out of the figures or typed figures/);
  });

  it("is in the grounding skill and linked from the three skills, not from energy-start", () => {
    expect(read("plugin/skills/ask-righto-grounding/references/rules.md")).toContain("Documents you read from the user's email");
    for (const f of ["plugin/skills/energy-current-plan/SKILL.md", "plugin/skills/energy-readings/SKILL.md", "plugin/skills/health-cover-comparison/SKILL.md"]) {
      expect(read(f)).toMatch(/email/i);
    }
    expect(read("plugin/skills/energy-start/SKILL.md")).not.toMatch(/email/i);
  });
});
