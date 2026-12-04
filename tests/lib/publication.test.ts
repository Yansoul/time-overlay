import { describe, expect, it } from "vitest";

import { publicationConfig } from "@/lib/publication";

describe("publication configuration", () => {
  it("ships the approved public operator details", () => {
    expect(publicationConfig).toEqual({
      operatorName: "TimeOverlay",
      authorName: "yansoul",
      contactEmail: "hi@timeoverlay.co",
      jurisdiction: "Hong Kong",
    });
  });
});
