import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setCoursesRuntime } from "../src/courses/index.js";
import { COURSE_INSTRUCTIONS } from "../src/courses/instructions.js";
import { INTL_INSTRUCTIONS } from "../src/intl/instructions.js";
import { INTL_READING_CHECKLIST } from "../src/intl/notice.js";
import { connectCourses, installFixtureRuntime } from "./courses/helpers.js";
import { connectIntl } from "./intl/helpers.js";

/** The Claude directory refuses products aimed at under-18s, and its review reads the live server. */
const ADDRESSES_A_STUDENT = /\b(?:the|a) student(?:'s)?\b(?! visa)|applicant visa/i;

beforeEach(() => installFixtureRuntime());
afterEach(() => setCoursesRuntime(undefined));

describe("course tools are for adults", () => {
  it("says so in the server instructions and never addresses a student", () => {
    for (const text of [COURSE_INSTRUCTIONS, INTL_INSTRUCTIONS]) {
      expect(text).toMatch(/Course help is for adults/);
      expect(text).toMatch(/aged 18 or over/);
      expect(text).not.toMatch(ADDRESSES_A_STUDENT);
    }
    expect(INTL_READING_CHECKLIST.join(" ")).not.toMatch(ADDRESSES_A_STUDENT);
  });

  it("says so in every course tool description", async () => {
    const tools = [
      ...(await (await connectCourses()).listTools()).tools,
      ...(await (await connectIntl()).listTools()).tools,
    ].filter((t) => /_domestic_course|_international_|get_admissions_sources/.test(t.name));
    expect(new Set(tools.map((t) => t.name)).size).toBe(7);
    for (const t of tools) {
      expect(t.description, t.name).toMatch(/^For adults \(/);
      expect(JSON.stringify(t), t.name).not.toMatch(ADDRESSES_A_STUDENT);
    }
  });
});
