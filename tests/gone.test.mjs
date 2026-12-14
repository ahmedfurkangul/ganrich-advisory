import assert from "node:assert/strict";
import test from "node:test";
import { goneResponse, isGonePath } from "../worker/gone.ts";

test("removed Sites infographic reports answer 410 Gone", async () => {
  const path = "/tr/icgoruler/rapor/turkiye-sanayi-dinamikleri-2014-2026-infografik-serisi-cdafed7f";
  assert.equal(isGonePath(path), true);
  assert.equal(isGonePath(path + "/"), true);
  assert.equal(isGonePath("/en/insights/report/kentlesen-dunya-10-infografik-bafe853b"), true);
  for (const live of ["/tr/icgoruler/rapor/cbam-gercek-mi-varsayilan-mi-ef31215c", "/tr/icgoruler", "/tr/icgoruler/rapor/x"]) assert.equal(isGonePath(live), false, live);
  const response = goneResponse(path);
  assert.equal(response.status, 410);
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.match(await response.text(), /Bu rapor kaldırıldı/);
});

test("retired programmes answer 410 Gone, and the list matches retiredSolutions", async () => {
  const { RETIRED_PROGRAMME_PATHS } = await import("../worker/gone.ts");
  // App modules use extensionless imports, so read the sources as text.
  const { readFileSync } = await import("node:fs");
  const retired = readFileSync(new URL("../app/solutions-content.ts", import.meta.url), "utf8").match(/retiredSolutions[^{]*\{([^}]*)\}/)[1];
  const keys = [...retired.matchAll(/(\w+):/g)].map(m => m[1]);
  const routes = readFileSync(new URL("../app/advisory-routes.ts", import.meta.url), "utf8");
  const expected = keys.flatMap(key => [...routes.matchAll(new RegExp(`\\b${key}:\\s*['"]([^'"]+)['"]`, "g"))].map(m => `/${m[1].startsWith("cozumler") ? "tr" : "en"}/${m[1]}`)).sort();
  assert.equal(expected.length, keys.length * 2);
  assert.deepEqual([...RETIRED_PROGRAMME_PATHS].sort(), expected);
  for (const path of expected) assert.equal(isGonePath(path), true, path);
  for (const live of ["/en/solutions", "/tr/cozumler", "/en/solutions/cbam-data-readiness"]) assert.equal(isGonePath(live), false, live);
  const response = goneResponse("/tr/cozumler/gunes-ve-depolama-karari/");
  assert.equal(response.status, 410);
  assert.match(await response.text(), /Bu program artık sunulmuyor/);
  assert.match(await goneResponse("/en/solutions/industrial-water-balance").text(), /no longer offered/);
});
