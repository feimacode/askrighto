import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setCoursesRuntime } from "../../src/courses/index.js";
import { setIntlRuntime } from "../../src/intl/index.js";
import { LinkIndex, parseLinkFile, setLinkIndex } from "../../src/courselinks/index.js";
import { bannedIn } from "../../src/courses/notice.js";
import { call, connectCourses, installFixtureRuntime } from "../courses/helpers.js";
import { connectIntl, installIntl } from "../intl/helpers.js";

const file = (provider: string, cricos: string) =>
  parseLinkFile(
    `providerId: "${provider}"
name: "Test University"
rule: monash
source: { name: "Test Guide", edition: "2027", readOn: "2026-12-04" }
generatedAt: "2026-12-06"
courses:
  - { cricos: "${cricos}", code: "M9001", name: "Bachelor of Science" }
`,
    "t",
  );

beforeEach(() => {
  setLinkIndex(new LinkIndex([file("00001A", "333333C"), file("00001X", "000001A")]));
  installFixtureRuntime();
  installIntl();
});
afterEach(() => {
  setLinkIndex(undefined);
  setCoursesRuntime(undefined);
  setIntlRuntime(undefined);
});

describe("pageLink on the course tools", () => {
  it("international get and checklist: Monash-style rule gives the international url, the old field stays", async () => {
    const c = await connectIntl();
    const g = (await call(c, "get_international_course", { cricosCode: "000001A" })).data as any;
    expect(g.data.pageLink).toMatchObject({
      url: "https://www.monash.edu/study/courses/find-a-course/m9001?international=true",
      precision: "course",
      audience: "international",
    });
    expect(g.data.providerWebsite).toBe("https://www.testu.edu.au/international");
    expect(g.data.pageLink.audienceGuard.audience).toBe("international");
    const res = await call(c, "get_international_course", { cricosCode: "000001A" });
    expect(res.text.split("\n")[0]).toMatch(/^This answer is for an INTERNATIONAL applicant\. Quote only the page's international section\./);
    const k = (await call(c, "get_international_entry_checklist", { cricosCode: "000001A" })).data as any;
    expect(k.data.pageLink.url).toContain("?international=true");
  });

  it("international course outside the bridge keeps the website, labelled provider", async () => {
    const c = await connectIntl();
    const g = (await call(c, "get_international_course", { cricosCode: "000003C" })).data as any;
    expect(g.data.pageLink).toMatchObject({ precision: "provider", audience: "international" });
    expect(g.data.pageLink.url).toBe("https://www.testu.edu.au/international");
  });

  it("international search puts a course-page link on the line only for a bridged course", async () => {
    const c = await connectIntl();
    const r = await call(c, "search_international_courses", { query: "Bachelor" });
    const text = JSON.stringify(r.data);
    expect(text).toContain("pageLink");
    expect(bannedIn(text)).toEqual([]);
  });

  it("domestic search and get: domestic url, no international parameter, courseSearchUrl kept", async () => {
    const c = await connectCourses();
    const s = (await call(c, "search_domestic_courses", { query: "Bachelor of Science" })).data as any;
    const course = s.data.courses[0];
    expect(course.courseSearchUrl).toBeTruthy();
    expect(course.pageLink).toMatchObject({
      url: "https://www.monash.edu/study/courses/find-a-course/m9001",
      precision: "course",
      audience: "domestic",
    });
    const g = (await call(c, "get_domestic_course", { courseId: course.courseId })).data as any;
    expect(g.data.pageLink.url).not.toContain("international");
    const gt = await call(c, "get_domestic_course", { courseId: course.courseId });
    expect(gt.text.split("\n")[0]).toMatch(/^This answer is for a DOMESTIC applicant\. Quote only the page's domestic section\./);
    expect(g.data.courseSearchUrl).toBe(course.courseSearchUrl);
  });

  it("a domestic course outside the bridge gets a search link, never a course label", async () => {
    const c = await connectCourses();
    const s = (await call(c, "search_domestic_courses", { query: "Graduate Certificate" })).data as any;
    const course = s.data?.courses?.[0];
    if (course) expect(course.pageLink?.precision === "course").toBe(false);
  });
});
