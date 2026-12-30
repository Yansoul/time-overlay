import { describe, expect, it } from "vitest";

import { getInfoPageContent, type InfoPageLocale } from "@/content/info-pages";

describe("privacy page, homepage version cookie (TM-15)", () => {
  it.each<[InfoPageLocale, RegExp[]]>([
    ["en", [/versions of the homepage/, /only the name of the version/, /30 days/, /not set for visitors in the EU/]],
    ["zh-hans", [/首页的不同版本/, /只保存分给你的版本名称/, /30 天/, /欧盟.*不会被写入/]],
  ])("names the purpose, content, lifetime and region in %s", (locale, facts) => {
    const text = getInfoPageContent(locale, "privacy")
      .sections.flatMap((section) => section.paragraphs ?? [])
      .filter((paragraph) => paragraph.includes("to_home_entry"));
    expect(getInfoPageContent(locale, "privacy").updatedAt).toBe("2026-12-30");
    expect(text).toHaveLength(1);
    for (const fact of facts) expect(text[0]).toMatch(fact);
    expect(text[0]).not.toMatch(/[\u2012-\u2015]/);
  });
});
