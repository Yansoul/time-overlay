import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { expect, it } from "vitest";

// AdSense review was not approved and the integration was removed (TM-2).
const FORBIDDEN = /adsense|adsbygoogle|googlesyndication|ca-pub-|\bpub-\d{10,}/i;
const ROOT = path.resolve(__dirname, "..");

it("ships no AdSense script, account or ads.txt record", () => {
  const files = ["src", "public"].flatMap((directory) =>
    readdirSync(path.join(ROOT, directory), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name)),
  );
  const offenders = files.filter(
    (file) =>
      file.split(path.sep).includes("ads.txt") ||
      (/\.(?:tsx?|jsx?|mjs|json|txt|html|md|css)$/.test(file) &&
        FORBIDDEN.test(readFileSync(file, "utf8"))),
  );

  expect(offenders.map((file) => path.relative(ROOT, file))).toEqual([]);
});
